/* ==================== DB.JS (SUPABASE + WS RELAY) ====================
 * Облако Supabase: Auth, игроки, кланы, друзья, live_rooms, промокоды, лобби.
 * Матчи: быстрый WebSocket-релей (Render) с автооткатом на Supabase Broadcast.
 */
'use strict';

const SUPABASE_URL = 'https://ywmziriinujfjfxsnift.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable__VVlRZMN6HsymzOI7Frdww_I-Kol5sP';
// Замени на свой адрес с Render (обязательно с wss:// вместо https://!)
const WS_RELAY_URL = 'wss://watermelon-arena.onrender.com';

const DB = {
  client: null,
  enabled: false,
  authId: null,
  saveTimer: null,
  lobbyCh: null,
  roomCh: null,
  roomWs: null,
  relayActive: false,
  _wsCancel: null,
  roomCode: null,
  myPresence: null,

  init() {
    this.warmRelay();
    const ok = SUPABASE_URL.startsWith('https://') && !SUPABASE_ANON_KEY.startsWith('PASTE_') && window.supabase?.createClient;
    if (!ok) return false;
    this.client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      realtime: { params: { eventsPerSecond: 40 } }
    });
    this.enabled = true;
    return true;
  },

  hasRelay() {
    const u = typeof WS_RELAY_URL === 'string' ? WS_RELAY_URL.trim() : '';
    return /^wss?:\/\//.test(u) && !u.includes('СЮДА_ТВОЙ_АДРЕС');
  },

  warmRelay() {
    if (!this.hasRelay()) return;
    const httpUrl = WS_RELAY_URL.trim().replace(/\/+$/, '').replace(/^ws/i, 'http') + '/health';
    fetch(httpUrl, { mode: 'cors', cache: 'no-store' }).catch(() => {});
  },

  nickToEmail(nick) {
    const bytes = new TextEncoder().encode(String(nick).trim().toLowerCase());
    const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    return `u_${hex}@wa.game.local`;
  },

  toRow(u) {
    return {
      id: this.authId,
      nick: u.nick,
      nick_lower: u.nick.toLowerCase(),
      code: u.code,
      bio: u.bio || '',
      clan_id: u.clanId || null,
      elo: u.elo || 1000,
      slices: u.slices || 0,
      wp_until: u.wpUntil || 0,
      creator_code: u.creatorCode || '',
      used_codes: u.usedCodes || [],
      backpack: u.backpack || [],
      equipped: u.equipped || {},
      weekly: u.weekly || Store.makeWeekly(),
      drop_sec_left: Math.round(u.dropSecLeft ?? 1200),
      stats: u.stats || { kills:0, deaths:0, wins:0, losses:0, matches:0 },
      history: u.history || [],
      updated_at: new Date().toISOString()
    };
  },

  fromRow(r) {
    return Store.ensureShape({
      nick: r.nick, passHash: '', code: r.code, bio: r.bio || '', clanId: r.clan_id || null,
      elo: r.elo ?? 1000, slices: r.slices ?? 0, wpUntil: Number(r.wp_until || 0),
      creatorCode: r.creator_code || '', usedCodes: Array.isArray(r.used_codes) ? r.used_codes : [],
      backpack: Array.isArray(r.backpack) ? r.backpack : undefined, equipped: r.equipped || {},
      weekly: r.weekly || Store.makeWeekly(), dropSecLeft: r.drop_sec_left ?? 1200,
      unseenDrops: 0, friends: [], pendingIn: [], pendingOut: [],
      stats: r.stats || { kills:0, deaths:0, wins:0, losses:0, matches:0 },
      history: Array.isArray(r.history) ? r.history : []
    });
  },

  async register(nick, pass) {
    if (!this.enabled) return { error: 'DB_DISABLED' };
    const clean = nick.trim();
    const { data: exists } = await this.client.from('players').select('id').eq('nick_lower', clean.toLowerCase()).maybeSingle();
    if (exists) return { error: 'Этот позывной уже занят.' };
    const { data, error } = await this.client.auth.signUp({ email: this.nickToEmail(clean), password: pass });
    if (error || !data?.user) return { error: error?.message || 'Ошибка регистрации' };
    if (!data.session) return { error: 'Отключи Confirm email в Supabase → Authentication → Providers → Email.' };
    this.authId = data.user.id;
    const u = Store.make(clean, pass);
    const { error: insErr } = await this.client.from('players').insert(this.toRow(u));
    if (insErr) return { error: insErr.message };
    await this.loadAll(u);
    return { user: u };
  },

  async login(nick, pass) {
    if (!this.enabled) return { error: 'DB_DISABLED' };
    const clean = nick.trim();
    const { data, error } = await this.client.auth.signInWithPassword({ email: this.nickToEmail(clean), password: pass });
    if (error || !data?.user) return { error: 'Неверный позывной или пароль.' };
    this.authId = data.user.id;
    const { data: row, error: selErr } = await this.client.from('players').select('*').eq('id', this.authId).maybeSingle();
    if (selErr || !row) return { error: 'Профиль не найден в базе.' };
    const u = this.fromRow(row);
    await this.loadAll(u);
    return { user: u };
  },

  async restoreSession() {
    if (!this.enabled) return null;
    try {
      const { data } = await this.client.auth.getSession();
      const user = data?.session?.user;
      if (!user) return null;
      this.authId = user.id;
      const { data: row } = await this.client.from('players').select('*').eq('id', this.authId).maybeSingle();
      if (!row) return null;
      const u = this.fromRow(row);
      await this.loadAll(u);
      return u;
    } catch { return null; }
  },

  async logout() {
    await this.leaveLobbyRealtime();
    await this.closeRoomChannel();
    if (!this.enabled) return;
    try { await this.client.auth.signOut(); } catch {}
    this.authId = null;
  },

  scheduleSave(u) {
    if (!this.enabled || !this.authId || !u) return;
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(async () => {
      try { await this.client.from('players').update(this.toRow(u)).eq('id', this.authId); } catch {}
    }, 350);
  },

  async loadAll(u) {
    if (!this.enabled) return;
    await Promise.all([this.loadClans(), this.loadLeaderboard(), u ? this.loadFriends(u) : null]);
  },

  async loadLeaderboard() {
    if (!this.enabled) return;
    const { data } = await this.client.from('players').select('nick,code,bio,clan_id,elo,wp_until,equipped,backpack,stats').order('elo', { ascending: false }).limit(50);
    if (!data) return;
    const clans = Store.clans();
    for (const r of data) {
      const sk = (Array.isArray(r.backpack) && r.backpack.find(it => it && it.uid === r.equipped?.skin)?.id) || 'rind';
      Store.recordKnown({ nick:r.nick, code:r.code, bio:r.bio, elo:r.elo, wins:r.stats?.wins||0, losses:r.stats?.losses||0, kills:r.stats?.kills||0, deaths:r.stats?.deaths||0, matches:r.stats?.matches||0, skin:sk, clanTag:r.clan_id?(clans[r.clan_id]?.tag||''):'', wp:Number(r.wp_until||0)>Date.now() });
    }
  },

  async loadClans() {
    if (!this.enabled) return;
    const { data } = await this.client.from('clans').select('*');
    if (!data) return;
    const map = {};
    for (const c of data) map[c.id] = { id:c.id, tag:c.tag, name:c.name, desc:c.description||'', color:c.color||'#f5a623', leader:c.leader_nick, members:Array.isArray(c.members)?c.members:[], notice:c.notice||'' };
    Store.saveClans(map);
  },

  async upsertClan(c) {
    if (!this.enabled) return;
    await this.client.from('clans').upsert({ id:c.id, tag:c.tag, name:c.name, description:c.desc||'', color:c.color||'#f5a623', leader_nick:c.leader, members:c.members||[], notice:c.notice||'', updated_at:new Date().toISOString() });
  },

  async deleteClan(id) {
    if (!this.enabled) return;
    await this.client.from('clans').delete().eq('id', id);
  },

  async loadFriends(u) {
    if (!this.enabled || !u) return;
    const low = u.nick.toLowerCase();
    const { data } = await this.client.from('friends').select('*');
    if (!data) return;
    u.friends = []; u.pendingIn = []; u.pendingOut = [];
    for (const f of data) {
      const fn = f.from_nick, tn = f.to_nick;
      if (f.status === 'accepted') {
        if (fn.toLowerCase() === low) u.friends.push({ nick:tn, code:'' });
        else if (tn.toLowerCase() === low) u.friends.push({ nick:fn, code:'' });
      } else {
        if (tn.toLowerCase() === low) u.pendingIn.push({ nick:fn, code:'' });
        else if (fn.toLowerCase() === low) u.pendingOut.push({ nick:tn });
      }
    }
  },

  async sendFriendReq(fromNick, toNick) {
    if (!this.enabled) return;
    await this.client.from('friends').upsert({ from_nick:fromNick, to_nick:toNick, status:'pending' }, { onConflict:'from_nick,to_nick' });
  },

  async acceptFriend(fromNick, toNick) {
    if (!this.enabled) return;
    await this.client.from('friends').update({ status:'accepted' }).eq('from_nick', fromNick).eq('to_nick', toNick);
  },

  async removeFriend(a, b) {
    if (!this.enabled) return;
    await Promise.all([
      this.client.from('friends').delete().eq('from_nick', a).eq('to_nick', b),
      this.client.from('friends').delete().eq('from_nick', b).eq('to_nick', a)
    ]);
  },

  async announceRoom(srv) {
    if (!this.enabled || !srv?.code) return;
    try {
      await this.client.from('live_rooms').upsert({
        code:srv.code, name:srv.name, host_nick:srv.host, mode:srv.mode, map:srv.map,
        official:!!srv.official, players:srv.players||1, spectators:srv.spectators||0,
        score_a:srv.sA||0, score_b:srv.sB||0, updated_at:new Date().toISOString()
      });
    } catch {}
  },

  async closeRoom(code) {
    if (!this.enabled || !code) return;
    try { await this.client.from('live_rooms').delete().eq('code', code); } catch {}
  },

  async fetchLiveRooms() {
    if (!this.enabled) return [];
    const since = new Date(Date.now() - 25000).toISOString();
    const { data } = await this.client.from('live_rooms').select('*').gte('updated_at', since);
    return (data || []).map(r => ({ code:r.code, name:r.name, host:r.host_nick, mode:r.mode, map:r.map, official:!!r.official, players:r.players, spectators:r.spectators, sA:r.score_a, sB:r.score_b, seen:Date.now(), fromDb:true }));
  },

  async redeemPromo(code) {
    if (!this.enabled) return null;
    const { data, error } = await this.client.rpc('redeem_promo', { p_code: code });
    return error ? { ok:false, msg:error.message } : data;
  },

  /* ---- REALTIME LOBBY (PRESENCE + FRIENDS/CLANS/INVITES) ---- */
  async joinLobbyRealtime(key, onPresence, onEvent) {
    if (!this.enabled) return;
    await this.leaveLobbyRealtime();
    const ch = this.client.channel('wa_lobby', { config: { presence: { key }, broadcast: { self: false } } });
    ch.on('presence', { event: 'sync' }, () => onPresence(ch.presenceState()));
    ch.on('broadcast', { event: 'lobby_ev' }, ({ payload }) => onEvent(payload));
    ch.subscribe(status => {
      if (status === 'SUBSCRIBED' && this.myPresence) ch.track(this.myPresence);
    });
    this.lobbyCh = ch;
  },

  trackPresence(payload) {
    this.myPresence = payload;
    if (this.lobbyCh && this.lobbyCh.state === 'joined') this.lobbyCh.track(payload);
  },

  sendLobbyEvent(payload) {
    if (this.lobbyCh && this.lobbyCh.state === 'joined') {
      this.lobbyCh.send({ type:'broadcast', event:'lobby_ev', payload });
    }
  },

  async leaveLobbyRealtime() {
    if (this.lobbyCh) {
      const ch = this.lobbyCh; this.lobbyCh = null;
      try { await this.client.removeChannel(ch); } catch {}
    }
  },

  /* ---- MATCH ROOM: WS RELAY -> SUPABASE FALLBACK ---- */
  async openRoomChannel(code, onMsg, onSubscribed, opts = {}) {
    await this.closeRoomChannel();
    const clean = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!clean) return false;
    this.roomCode = clean;

    if (this.hasRelay()) {
      const role = opts.role || 'client';
      const peerId = opts.peerId || ('p_' + Math.random().toString(36).slice(2, 10));
      const base = WS_RELAY_URL.trim().replace(/\/+$/, '');
      const url = `${base}/?room=${encodeURIComponent(clean)}&id=${encodeURIComponent(peerId)}&role=${encodeURIComponent(role)}`;

      const ok = await new Promise(resolve => {
        let settled = false;
        const done = v => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (this._wsCancel === cancel) this._wsCancel = null;
          resolve(v);
        };
        const cancel = () => done(false);
        this._wsCancel = cancel;

        const ws = new WebSocket(url);
        this.roomWs = ws;
        const timer = setTimeout(() => {
          try { ws.close(); } catch {}
          if (this.roomWs === ws) this.roomWs = null;
          done(false);
        }, 4500);

        ws.onopen = () => {
          if (this.roomWs !== ws) return done(false);
          this.relayActive = true;
          done(true);
          if (onSubscribed) onSubscribed();
        };
        ws.onmessage = e => {
          if (this.roomWs !== ws) return;
          try { onMsg(JSON.parse(e.data)); } catch {}
        };
        ws.onerror = () => { if (!settled) done(false); };
        ws.onclose = () => {
          if (this.roomWs === ws) { this.roomWs = null; this.relayActive = false; }
          if (!settled) done(false);
        };
      });

      if (this.roomCode !== clean) return false;
      if (ok) {
        if (typeof Net !== 'undefined') Net.updateNetBadge();
        return true;
      }
      console.warn('[Relay] Недоступен, откат на Supabase Broadcast.');
    }

    if (!this.enabled || this.roomCode !== clean) return false;
    this.relayActive = false;
    const ch = this.client.channel('wa_room_' + clean, { config: { broadcast: { self: false, ack: false } } });
    ch.on('broadcast', { event: 'msg' }, ({ payload }) => onMsg(payload));
    this.roomCh = ch;
    ch.subscribe(status => {
      if (status === 'SUBSCRIBED' && onSubscribed) onSubscribed();
    });
    if (typeof Net !== 'undefined') Net.updateNetBadge();
    return true;
  },

  sendRoomMsg(payload) {
    if (this.roomWs && this.roomWs.readyState === WebSocket.OPEN) {
      this.roomWs.send(JSON.stringify(payload));
      return;
    }
    if (this.roomCh && this.roomCh.state === 'joined') {
      this.roomCh.send({ type:'broadcast', event:'msg', payload });
    }
  },

  async closeRoomChannel() {
    this.relayActive = false;
    if (this._wsCancel) { const fn = this._wsCancel; this._wsCancel = null; fn(); }
    if (this.roomWs) {
      const ws = this.roomWs;
      this.roomWs = null;
      try { ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null; ws.close(); } catch {}
    }
    if (this.roomCh) {
      const ch = this.roomCh;
      this.roomCh = null;
      try { await this.client.removeChannel(ch); } catch {}
    }
    this.roomCode = null;
  }
};
