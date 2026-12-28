/* ==================== DB.JS (SUPABASE) ====================
 * Адаптер базы данных Supabase для Watermelon Arena.
 * Если SUPABASE_URL / SUPABASE_ANON_KEY не заполнены — игра тихо работает через localStorage.
 */
'use strict';

const SUPABASE_URL = 'https://ywmziriinujfjfxsnift.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable__VVlRZMN6HsymzOI7Frdww_I-Kol5sP';

const DB = {
  client: null,
  enabled: false,
  saveTimer: null,
  authId: null,

  init() {
    const ok = SUPABASE_URL.startsWith('https://') && !SUPABASE_ANON_KEY.startsWith('PASTE_') && window.supabase?.createClient;
    if (!ok) return false;
    this.client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    this.enabled = true;
    return true;
  },

  // Превращаем любой ник (включая русский!) в валидный email для Supabase Auth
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
      stats: u.stats || { kills: 0, deaths: 0, wins: 0, losses: 0, matches: 0 },
      history: u.history || [],
      updated_at: new Date().toISOString()
    };
  },

  fromRow(r) {
    return Store.ensureShape({
      nick: r.nick,
      passHash: '',
      code: r.code,
      bio: r.bio || '',
      clanId: r.clan_id || null,
      elo: r.elo ?? 1000,
      slices: r.slices ?? 0,
      wpUntil: Number(r.wp_until || 0),
      creatorCode: r.creator_code || '',
      usedCodes: Array.isArray(r.used_codes) ? r.used_codes : [],
      backpack: Array.isArray(r.backpack) ? r.backpack : undefined,
      equipped: r.equipped || {},
      weekly: r.weekly || Store.makeWeekly(),
      dropSecLeft: r.drop_sec_left ?? 1200,
      unseenDrops: 0,
      friends: [],
      pendingIn: [],
      pendingOut: [],
      stats: r.stats || { kills: 0, deaths: 0, wins: 0, losses: 0, matches: 0 },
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
    const { data } = await this.client.auth.getSession();
    const user = data?.session?.user;
    if (!user) return null;
    this.authId = user.id;
    const { data: row } = await this.client.from('players').select('*').eq('id', this.authId).maybeSingle();
    if (!row) return null;
    const u = this.fromRow(row);
    await this.loadAll(u);
    return u;
  },

  async logout() {
    if (!this.enabled) return;
    await this.client.auth.signOut();
    this.authId = null;
  },

  // Сохраняем в фоне с небольшой задержкой (чтобы не спамить запросами в бою)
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
      Store.recordKnown({
        nick: r.nick, code: r.code, bio: r.bio, elo: r.elo,
        wins: r.stats?.wins || 0, losses: r.stats?.losses || 0,
        kills: r.stats?.kills || 0, deaths: r.stats?.deaths || 0, matches: r.stats?.matches || 0,
        skin: sk, clanTag: r.clan_id ? (clans[r.clan_id]?.tag || '') : '',
        wp: Number(r.wp_until || 0) > Date.now()
      });
    }
  },

  async loadClans() {
    if (!this.enabled) return;
    const { data } = await this.client.from('clans').select('*');
    if (!data) return;
    const map = {};
    for (const c of data) {
      map[c.id] = { id: c.id, tag: c.tag, name: c.name, desc: c.description || '', color: c.color || '#f5a623', leader: c.leader_nick, members: Array.isArray(c.members) ? c.members : [], notice: c.notice || '' };
    }
    Store.saveClans(map);
  },

  async upsertClan(c) {
    if (!this.enabled) return;
    await this.client.from('clans').upsert({ id: c.id, tag: c.tag, name: c.name, description: c.desc || '', color: c.color || '#f5a623', leader_nick: c.leader, members: c.members || [], notice: c.notice || '', updated_at: new Date().toISOString() });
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
        if (fn.toLowerCase() === low) u.friends.push({ nick: tn, code: '' });
        else if (tn.toLowerCase() === low) u.friends.push({ nick: fn, code: '' });
      } else {
        if (tn.toLowerCase() === low) u.pendingIn.push({ nick: fn, code: '' });
        else if (fn.toLowerCase() === low) u.pendingOut.push({ nick: tn });
      }
    }
  },

  async sendFriendReq(fromNick, toNick) {
    if (!this.enabled) return;
    await this.client.from('friends').upsert({ from_nick: fromNick, to_nick: toNick, status: 'pending' }, { onConflict: 'from_nick,to_nick' });
  },

  async acceptFriend(fromNick, toNick) {
    if (!this.enabled) return;
    await this.client.from('friends').update({ status: 'accepted' }).eq('from_nick', fromNick).eq('to_nick', toNick);
  },

  async removeFriend(a, b) {
    if (!this.enabled) return;
    await this.client.from('friends').delete().or(`and(from_nick.eq.${a},to_nick.eq.${b}),and(from_nick.eq.${b},to_nick.eq.${a})`);
  },

  // Глобальный список комнат (оживляет WMTV и матчмейкинг между разными устройствами!)
  async announceRoom(srv) {
    if (!this.enabled || !srv?.code) return;
    await this.client.from('live_rooms').upsert({
      code: srv.code, name: srv.name, host_nick: srv.host,
      mode: srv.mode, map: srv.map, official: !!srv.official,
      players: srv.players || 1, spectators: srv.spectators || 0,
      score_a: srv.sA || 0, score_b: srv.sB || 0,
      updated_at: new Date().toISOString()
    });
  },

  async closeRoom(code) {
    if (!this.enabled || !code) return;
    await this.client.from('live_rooms').delete().eq('code', code);
  },

  async fetchLiveRooms() {
    if (!this.enabled) return [];
    const since = new Date(Date.now() - 25000).toISOString();
    const { data } = await this.client.from('live_rooms').select('*').gte('updated_at', since);
    return (data || []).map(r => ({
      code: r.code, name: r.name, host: r.host_nick, mode: r.mode, map: r.map,
      official: !!r.official, players: r.players, spectators: r.spectators,
      sA: r.score_a, sB: r.score_b, seen: Date.now()
    }));
  },

  async redeemPromo(code) {
    if (!this.enabled) return null;
    const { data, error } = await this.client.rpc('redeem_promo', { p_code: code });
    if (error) return { ok: false, msg: error.message };
    return data;
  }
};