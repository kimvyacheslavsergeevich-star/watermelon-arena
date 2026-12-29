/* ==================== MAIN.JS ====================
 * Полная версия с Supabase Realtime + оптимизацией плавности для игрока 2
 * + Этап 1: Царь горы, Королевская битва, Джаггернаут, Захват Корок (день)
 * + 4 новые карты: Хлебный Магазин, Шахматная Доска, Сок-Ток II, Весёлая Ферма!
 * + 3-й слот: Молоко, Лимонад, Карамельный Арбуз
 * + Насмешки на [G] + 3 новых кейса («Пушки и Кружки #1», «#2», «Насмешки»)
 */
'use strict';

// Доступ к секретной консоли имеют только эти аккаунты
const CREATOR_NICKS = ['helloworld42', 'masterbuterov', 'flex1ble'];
const isCreator = () => Store.user && CREATOR_NICKS.includes(Store.user.nick.trim().toLowerCase());

let secretBuffer = '';
let horrorMode = false;

const DONATE_URL = '#';
const WP_PAY_URL = '#';
const PROMO_CODES = {
  'WP-TEST':    { wpDays:30, label:'Watermelon Premium активирован на 30 дней!' },
  'VIBEUX':     { creator:'Vibeux', slices:500, label:'Код игрока Vibeux (+500 долек)' },
  'WATERMELON': { slices:300, label:'+300 долек арбузов' },
  'FLEX1BLE':   { wpDays:7, label:'Watermelon Premium активирован на 7 дней!' },
};

const MAX_PARTICLES = 175;
const FIXED_DT = 1 / 60;
const BOT_NAMES = ['Bot_Kip','Bot_Rim','Bot_Zed','Bot_Taz','Bot_Lux','Bot_Nox','Bot_Pip','Bot_Dex','Bot_Onyx','Bot_Jex'];
const BOT_WEAPONS = [['pistol','shotgun'],['quick_pistol','shotgun'],['melon_spit','rapid_shotgun'],['ricochet','shotgun'],['crossbow','silencer']];

const MAP_THEMES = {
  freezer:{g1:'#cfe6f5',g2:'#bbd7eb',fence:'#2563eb'},
  soktok:{g1:'#283645',g2:'#212e3b',fence:'#22d3ee'},
  melon_attack:{g1:'#3da663',g2:'#349456',fence:'#b45309'},
  death_night:{g1:'#181c28',g2:'#121622',fence:'#4c1d95',night:true},
  waterpark:{g1:'#38bdf8',g2:'#0ea5e9',fence:'#facc15'},
  kvarabas:{g1:'#3f5f3a',g2:'#345130',fence:'#78350f'},
  bread_shop:{g1:'#e8c99b',g2:'#dbb682',fence:'#92400e'},
  chessboard:{g1:'#e2e8f0',g2:'#1e293b',fence:'#f5a623'},
  soktok_2:{g1:'#1e293b',g2:'#162032',fence:'#ec4899'},
  happy_farm:{g1:'#65a30d',g2:'#4d7c0f',fence:'#b45309'}
};
const BUILTIN_MAPS = {
  freezer:{id:'freezer',name:'Морозилка',mode:'juggernaut',theme:'freezer',width:2000,height:1400,zones:[{kind:'ice',x:760,y:520,w:480,h:360},{kind:'ice',x:260,y:560,w:260,h:280},{kind:'ice',x:1480,y:560,w:260,h:280}],obstacles:[{x:340,y:250,w:170,h:90,kind:'crate'},{x:1490,y:250,w:170,h:90,kind:'crate'},{x:340,y:1060,w:170,h:90,kind:'crate'},{x:1490,y:1060,w:170,h:90,kind:'crate'},{x:700,y:440,w:90,h:150,kind:'stone'},{x:1210,y:440,w:90,h:150,kind:'stone'},{x:700,y:810,w:90,h:150,kind:'stone'},{x:1210,y:810,w:90,h:150,kind:'stone'},{x:930,y:625,w:140,h:150,kind:'crate'},{x:490,y:640,w:105,h:120,kind:'bush'},{x:1405,y:640,w:105,h:120,kind:'bush'}]},
  soktok:{id:'soktok',name:'Сок-Ток',mode:'koth',theme:'soktok',width:2000,height:1400,zones:[{kind:'neon',x:860,y:580,w:280,h:240}],obstacles:[{x:410,y:280,w:260,h:56,kind:'stone'},{x:1330,y:280,w:260,h:56,kind:'stone'},{x:410,y:1064,w:260,h:56,kind:'stone'},{x:1330,y:1064,w:260,h:56,kind:'stone'},{x:410,y:560,w:62,h:280,kind:'stone'},{x:1528,y:560,w:62,h:280,kind:'stone'},{x:830,y:460,w:340,h:52,kind:'crate'},{x:830,y:888,w:340,h:52,kind:'crate'},{x:950,y:650,w:100,h:100,kind:'stone'},{x:640,y:640,w:80,h:120,kind:'crate'},{x:1280,y:640,w:80,h:120,kind:'crate'}]},
  melon_attack:{id:'melon_attack',name:'Арбузная Атака',mode:'koth',theme:'melon_attack',width:2000,height:1400,zones:[],obstacles:[{x:320,y:620,w:80,h:160,kind:'crate'},{x:1600,y:620,w:80,h:160,kind:'crate'},{x:580,y:340,w:140,h:75,kind:'stone'},{x:1280,y:340,w:140,h:75,kind:'stone'},{x:580,y:985,w:140,h:75,kind:'stone'},{x:1280,y:985,w:140,h:75,kind:'stone'},{x:920,y:610,w:160,h:180,kind:'stone'},{x:740,y:660,w:110,h:80,kind:'bush'},{x:1150,y:660,w:110,h:80,kind:'bush'},{x:940,y:250,w:120,h:64,kind:'crate'},{x:940,y:1086,w:120,h:64,kind:'crate'}]},
  death_night:{id:'death_night',name:'Смерть в ночи',mode:'royale',theme:'death_night',width:2000,height:1400,lamps:[{x:460,y:420},{x:1540,y:420},{x:460,y:980},{x:1540,y:980},{x:1000,y:340},{x:1000,y:1060}],zones:[],obstacles:[{x:300,y:280,w:120,h:120,kind:'stone'},{x:1580,y:280,w:120,h:120,kind:'stone'},{x:300,y:1000,w:120,h:120,kind:'stone'},{x:1580,y:1000,w:120,h:120,kind:'stone'},{x:680,y:360,w:90,h:90,kind:'crate'},{x:1230,y:360,w:90,h:90,kind:'crate'},{x:680,y:950,w:90,h:90,kind:'crate'},{x:1230,y:950,w:90,h:90,kind:'crate'},{x:920,y:620,w:160,h:160,kind:'stone'},{x:500,y:630,w:130,h:130,kind:'bush'},{x:1370,y:630,w:130,h:130,kind:'bush'}]},
  waterpark:{id:'waterpark',name:'Летний Аквапарк',mode:'royale',theme:'waterpark',width:2000,height:1400,zones:[{kind:'pool',x:560,y:490,w:340,h:420},{kind:'pool',x:1100,y:490,w:340,h:420}],obstacles:[{x:380,y:320,w:180,h:80,kind:'crate'},{x:1440,y:320,w:180,h:80,kind:'crate'},{x:380,y:1000,w:180,h:80,kind:'crate'},{x:1440,y:1000,w:180,h:80,kind:'crate'},{x:860,y:360,w:280,h:65,kind:'stone'},{x:860,y:975,w:280,h:65,kind:'stone'},{x:620,y:620,w:120,h:160,kind:'crate'},{x:1260,y:620,w:120,h:160,kind:'crate'},{x:955,y:655,w:90,h:90,kind:'stone'}]},
  kvarabas:{id:'kvarabas',name:'Ква-рабас',mode:'royale',theme:'kvarabas',width:2000,height:1400,zones:[{kind:'swamp',x:360,y:560,w:260,h:280},{kind:'swamp',x:1380,y:560,w:260,h:280}],obstacles:[{x:280,y:300,w:110,h:110,kind:'stone'},{x:1610,y:300,w:110,h:110,kind:'stone'},{x:280,y:990,w:110,h:110,kind:'stone'},{x:1610,y:990,w:110,h:110,kind:'stone'},{x:520,y:440,w:150,h:120,kind:'bush'},{x:1330,y:440,w:150,h:120,kind:'bush'},{x:520,y:840,w:150,h:120,kind:'bush'},{x:1330,y:840,w:150,h:120,kind:'bush'},{x:930,y:620,w:140,h:160,kind:'crate'},{x:800,y:280,w:110,h:60,kind:'stone'},{x:1090,y:1060,w:110,h:60,kind:'stone'}]},
  bread_shop:{id:'bread_shop',name:'Хлебный Магазин',mode:'koth',theme:'bread_shop',width:2000,height:1400,zones:[{kind:'neon',x:860,y:560,w:280,h:280}],obstacles:[{x:320,y:280,w:240,h:70,kind:'crate'},{x:1440,y:280,w:240,h:70,kind:'crate'},{x:320,y:1050,w:240,h:70,kind:'crate'},{x:1440,y:1050,w:240,h:70,kind:'crate'},{x:600,y:520,w:70,h:360,kind:'crate'},{x:1330,y:520,w:70,h:360,kind:'crate'},{x:910,y:260,w:180,h:80,kind:'stone'},{x:910,y:1060,w:180,h:80,kind:'stone'},{x:430,y:640,w:100,h:120,kind:'bush'},{x:1470,y:640,w:100,h:120,kind:'bush'}]},
  chessboard:{id:'chessboard',name:'Шахматная Доска',mode:'royale',theme:'chessboard',width:2000,height:1400,zones:[],obstacles:[{x:350,y:250,w:100,h:100,kind:'stone'},{x:1550,y:250,w:100,h:100,kind:'stone'},{x:350,y:1050,w:100,h:100,kind:'stone'},{x:1550,y:1050,w:100,h:100,kind:'stone'},{x:650,y:450,w:100,h:100,kind:'crate'},{x:1250,y:450,w:100,h:100,kind:'crate'},{x:650,y:850,w:100,h:100,kind:'crate'},{x:1250,y:850,w:100,h:100,kind:'crate'},{x:950,y:650,w:100,h:100,kind:'stone'},{x:950,y:250,w:100,h:100,kind:'crate'},{x:950,y:1050,w:100,h:100,kind:'crate'},{x:350,y:650,w:100,h:100,kind:'crate'},{x:1550,y:650,w:100,h:100,kind:'crate'}]},
  soktok_2:{id:'soktok_2',name:'Сок-Ток II',mode:'ctf',theme:'soktok_2',width:2000,height:1400,zones:[{kind:'neon',x:880,y:580,w:240,h:240}],obstacles:[{x:360,y:260,w:80,h:260,kind:'stone'},{x:1560,y:260,w:80,h:260,kind:'stone'},{x:360,y:880,w:80,h:260,kind:'stone'},{x:1560,y:880,w:80,h:260,kind:'stone'},{x:640,y:460,w:200,h:52,kind:'crate'},{x:1160,y:460,w:200,h:52,kind:'crate'},{x:640,y:888,w:200,h:52,kind:'crate'},{x:1160,y:888,w:200,h:52,kind:'crate'},{x:950,y:300,w:100,h:100,kind:'stone'},{x:950,y:1000,w:100,h:100,kind:'stone'},{x:760,y:650,w:80,h:100,kind:'bush'},{x:1160,y:650,w:80,h:100,kind:'bush'}]},
  happy_farm:{id:'happy_farm',name:'Весёлая Ферма!',mode:'ctf',theme:'happy_farm',width:2000,height:1400,zones:[{kind:'swamp',x:860,y:560,w:280,h:280}],obstacles:[{x:340,y:340,w:160,h:90,kind:'crate'},{x:1500,y:340,w:160,h:90,kind:'crate'},{x:340,y:970,w:160,h:90,kind:'crate'},{x:1500,y:970,w:160,h:90,kind:'crate'},{x:620,y:280,w:110,h:110,kind:'stone'},{x:1270,y:280,w:110,h:110,kind:'stone'},{x:620,y:1010,w:110,h:110,kind:'stone'},{x:1270,y:1010,w:110,h:110,kind:'stone'},{x:540,y:620,w:120,h:160,kind:'bush'},{x:1340,y:620,w:120,h:160,kind:'bush'},{x:940,y:280,w:120,h:70,kind:'crate'},{x:940,y:1050,w:120,h:70,kind:'crate'}]}
};

const MODE_MAPS = {
  koth:       ['soktok', 'melon_attack', 'bread_shop'],
  royale:     ['death_night', 'waterpark', 'chessboard'],
  juggernaut: ['death_night', 'waterpark', 'chessboard', 'freezer'],
  ctf:        ['soktok_2', 'bread_shop', 'happy_farm']
};
const DAILY_MODES = ['ctf']; // Когда добавишь ещё временные режимы — просто допиши сюда
const getDailyMode = () => {
  const d = new Date();
  const daySeed = d.getUTCFullYear() * 1000 + Math.floor((d - new Date(Date.UTC(d.getUTCFullYear(), 0, 0))) / 864e5);
  return DAILY_MODES[daySeed % DAILY_MODES.length];
};
const MODE_DEFAULTS = {
  koth:       { bots:9, goal:60, time:180 },
  royale:     { bots:7, goal:1,  time:150 },
  juggernaut: { bots:7, goal:10, time:180 },
  ctf:        { bots:9, goal:3,  time:210 }
};

const STORE_DEALS = [{kind:'skin',id:'frost_ice',price:900,old:1200},{kind:'weapon',id:'melon_spit',price:1400,old:1850},{kind:'skin',id:'aqua_splash',price:1750,old:2300}];
const getAllMaps = () => { let c={}; try{c=JSON.parse(localStorage.getItem(STORE_MAPS)||'{}');}catch{} return {...BUILTIN_MAPS,...c}; };
const getMap = id => getAllMaps()[id] || BUILTIN_MAPS.soktok;

function toast(msg, type='ok', action=null) {
  const d=document.createElement('div'); d.className='toast '+type;
  const sp=document.createElement('span'); sp.textContent=msg; d.appendChild(sp);
  if (action) { const b=document.createElement('button'); b.className='btn btn-ct btn-xs'; b.textContent=action.label; b.onclick=()=>{d.remove();action.fn();}; d.appendChild(b); }
  $('toasts').appendChild(d); setTimeout(()=>d.remove(), action?7000:3100);
}

/* ==================== AUDIO ==================== */
const AudioFX = {
  ctx:null,
  ensure(){if(Settings.data.muted)return null;if(!this.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(AC)this.ctx=new AC();}if(this.ctx?.state==='suspended')this.ctx.resume().catch(()=>{});return this.ctx;},
  tone(f0,f1,dur,type='sine',gain=.05){const c=this.ensure();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(25,f1),t+dur);g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur);},
  noise(dur,gain=.12,cut=760){const c=this.ensure();if(!c)return;const n=(c.sampleRate*dur)|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;const g=c.createGain();g.gain.setValueAtTime(gain,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+dur);s.connect(f);f.connect(g);g.connect(c.destination);s.start();},
  shoot(id){
    if(id==='shotgun'||id==='panic_attack'||id==='rapid_shotgun'){this.noise(.13,.14,900);this.tone(180,58,.12,'sawtooth',.065);}
    else if(id==='silencer'){this.noise(.09,.07,600);this.tone(240,90,.09,'triangle',.04);}
    else if(id==='crossbow')this.tone(420,160,.09,'triangle',.06);
    else if(id==='minigun'){this.noise(.04,.06,1200);this.tone(360,180,.04,'square',.03);}
    else if(id==='ricochet')this.tone(720,420,.07,'sine',.05);
    else if(id==='melon_spit')this.tone(380,190,.07,'sine',.05);
    else if(id==='paradox_shotgun'){this.noise(.14,.12,1200);this.tone(420,140,.16,'triangle',.065);}
    else if(id==='sniper_pistol'){this.noise(.1,.1,1400);this.tone(620,120,.13,'sawtooth',.06);}
    else this.tone(540,210,.055,'triangle',.045);
  },
  taunt(id){
    if(id==='evil_laugh'){[320,400,320,440,360].forEach((f,i)=>setTimeout(()=>this.tone(f,f*0.82,.09,'sawtooth',.04),i*90));}
    else if(id==='sad_melon'){[330,294,262,220].forEach((f,i)=>setTimeout(()=>this.tone(f,f*0.92,.22,'sine',.05),i*140));}
    else if(id==='conga'||id==='squat_dance'||id==='aerobics'){[392,494,587,784].forEach((f,i)=>setTimeout(()=>this.tone(f,f*1.04,.1,'triangle',.05),i*85));}
    else if(id==='l_loser'){[440,392,330].forEach((f,i)=>setTimeout(()=>this.tone(f,f*0.96,.12,'square',.035),i*100));}
    else if(id==='crit_cringe'){this.tone(240,95,.26,'sawtooth',.055);}
    else{this.tone(360,260,.12,'triangle',.045);}
  },
  tick(){this.tone(920,640,.025,'square',.022);},click(){this.tone(760,920,.03,'square',.02);},
  pop(){this.tone(480,720,.06,'triangle',.045);},hit(){this.tone(310,170,.04,'sine',.038);},
  splat(){this.noise(.13,.11,960);this.tone(220,70,.12,'triangle',.06);},boom(){this.noise(.42,.22,340);this.tone(120,30,.38,'sawtooth',.14);},
  pickup(){this.tone(520,880,.1,'triangle',.05);},drop(){[440,554,659,880].forEach((f,i)=>setTimeout(()=>this.tone(f,f*1.02,.16,'triangle',.065),i*80));},
  join(){this.tone(523,659,.09,'triangle',.05);setTimeout(()=>this.tone(659,784,.12,'triangle',.05),85);}
};

/* ==================== NETWORK (SUPABASE REALTIME + LOCAL FALLBACK) ==================== */
const Net = {
  bc:('BroadcastChannel' in window)?new BroadcastChannel('wa_mp_v4'):null,
  tabId:'t_'+Math.random().toString(36).slice(2,10),
  hostClients:new Map(),
  hostSpecs:new Map(),
  remoteServers:new Map(),
  onlinePlayers:new Map(),
  hostedSrv:null,
  timers:[],
  _clientRoomCode:null,
  _joinRetry:null,
  _joinTimeout:null,
  _localClientHandler:null,

  init(){
    if(this.bc)this.bc.onmessage=e=>this.onEvent(e.data);
    this.timers.push(setInterval(()=>this.heartbeat(),3000));
    this.timers.push(setInterval(()=>this.prune(),5000));
    this.updateNetBadge();
  },

  startLobbySync(){
    if(!DB.enabled||!Store.user)return;
    DB.joinLobbyRealtime(
      this.tabId,
      state=>{
        this.onlinePlayers.clear();
        const myLow=Store.user?.nick?.toLowerCase();
        for(const arr of Object.values(state||{})){
          for(const p of arr){
            if(!p?.nick||p.nick.toLowerCase()===myLow)continue;
            this.onlinePlayers.set(p.nick.toLowerCase(),{...p,lastSeen:Date.now()});
            Store.recordKnown(p);
          }
        }
        if(!$('tab-community').classList.contains('hidden')&&UI.commTab==='friends')UI.renderFriends();
      },
      ev=>this.onEvent(ev)
    );
    this.heartbeat();
  },

  updateNetBadge(){
    const dot=$('netDot'),txt=$('netTxt');if(!dot||!txt)return;
    if(Engine.game?.isSpectator){dot.className='status-dot game';txt.textContent='WMTV';}
    else if(Engine.game?.isClient){dot.className='status-dot game';txt.textContent='В матче';}
    else if(this.hostedSrv){dot.className='status-dot game';txt.textContent=`Хост • ${this.hostedSrv.code}`;}
    else if(DB.enabled){dot.className='status-dot on';txt.textContent='БД: OK';}
    else{dot.className='status-dot';txt.textContent='Локальный режим';}
  },

  buildPresence(){
    const eq=Store.getEquippedIds(),st=Store.user.stats;
    return{
      tabId:this.tabId,nick:Store.user.nick,code:Store.user.code,elo:Store.user.elo,
      wins:st.wins,losses:st.losses,kills:st.kills,deaths:st.deaths,matches:st.matches,
      skin:eq.skin,bio:Store.user.bio,clanTag:Store.getClanTag(),wp:isWpActive(Store.user),
      state:Engine.game?(Engine.game.isSpectator?'spec':'game'):'lobby',
      roomCode:this.hostedSrv?.code||Engine.game?.cfg?.roomCode||''
    };
  },

  heartbeat(){
    if(!Store.user)return;
    const p=this.buildPresence();
    if(DB.enabled)DB.trackPresence(p);
    else this.bc?.postMessage({type:'presence',tabId:this.tabId,player:p});

    if(this.hostedSrv){
      const now=Date.now();
      for(const[cid,ts]of this.hostClients)if(now-ts>12000){this.hostClients.delete(cid);Engine.onHostClientLeave(cid);}
      for(const[sid,ts]of this.hostSpecs)if(now-ts>12000)this.hostSpecs.delete(sid);
      this.hostedSrv.players=Engine.game?Engine.game.entities.filter(e=>!e.isBot).length:1;
      this.hostedSrv.spectators=this.hostSpecs.size;
      if(Engine.game){this.hostedSrv.sA=Math.floor(Engine.game.scoreA);this.hostedSrv.sB=Math.floor(Engine.game.scoreB);}
      if(DB.enabled)DB.announceRoom(this.hostedSrv);
      else this.bc?.postMessage({type:'srv_announce',tabId:this.tabId,srv:this.hostedSrv});
    }

    if(DB.enabled&&(!$('tab-servers').classList.contains('hidden')||(!$('tab-community').classList.contains('hidden')&&UI.commTab==='wmtv'))){
      this.refreshRooms();
    }
  },

  async refreshRooms(){
    if(!DB.enabled)return;
    const rooms=await DB.fetchLiveRooms();
    const alive=new Set();
    for(const r of rooms){alive.add(r.code);if(r.code!==this.hostedSrv?.code)this.remoteServers.set(r.code,r);}
    for(const[c,s]of this.remoteServers)if(s.fromDb&&!alive.has(c))this.remoteServers.delete(c);
    if(!$('tab-servers').classList.contains('hidden'))UI.renderServers();
    if(!$('tab-community').classList.contains('hidden')&&UI.commTab==='wmtv')UI.renderWmtv();
  },

  prune(){
    const now=Date.now();
    for(const[k,v]of this.onlinePlayers)if(!DB.enabled&&now-v.lastSeen>7000)this.onlinePlayers.delete(k);
    for(const[k,v]of this.remoteServers)if(now-v.seen>(v.fromDb?18000:7000))this.remoteServers.delete(k);
  },

  sendLobby(ev){const m={...ev,tabId:this.tabId};if(DB.enabled)DB.sendLobbyEvent(m);else this.bc?.postMessage(m);},

  onEvent(m){
    if(!m||m.tabId===this.tabId)return;
    if(m.type==='presence'&&m.player?.nick){this.onlinePlayers.set(m.player.nick.toLowerCase(),{...m.player,lastSeen:Date.now()});Store.recordKnown(m.player);return;}
    if(m.type==='srv_announce'&&m.srv?.code){this.remoteServers.set(m.srv.code,{...m.srv,seen:Date.now()});return;}
    if(m.type==='srv_close'&&m.code){this.remoteServers.delete(m.code);return;}
    if(m.type==='clan_sync'){
      if(DB.enabled)DB.loadClans().then(()=>{UI.refreshHud();if(!$('tab-community').classList.contains('hidden')&&UI.commTab==='clans')UI.renderClans();});
      else if(m.clans)Store.saveClans({...Store.clans(),...m.clans});
      return;
    }
    if(!Store.user)return;
    const my=Store.user.nick.toLowerCase();
    if(m.type==='fr_req'&&m.to.toLowerCase()===my){
      const u=Store.user;if(u.friends.some(f=>f.nick.toLowerCase()===m.from.nick.toLowerCase()))return;
      if(!u.pendingIn.some(f=>f.nick.toLowerCase()===m.from.nick.toLowerCase())){
        u.pendingIn.push(m.from);Store.persist();AudioFX.join();UI.refreshHud();
        if(!$('tab-community').classList.contains('hidden')&&UI.commTab==='friends')UI.renderFriends();
        toast(`${m.from.nick} хочет добавить в друзья`,'invite',{label:'Открыть',fn:()=>UI.openCommunity('friends')});
      }return;
    }
    if(m.type==='fr_accept'&&m.to.toLowerCase()===my){
      const u=Store.user;u.pendingOut=u.pendingOut.filter(x=>x.nick.toLowerCase()!==m.from.nick.toLowerCase());
      if(!u.friends.some(f=>f.nick.toLowerCase()===m.from.nick.toLowerCase())){u.friends.push(m.from);Store.persist();}
      AudioFX.join();UI.refreshHud();if(!$('tab-community').classList.contains('hidden')&&UI.commTab==='friends')UI.renderFriends();
      toast(`${m.from.nick} принял заявку в друзья!`,'ok');return;
    }
    if(m.type==='fr_invite'&&m.to.toLowerCase()===my&&m.roomCode){
      AudioFX.join();toast(`${m.from} зовёт в матч (${m.roomCode})`,'invite',{label:'Войти',fn:()=>Engine.joinRoom(m.roomCode,false)});return;
    }

    // Приём раздачи вещей от создателя (@a или лично)
    if (m.type === 'dev_gift_all' || (m.type === 'dev_gift_target' && m.to === Store.user?.nick?.toLowerCase())) {
      Store.addItem(m.kind, m.id);
      UI.refreshHud();
      if (UI.currentTab === 'inv') UI.renderBackpack();
      AudioFX.drop();
      toast(`🎁 Создатель (${m.from}) выдал вам: ${m.id}!`, 'gold');
      return;
    }

    // Приём переключения хоррор-режима
    if (m.type === 'dev_horror_toggle') {
      horrorMode = !!m.active;
      AudioFX.boom();
      toast(horrorMode ? '☠ Включён хоррор-режим!' : 'Хоррор-режим отключён', 'error');
      return;
    }

    if(!DB.enabled){
      if(this.hostedSrv&&m.roomCode===this.hostedSrv.code&&Engine.game?.isHost)this.onHostRoomMsg(m);
      else if(this._localClientHandler)this._localClientHandler(m);
    }
  },

  onHostRoomMsg(m){
    if(!m||!Engine.game?.isHost)return;
    if(m.kind==='join'){this.hostClients.set(m.from,Date.now());Engine.onHostClientJoin(m.from,m.payload,()=>this.sendRoom({kind:'welcome',to:m.from,srv:this.hostedSrv,yourId:m.from}));}
    else if(m.kind==='spec'){this.hostSpecs.set(m.from,Date.now());this.sendRoom({kind:'welcome',to:m.from,srv:this.hostedSrv,yourId:'spec'});}
    else if(m.kind==='input'){this.hostClients.set(m.from,Date.now());Engine.onHostClientInput(m.from,m.payload);}
    else if(m.kind==='ping_spec')this.hostSpecs.set(m.from,Date.now());
    else if(m.kind==='leave'){this.hostClients.delete(m.from);this.hostSpecs.delete(m.from);Engine.onHostClientLeave(m.from);}
  },

  onClientRoomMsg(m){
    if(!m||!Engine.game?.isClient)return;
    if(m.kind==='welcome'&&(!m.to||m.to===this.tabId))Engine.onClientMessage(m);
    else if(m.kind==='snap')Engine.onClientSnapshot(m.payload);
    else if(m.kind==='ev')Engine.onClientEvent(m.payload);
  },

  sendRoom(msg){if(DB.enabled)DB.sendRoomMsg(msg);else this.bc?.postMessage({...msg,tabId:this.tabId,roomCode:this.hostedSrv?.code||this._clientRoomCode});},

  async startHost(srv){
    await this.stopHost();this.hostedSrv={...srv};
    if(DB.enabled){await DB.announceRoom(this.hostedSrv);await DB.openRoomChannel(srv.code,m=>this.onHostRoomMsg(m));}
    else this.bc?.postMessage({type:'srv_announce',tabId:this.tabId,srv:this.hostedSrv});
    this.updateNetBadge();
  },

  broadcastSnapshot(snap){if(!this.hostedSrv||(this.hostClients.size===0&&this.hostSpecs.size===0))return;this.sendRoom({kind:'snap',payload:snap});},
  broadcastEvent(ev){if(!this.hostedSrv||(this.hostClients.size===0&&this.hostSpecs.size===0))return;this.sendRoom({kind:'ev',payload:ev});},

  async stopHost(){
    if(this.hostedSrv){if(DB.enabled)await DB.closeRoom(this.hostedSrv.code);else this.bc?.postMessage({type:'srv_close',tabId:this.tabId,code:this.hostedSrv.code});}
    this.hostedSrv=null;this.hostClients.clear();this.hostSpecs.clear();if(DB.enabled)await DB.closeRoomChannel();this.updateNetBadge();
  },

  async connectToRoom(code,asSpec,onReady,onFail){
    const clean=code.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(clean.length<4)return onFail('Неверный код');
    await this.leaveAsClient();this._clientRoomCode=clean;
    let settled=false;
    const finishFail=msg=>{if(settled)return;settled=true;clearInterval(this._joinRetry);clearTimeout(this._joinTimeout);this.leaveAsClient();onFail(msg);};
    const sendHello=()=>{
      const eq=Store.getEquippedIds();
      if(asSpec)this.sendRoom({kind:'spec',from:this.tabId});
      else this.sendRoom({kind:'join',from:this.tabId,payload:{nick:Store.user.nick,code:Store.user.code,elo:Store.user.elo,wins:Store.user.stats.wins,skin:eq.skin,mug:eq.mug,taunt:eq.taunt,weapons:[eq.pistol,eq.shotgun],clanTag:Store.getClanTag(),wp:isWpActive(Store.user)}});
    };
    const handleMsg=m=>{
      if(!m)return;
      if(m.kind==='welcome'&&!settled&&(!m.to||m.to===this.tabId)){
        settled=true;clearInterval(this._joinRetry);clearTimeout(this._joinTimeout);
        onReady(m.srv);
        if(asSpec)this._joinRetry=setInterval(()=>this.sendRoom({kind:'ping_spec',from:this.tabId}),4000);
        return;
      }
      this.onClientRoomMsg(m);
    };
    if(DB.enabled){
      await DB.openRoomChannel(clean,handleMsg,()=>{sendHello();this._joinRetry=setInterval(()=>{if(!settled)sendHello();},1300);});
    }else{
      if(!this.remoteServers.has(clean))return onFail(`Комната ${clean} не найдена`);
      this._localClientHandler=m=>{if(m?.roomCode===clean)handleMsg(m);};
      sendHello();this._joinRetry=setInterval(()=>{if(!settled)sendHello();},1000);
    }
    this._joinTimeout=setTimeout(()=>finishFail(`Комната ${clean} не отвечает`),10000);
  },

  sendClientInput(inp){if(this._clientRoomCode)this.sendRoom({kind:'input',from:this.tabId,payload:inp});},
  async leaveAsClient(){clearInterval(this._joinRetry);clearTimeout(this._joinTimeout);if(this._clientRoomCode)this.sendRoom({kind:'leave',from:this.tabId});this._clientRoomCode=null;this._localClientHandler=null;if(DB.enabled)await DB.closeRoomChannel();this.updateNetBadge();},
  broadcastClans(){this.sendLobby({type:'clan_sync',clans:Store.clans()});},

  async sendFriendReq(nick,code=''){
    const u=Store.user;if(!nick||nick.toLowerCase()===u.nick.toLowerCase())return toast('Нельзя добавить себя','error');
    if(u.friends.some(f=>f.nick.toLowerCase()===nick.toLowerCase()))return toast('Уже в друзьях','ok');
    if(DB.enabled)await DB.sendFriendReq(u.nick,nick);
    if(!u.pendingOut.some(x=>x.nick.toLowerCase()===nick.toLowerCase())){u.pendingOut.push({nick});Store.persist();}
    this.sendLobby({type:'fr_req',to:nick,from:{nick:u.nick,code:u.code}});
    toast(`Заявка отправлена: ${nick}`,'ok');if(!$('tab-community').classList.contains('hidden'))UI.renderFriends();
  },
  async acceptFriend(nick,code){
    const u=Store.user;u.pendingIn=u.pendingIn.filter(x=>x.nick.toLowerCase()!==nick.toLowerCase());
    if(!u.friends.some(f=>f.nick.toLowerCase()===nick.toLowerCase()))u.friends.push({nick,code:code||''});
    if(DB.enabled)await DB.acceptFriend(nick,u.nick);
    Store.persist();this.sendLobby({type:'fr_accept',to:nick,from:{nick:u.nick,code:u.code}});
    AudioFX.join();UI.refreshHud();UI.renderFriends();toast(`${nick} теперь в друзьях!`,'ok');
  },
  async declineFriend(nick){const u=Store.user;u.pendingIn=u.pendingIn.filter(x=>x.nick.toLowerCase()!==nick.toLowerCase());if(DB.enabled)await DB.removeFriend(u.nick,nick);Store.persist();UI.refreshHud();UI.renderFriends();},
  async removeFriend(nick){const u=Store.user;u.friends=u.friends.filter(x=>x.nick.toLowerCase()!==nick.toLowerCase());if(DB.enabled)await DB.removeFriend(u.nick,nick);Store.persist();UI.renderFriends();},
  inviteFriend(nick,roomCode){if(!roomCode)return toast('Сначала запусти матч','error');this.sendLobby({type:'fr_invite',to:nick,from:Store.user.nick,roomCode});toast(`Приглашение отправлено: ${nick}`,'gold');}
};
window.addEventListener('beforeunload',()=>{Net.stopHost();Net.leaveAsClient();});

/* ==================== UI ==================== */
const UI = {
  mode:'koth',selectedMaps:new Set(MODE_MAPS.koth),invFilter:'all',bpSelIdx:0,bpDragIdx:null,bpMoveIdx:null,
  currentTab:'play',commTab:'friends',podiumRaf:null,authRaf:null,authSkin:'rind',
  podiumMouse:{x:0,y:0},podiumBounce:0,authBounce:0,pendingDrop:null,
  mmTimer:null,mmSec:0,mmAcceptSec:0,mmAcceptTimer:null,mmTarget:null,

  init(){
    this.injectIcons();this.syncSettingsUI();this.refreshMapDropdown();this.renderMmMaps();
    this.bindAuth();this.bindLobby();this.startAuthAnim();
  },
  injectIcons(){
    document.querySelectorAll('[data-icon]').forEach(el=>{const ic=ICONS[el.dataset.icon];if(ic)el.innerHTML=ic;});
    document.querySelectorAll('.pw-eye').forEach(b=>{b.innerHTML=ICONS.eye;});
    this.syncMuteIcons();
  },
  syncMuteIcons(){const m=Settings.data.muted;$('btnMute').innerHTML=m?ICONS.volOff:ICONS.volOn;$('setMuteBtn').textContent=m?'Выкл':'Вкл';$('setMuteBtn').classList.toggle('btn-red',m);$('setMuteBtn').classList.toggle('btn-green',!m);},
  syncSettingsUI(){
    const s=Settings.data;this.syncMuteIcons();
    $('setMinimapBtn').textContent=s.showMinimap?'Да':'Нет';$('setMinimapBtn').classList.toggle('btn-green',s.showMinimap);$('setMinimapBtn').classList.toggle('btn-slate',!s.showMinimap);
    $('setFpsBtn').textContent=s.showFps?'Вкл':'Выкл';$('setFpsBtn').classList.toggle('btn-green',s.showFps);$('setFpsBtn').classList.toggle('btn-slate',!s.showFps);
    $('hudFps')?.classList.toggle('hidden',!s.showFps);
    $('setCrossColor').value=s.crossColor;$('setCrossSize').value=s.crossSize;$('setCrossSizeLbl').textContent=`${s.crossSize} px`;
    this.drawCrossPreview();
  },
  drawCrossPreview(){
    const cv=$('crossPreviewCv');if(!cv)return;const c=cv.getContext('2d'),mx=cv.width/2,my=cv.height/2,sz=+Settings.data.crossSize||7,gap=5;
    c.clearRect(0,0,cv.width,cv.height);c.strokeStyle='#090d14';c.lineWidth=4.5;
    c.beginPath();c.moveTo(mx-gap-sz,my);c.lineTo(mx-gap,my);c.moveTo(mx+gap,my);c.lineTo(mx+gap+sz,my);c.moveTo(mx,my-gap-sz);c.lineTo(mx,my-gap);c.moveTo(mx,my+gap);c.lineTo(mx,my+gap+sz);c.stroke();
    c.strokeStyle=Settings.data.crossColor||'#fff';c.lineWidth=2.2;c.stroke();c.fillStyle='#ef4444';c.beginPath();c.arc(mx,my,2,0,Math.PI*2);c.fill();
  },
  setSwatch(el,skinId){const s=getSkin(skinId);el.style.background=`repeating-linear-gradient(90deg,${s.rind} 0 7px,${s.stripe} 7px 11px)`;el.style.setProperty('--flesh',s.flesh);},
  refreshMapDropdown(selId){const sel=$('srvMap'),prev=selId||sel.value||'soktok',all=getAllMaps();sel.innerHTML=Object.values(all).map(m=>`<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('');if(all[prev])sel.value=prev;},
  renderMmMaps(){
    const dm=getDailyMode();
    const dBtn=$('dailyModeBtn');
    if(dBtn){dBtn.dataset.mode=dm;dBtn.textContent=`День: ${MODE_META[dm].name}`;}
    if(!MODE_MAPS[this.mode])this.mode='koth';
    const pool=MODE_MAPS[this.mode];
    if(![...this.selectedMaps].some(m=>pool.includes(m)))this.selectedMaps=new Set(pool);
    $('modeSubTxt').textContent=MODE_META[this.mode].desc;
    $('mmMapPicks').innerHTML=pool.map(id=>`<button class="map-chip ${this.selectedMaps.has(id)?'active':''}" data-mm-map="${id}">${esc(getMap(id).name)}</button>`).join('');
  },
  startAuthAnim(){
    this.stopAuthAnim();
    const bg=$('authBgCanvas'),bgx=bg.getContext('2d'),mc=$('authMascot'),mcx=mc.getContext('2d');
    const prev=['rind','bluish_blue','orange','aurora_purple','golden_rind'];
    $('authSkinDots').innerHTML=prev.map(id=>`<div class="skin-dot ${id===this.authSkin?'active':''}" data-sk="${id}" style="background:${getSkin(id).rind};"></div>`).join('');
    $('authSkinDots').onclick=e=>{const d=e.target.closest('.skin-dot');if(!d)return;this.authSkin=d.dataset.sk;this.authBounce=1;AudioFX.pop();$('authSkinDots').querySelectorAll('.skin-dot').forEach(x=>x.classList.toggle('active',x===d));};
    const fs=Array.from({length:6},(_,i)=>({x:rand(60,innerWidth-60),y:rand(60,innerHeight-60),vx:rand(-50,50),vy:rand(-40,40),ang:rand(0,6.28),skin:SKINS[i%SKINS.length].id,w:['crossbow','minigun','melon_spit','ricochet','silencer','shotgun'][i]}));
    let last=performance.now();
    const tick=now=>{
      if($('authScreen').classList.contains('hidden'))return;
      if(bg.width!==innerWidth||bg.height!==innerHeight){bg.width=innerWidth;bg.height=innerHeight;}
      const dt=Math.min(.05,(now-last)/1000);last=now;this.authBounce=Math.max(0,this.authBounce-dt*3.5);
      bgx.fillStyle='#0d1520';bgx.fillRect(0,0,bg.width,bg.height);
      for(const f of fs){f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.x<40||f.x>bg.width-40)f.vx*=-1;if(f.y<40||f.y>bg.height-40)f.vy*=-1;f.ang+=dt*.45;bgx.save();bgx.globalAlpha=.28;bgx.translate(f.x,f.y);drawMelon(bgx,f.skin,f.w,f.ang,22);bgx.restore();}
      mcx.clearRect(0,0,mc.width,mc.height);const rc=mc.getBoundingClientRect(),ang=Math.atan2(this.podiumMouse.y-(rc.top+rc.height*.5),this.podiumMouse.x-(rc.left+rc.width*.5)),bob=Math.sin(now*.004)*5,sq=1+Math.sin(this.authBounce*Math.PI)*.14;
      mcx.save();mcx.translate(130,104+bob);mcx.scale(sq,2-sq);drawMelon(mcx,this.authSkin,'crossbow',ang,46,false,'rgba(245,166,35,.38)',1,.6);mcx.restore();
      this.authRaf=requestAnimationFrame(tick);
    };
    this.authRaf=requestAnimationFrame(tick);
  },
  stopAuthAnim(){if(this.authRaf){cancelAnimationFrame(this.authRaf);this.authRaf=null;}},
  showAuthErr(id,msg){const el=$(id);el.textContent=msg;el.classList.toggle('hidden',!msg);},
  bindAuth(){
    $('authMascot').onclick=()=>{this.authBounce=1;AudioFX.pop();};
    document.querySelectorAll('.pw-eye').forEach(b=>{b.onclick=()=>{const inp=$(b.dataset.togglePw),show=inp.type==='password';inp.type=show?'text':'password';b.innerHTML=show?ICONS.eyeOff:ICONS.eye;};});
    document.querySelectorAll('[data-auth-tab]').forEach(btn=>{btn.onclick=()=>{document.querySelectorAll('[data-auth-tab]').forEach(b=>b.classList.toggle('active',b===btn));const r=btn.dataset.authTab==='register';$('loginForm').classList.toggle('hidden',r);$('registerForm').classList.toggle('hidden',!r);this.showAuthErr('loginErr','');this.showAuthErr('regErr','');};});
    $('loginForm').onsubmit=async e=>{
      e.preventDefault();this.showAuthErr('loginErr','');const nick=$('loginNick').value.trim(),pass=$('loginPass').value;
      if(DB.enabled){const res=await DB.login(nick,pass);if(res.error)return this.showAuthErr('loginErr',res.error);Store.user=res.user;Store.persist();AudioFX.drop();this.enterLobby();return;}
      const acc=Store.all()[nick.toLowerCase()];if(!acc||acc.passHash!==Store.hash(pass))return this.showAuthErr('loginErr','Неверный позывной или пароль.');
      Store.user=Store.ensureShape(acc);Store.persist();AudioFX.drop();this.enterLobby();
    };
    $('registerForm').onsubmit=async e=>{
      e.preventDefault();this.showAuthErr('regErr','');const nick=$('regNick').value.trim(),pass=$('regPass').value;
      if(DB.enabled){const res=await DB.register(nick,pass);if(res.error)return this.showAuthErr('regErr',res.error);Store.user=res.user;Store.persist();AudioFX.drop();this.enterLobby();return;}
      if(Store.all()[nick.toLowerCase()])return this.showAuthErr('regErr','Этот позывной уже занят.');
      Store.user=Store.make(nick,pass);Store.persist();AudioFX.drop();this.enterLobby();
    };
    $('quickGuestBtn').onclick=()=>{Store.user=Store.make('Player_'+Math.floor(rand(100,999)),'guest123');Store.persist();AudioFX.pop();this.enterLobby();};
    $('logoutBtn').onclick=async()=>{this.cancelQueue();await Net.stopHost();await Net.leaveAsClient();await DB.logout();localStorage.removeItem(STORE_SES);Store.user=null;this.stopPodium();$('lobbyScreen').classList.add('hidden');$('authScreen').classList.remove('hidden');this.startAuthAnim();};
  },
  bindLobby(){
    document.querySelectorAll('#topNav .nav-item').forEach(b=>b.onclick=()=>{AudioFX.click();this.switchTab(b.dataset.tab);});
    document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).classList.add('hidden'));
    $('topProfileChip').onclick=()=>this.switchTab('profile');
    $('playWkAlert').onclick=()=>this.switchTab('store');
    $('loadoutDock').onclick=e=>{const el=e.target.closest('[data-go-inv]');if(el){this.invFilter=el.dataset.goInv;this.switchTab('inv');}};

    const openSet=()=>{this.syncSettingsUI();$('settingsModal').classList.remove('hidden');};
    $('openSettingsBtn').onclick=openSet;$('btnGameSet').onclick=openSet;
    $('setMuteBtn').onclick=()=>{Settings.save({muted:!Settings.data.muted});this.syncSettingsUI();};
    $('setMinimapBtn').onclick=()=>{Settings.save({showMinimap:!Settings.data.showMinimap});this.syncSettingsUI();};
    $('setFpsBtn').onclick=()=>{Settings.save({showFps:!Settings.data.showFps});this.syncSettingsUI();};
    $('setCrossColor').oninput=e=>{Settings.save({crossColor:e.target.value});this.drawCrossPreview();};
    $('setCrossSize').oninput=e=>{Settings.save({crossSize:+e.target.value});$('setCrossSizeLbl').textContent=`${e.target.value} px`;this.drawCrossPreview();};

    document.querySelectorAll('#invFilters .flt-btn').forEach(b=>b.onclick=()=>{this.invFilter=b.dataset.flt;this.renderBackpack();});
    $('bpSortBtn').onclick=()=>this.sortBackpack();
    $('bpMoveCancelBtn').onclick=()=>{this.bpMoveIdx=null;this.renderBackpack();};
    document.querySelectorAll('#commSubtabs .flt-btn').forEach(b=>b.onclick=()=>{this.commTab=b.dataset.ctab;this.renderCommunity();AudioFX.click();});
    document.querySelectorAll('#modeList .mode-pill').forEach(r=>r.onclick=()=>{this.mode=r.dataset.mode;document.querySelectorAll('#modeList .mode-pill').forEach(x=>x.classList.toggle('active',x===r));this.renderMmMaps();AudioFX.click();});
    $('mmMapPicks').onclick=e=>{const c=e.target.closest('[data-mm-map]');if(!c)return;const id=c.dataset.mmMap;if(this.selectedMaps.has(id)){if(this.selectedMaps.size>1)this.selectedMaps.delete(id);}else this.selectedMaps.add(id);this.renderMmMaps();AudioFX.click();};
    $('bigPlayBtn').onclick=()=>{AudioFX.ensure();this.startMatchmaking();};
    $('mmCancelBtn').onclick=()=>this.cancelQueue();
    $('mmAcceptBtn').onclick=()=>this.acceptMatch();
    const syncSrvDef=()=>{const d=MODE_DEFAULTS[$('srvMode').value]||MODE_DEFAULTS.koth;$('srvBots').value=d.bots;$('srvGoal').value=d.goal;};
    $('srvMode').onchange=syncSrvDef;
    const openCreate=()=>{this.refreshMapDropdown();$('srvName').value=`Комната ${Store.user.nick}`;syncSrvDef();$('createSrvModal').classList.remove('hidden');};
    $('quickHostBtn').onclick=openCreate;$('openCreateSrvBtn').onclick=openCreate;
    $('quickJoinCodeBtn').onclick=()=>{$('joinCodeModalInput').value='';$('joinCodeModal').classList.remove('hidden');};
    $('joinCodeModalForm').onsubmit=e=>{e.preventDefault();$('joinCodeModal').classList.add('hidden');Engine.joinRoom($('joinCodeModalInput').value,false);};
    $('joinCodeForm').onsubmit=e=>{e.preventDefault();if($('joinCodeInput').value.trim())Engine.joinRoom($('joinCodeInput').value,false);};
    $('refreshSrvBtn').onclick=()=>{Net.refreshRooms();this.renderServers();};$('srvSearch').oninput=()=>this.renderServers();$('srvFilter').onchange=()=>this.renderServers();
    $('refreshWmtvBtn').onclick=()=>{Net.refreshRooms();this.renderWmtv();};
    const imp=()=>{$('mapFileInput').value='';$('mapFileInput').click();};$('importMapSrvBtn').onclick=imp;$('importMapModalBtn').onclick=imp;
    $('mapFileInput').onchange=e=>{const f=e.target.files?.[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const d=JSON.parse(String(rd.result));if(!Array.isArray(d.obstacles))throw new Error('Нет obstacles');const id=String(d.id||'map_'+Date.now()).replace(/[^a-zA-Z0-9_]/g,'_');d.id=id;d.name=d.name||id;let s={};try{s=JSON.parse(localStorage.getItem(STORE_MAPS)||'{}');}catch{}s[id]=d;localStorage.setItem(STORE_MAPS,JSON.stringify(s));this.refreshMapDropdown(id);toast(`Карта «${d.name}» добавлена`,'gold');}catch(er){toast('Ошибка JSON: '+er.message,'error');}};rd.readAsText(f);};
    $('createSrvForm').onsubmit=e=>{
      e.preventDefault();$('createSrvModal').classList.add('hidden');
      const md=$('srvMode').value,def=MODE_DEFAULTS[md]||MODE_DEFAULTS.koth;
      Engine.startHost({name:$('srvName').value.trim()||'Своя комната',mode:md,map:$('srvMap').value,bots:clamp(+$('srvBots').value||0,0,14),goal:clamp(+$('srvGoal').value||def.goal,1,120),official:false});
    };
    const cp=t=>{navigator.clipboard?.writeText(t).catch(()=>{});toast(`Скопировано: ${t}`,'gold');};
    $('myFriendCodeBtn').onclick=()=>cp(`${Store.user.nick}${Store.user.code}`);
    $('profCodeBtn').onclick=()=>cp(`${Store.user.nick}${Store.user.code}`);
    $('addFriendForm').onsubmit=e=>{e.preventDefault();const raw=$('addFriendInput').value.trim();if(!raw)return;$('addFriendInput').value='';const np=raw.includes('#')?raw.split('#')[0].trim().toLowerCase():raw.toLowerCase(),cp2=raw.includes('#')?'#'+raw.split('#')[1].trim():(raw.startsWith('#')?raw:'');const pool=[...Net.onlinePlayers.values(),...Object.values(Store.known()),...Object.values(Store.all())];const m=pool.find(p=>(cp2&&p.code===cp2)||(np&&p.nick?.toLowerCase()===np));Net.sendFriendReq(m?m.nick:raw.split('#')[0].trim(),m?.code||cp2);};
    $('openCreateClanBtn').onclick=()=>{$('createClanModal').classList.remove('hidden');};
    $('createClanForm').onsubmit=async e=>{
      e.preventDefault();const tag=$('clanTagInp').value.trim().toUpperCase().replace(/[^A-Z0-9А-ЯЁ]/g,''),name=$('clanNameInp').value.trim(),desc=$('clanDescInp').value.trim(),color=$('clanColorInp').value;
      const clans=Store.clans(),id='cl_'+tag.toLowerCase();if(clans[id])return toast('Тег уже занят','error');
      if(Store.user.clanId)await this.leaveClan(true);
      const c={id,tag,name,desc,color,leader:Store.user.nick,members:[Store.user.nick],notice:'Добро пожаловать в клан!'};
      clans[id]=c;Store.saveClans(clans);if(DB.enabled)await DB.upsertClan(c);
      Store.user.clanId=id;Store.persist();Net.broadcastClans();
      $('createClanModal').classList.add('hidden');this.refreshHud();this.renderClans();toast(`Клан [${tag}] создан!`,'gold');
    };
    $('profBioForm').onsubmit=e=>{e.preventDefault();Store.user.bio=$('profBioInput').value.trim().slice(0,60);Store.persist();toast('Статус сохранён','ok');};
    $('buyWpBtn').onclick=()=>{if(WP_PAY_URL&&WP_PAY_URL!=='#')window.open(WP_PAY_URL,'_blank');else toast('Укажи WP_PAY_URL или введи WP-TEST в «Код игрока»','gold');};
    $('donateBtn').onclick=()=>{if(DONATE_URL&&DONATE_URL!=='#')window.open(DONATE_URL,'_blank');else toast('Заглушка доната: замени DONATE_URL в main.js','gold');};
    $('promoForm').onsubmit=async e=>{
      e.preventDefault();const raw=$('promoInput').value.trim().toUpperCase();if(!raw)return;$('promoInput').value='';const u=Store.user;
      if(DB.enabled){
        const res=await DB.redeemPromo(raw);if(!res?.ok)return toast(res?.msg||'Ошибка кода','error');
        if(res.slices!==undefined)u.slices=res.slices;if(res.wp_until!==undefined)u.wpUntil=Number(res.wp_until);if(res.creator)u.creatorCode=res.creator;
        if(res.wp_days>=28&&!u.backpack.some(it=>it&&it.kind==='skin'&&it.id==='golden_rind'))Store.addItem('skin','golden_rind');
        Store.persist();AudioFX.drop();this.refreshHud();this.renderStore();return toast(res.msg,'gold');
      }
      const pc=PROMO_CODES[raw];
      if(!pc){u.creatorCode=raw;Store.persist();this.renderStore();return toast(`Поддерживаешь игрока: ${raw}`,'ok');}
      if(u.usedCodes.includes(raw))return toast('Код уже использован','error');
      u.usedCodes.push(raw);if(pc.slices)u.slices+=pc.slices;if(pc.creator)u.creatorCode=pc.creator;if(pc.wpDays)Store.grantWp(pc.wpDays);
      Store.persist();AudioFX.drop();this.refreshHud();this.renderStore();toast(pc.label,'gold');
    };
    $('dropEquipBtn').onclick=()=>{if(!this.pendingDrop)return;if(this.pendingDrop.uid)Store.equipByUid(this.pendingDrop.uid);if(Engine.game?.me)Engine.applyLoadoutToMe();this.refreshHud();if(this.currentTab==='inv')this.renderBackpack();$('dropModal').classList.add('hidden');this.pendingDrop=null;toast('Экипировано!','gold');};
    $('hudDropAlert').onclick=()=>{if(this.pendingDrop){this.showDropModal(this.pendingDrop);$('hudDropAlert').classList.add('hidden');}};
    window.addEventListener('mousemove',e=>{this.podiumMouse.x=e.clientX;this.podiumMouse.y=e.clientY;});
    $('podiumCanvas').onclick=()=>{this.podiumBounce=1;AudioFX.pop();};
  },

  async startMatchmaking(){
    if(this.mmTimer)return;
    const pool=[...this.selectedMaps].filter(id=>(MODE_MAPS[this.mode]||[]).includes(id));
    if(!pool.length)return toast('Выбери хотя бы одну карту','error');
    this.mmSec=0;$('bigPlayBtn').disabled=true;$('mmQueueBar').classList.remove('hidden');$('mmQueueInfo').textContent='Очередь: 00:00';
    if(DB.enabled)await Net.refreshRooms();
    this.mmTimer=setInterval(async()=>{
      this.mmSec++;$('mmQueueInfo').textContent=`Очередь: ${String((this.mmSec/60)|0).padStart(2,'0')}:${String(this.mmSec%60).padStart(2,'0')}`;
      if(DB.enabled)await Net.refreshRooms();
      const match=[...Net.remoteServers.values()].find(s=>s.official&&s.mode===this.mode&&pool.includes(s.map));
      if(match||this.mmSec>=3){
        clearInterval(this.mmTimer);this.mmTimer=null;
        const mapId=match?match.map:pool[(Math.random()*pool.length)|0];
        this.mmTarget={joinCode:match?.code||null,mode:this.mode,map:mapId};
        $('mmFoundInfo').textContent=`${MODE_META[this.mode].name} • ${getMap(mapId).name}${match?' • Найден игрок!':''}`;
        this.mmAcceptSec=15;$('mmAcceptTimer').textContent='15';$('mmFoundModal').classList.remove('hidden');AudioFX.drop();
        this.mmAcceptTimer=setInterval(()=>{this.mmAcceptSec--;$('mmAcceptTimer').textContent=String(this.mmAcceptSec);if(this.mmAcceptSec<=0)this.cancelQueue();},1000);
      }
    },1000);
  },
  cancelQueue(){if(this.mmTimer){clearInterval(this.mmTimer);this.mmTimer=null;}if(this.mmAcceptTimer){clearInterval(this.mmAcceptTimer);this.mmAcceptTimer=null;}$('mmQueueBar').classList.add('hidden');$('mmFoundModal').classList.add('hidden');$('bigPlayBtn').disabled=false;this.mmTarget=null;},
  acceptMatch(){
    const t=this.mmTarget;this.cancelQueue();if(!t)return;
    const def=MODE_DEFAULTS[t.mode]||MODE_DEFAULTS.koth;
    if(t.joinCode)Engine.joinRoom(t.joinCode,false);
    else Engine.startHost({name:`${MODE_META[t.mode].name} • ${getMap(t.map).name}`,mode:t.mode,map:t.map,bots:def.bots,goal:def.goal,official:true});
  },
  openCommunity(sub='friends'){this.commTab=sub;this.switchTab('community');},
  switchTab(tab){
    this.currentTab=tab;this.bpMoveIdx=null;
    ['play','inv','store','servers','community','profile'].forEach(t=>$('tab-'+t).classList.toggle('hidden',t!==tab));
    document.querySelectorAll('#topNav .nav-item').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
    if(tab==='inv'){Store.user.unseenDrops=0;Store.persist();this.refreshHud();this.renderBackpack();}
    if(tab==='store')this.renderStore();
    if(tab==='servers'){Net.refreshRooms();this.renderServers();}
    if(tab==='community')this.renderCommunity();
    if(tab==='profile')this.renderProfile();
    if(tab==='play'){this.refreshHud();this.startPodium();}else this.stopPodium();
  },
  enterLobby(){this.stopAuthAnim();$('authScreen').classList.add('hidden');$('gameScreen').classList.add('hidden');$('lobbyScreen').classList.remove('hidden');Net.startLobbySync();Net.updateNetBadge();this.refreshHud();this.switchTab('play');if(this.pendingDrop)this.showDropModal(this.pendingDrop);},
  refreshHud(){
    const u=Store.user;if(!u)return;const eq=Store.getEquippedIds(u),r=getRank(u.elo),wp=isWpActive(u),tag=Store.getClanTag(u);
    this.setSwatch($('topAvatar'),eq.skin);$('topNick').textContent=(tag?`[${tag}] `:'')+u.nick;
    $('topProfileChip').classList.toggle('wp',wp);$('topSlices').textContent=u.slices.toLocaleString('ru-RU');
    $('podNick').innerHTML=`${tag?`<span class="tag tag-clan">[${esc(tag)}]</span>`:''}<span>${esc(u.nick)}</span>${wp?'<span class="tag tag-wp">WP</span>':''}`;
    $('podRank').textContent=`${r.name} • ${u.elo} ELO`;$('podRank').style.color=r.color;
    const lp=WEAPONS[eq.pistol]||WEAPONS.pistol,ls=WEAPONS[eq.shotgun]||WEAPONS.shotgun,sk=getSkin(eq.skin);
    $('loPistol').textContent=lp.name;$('loShotgun').textContent=ls.name;$('loSkin').textContent=sk.name;
    const dp=$('miniPistolCv').getContext('2d');dp.clearRect(0,0,84,58);dp.save();dp.translate(42,31);drawWeaponShape(dp,lp.id,.82);dp.restore();
    const ds=$('miniShotgunCv').getContext('2d');ds.clearRect(0,0,84,58);ds.save();ds.translate(42,31);drawWeaponShape(ds,ls.id,.75);ds.restore();
    const dk=$('miniSkinCv').getContext('2d');dk.clearRect(0,0,84,58);dk.save();dk.translate(42,29);drawMelon(dk,sk.id,'pistol',-.15,17);dk.restore();
    const mg=getMug(eq.mug);
    if($('loMug'))$('loMug').textContent=mg.name;
    if($('miniMugCv')){const dm=$('miniMugCv').getContext('2d');dm.clearRect(0,0,84,58);dm.save();dm.translate(42,30);drawMugShape(dm,mg.id,.85);dm.restore();}
    const tn=eq.taunt?getTaunt(eq.taunt):null;
    if($('loTaunt'))$('loTaunt').textContent=tn?tn.name:'Нет';
    if($('miniTauntCv')){
      const dt=$('miniTauntCv').getContext('2d');dt.clearRect(0,0,84,58);
      if(tn){dt.save();dt.translate(42,29);drawTauntShape(dt,tn.id,.95);dt.restore();}
      else{dt.fillStyle='#475569';dt.font='900 18px Rubik,sans-serif';dt.textAlign='center';dt.textBaseline='middle';dt.fillText('G',42,30);}
    }
    $('invBadge').textContent=u.unseenDrops;$('invBadge').classList.toggle('hidden',!u.unseenDrops);
    $('friendsBadge').textContent=u.pendingIn?.length||0;$('friendsBadge').classList.toggle('hidden',!(u.pendingIn?.length));
    const wkReady=!!(u.weekly&&!u.weekly.claimed&&u.weekly.progress>=u.weekly.goal);
    $('storeBadge').classList.toggle('hidden',!wkReady);$('playWkAlert').classList.toggle('hidden',!wkReady);
  },

  openPlayerProfile(nick){
    if(!nick)return;const u=Store.user;if(nick.toLowerCase()===u.nick.toLowerCase()){this.switchTab('profile');return;}
    const on=Net.onlinePlayers.get(nick.toLowerCase()),kn=Store.known()[nick.toLowerCase()],ac=Store.all()[nick.toLowerCase()];
    const p=on||ac||kn||{nick,elo:1000,wins:0,losses:0,kills:0,deaths:0,matches:0,skin:'rind',code:'',bio:'',clanTag:'',wp:false};
    const r=getRank(p.elo||1000),wp=!!(p.wp||isWpActive(ac));
    const st=ac?.stats||{wins:p.wins||0,losses:p.losses||0,kills:p.kills||0,deaths:p.deaths||0,matches:p.matches||((p.wins||0)+(p.losses||0))};
    const kd=st.deaths>0?(st.kills/st.deaths).toFixed(2):st.kills.toFixed(2),wr=st.matches>0?Math.round((st.wins/st.matches)*100):0;
    const isFr=u.friends.some(f=>f.nick.toLowerCase()===nick.toLowerCase());
    const skinId=on?.skin||kn?.skin||(ac?Store.getEquippedIds(ac).skin:'rind');
    $('playerModalBody').innerHTML=`<div style="display:flex;gap:14px;align-items:center;margin-bottom:14px;"><div style="width:94px;height:86px;border-radius:12px;background:#0c121a;border:2px solid var(--ink);display:grid;place-items:center;"><canvas id="pmCanvas" width="94" height="86"></canvas></div><div><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;"><b style="font-size:20px;">${esc(p.nick)}</b>${wp?'<span class="tag tag-wp">WP</span>':''}${p.clanTag?`<span class="tag tag-clan">[${esc(p.clanTag)}]</span>`:''}</div><div style="font-size:12px;font-weight:800;color:${r.color};margin-top:3px;">${r.name} • ${p.elo||1000} ELO</div><div style="font-size:11.5px;color:var(--muted);margin-top:4px;">${esc(p.bio||'Без статуса')}</div><div style="font-size:11px;margin-top:5px;display:flex;align-items:center;gap:5px;"><span class="status-dot ${on?(on.state==='game'?'game':'on'):''}"></span>${on?(on.state==='game'?`В матче (${on.roomCode||''})`:'В сети'):'Оффлайн'}</div></div></div><div class="eq-3" style="margin-bottom:14px;"><div class="stat-tile"><div class="sv">${st.matches}</div><div class="sl">Матчи</div></div><div class="stat-tile"><div class="sv" style="color:#4ade80;">${wr}%</div><div class="sl">Винрейт</div></div><div class="stat-tile"><div class="sv" style="color:var(--ct);">${kd}</div><div class="sl">K/D</div></div></div><div style="display:flex;gap:8px;flex-wrap:wrap;">${!isFr?`<button class="btn btn-green btn-sm" id="pmAddFr">+ В друзья</button>`:'<span class="tag tag-casual">В друзьях</span>'}${on?.state==='game'&&on.roomCode?`<button class="btn btn-ct btn-sm" id="pmJoin">Войти</button><button class="btn btn-slate btn-sm" id="pmSpec">Смотреть WMTV</button>`:''}</div>`;
    const cx=$('pmCanvas').getContext('2d');cx.save();cx.translate(47,46);drawMelon(cx,skinId,'pistol',-.1,25,false,wp?'#ffd54f':r.color);cx.restore();
    if($('pmAddFr'))$('pmAddFr').onclick=()=>{Net.sendFriendReq(p.nick,p.code||'');$('playerModal').classList.add('hidden');};
    if($('pmJoin'))$('pmJoin').onclick=()=>{$('playerModal').classList.add('hidden');Engine.joinRoom(on.roomCode,false);};
    if($('pmSpec'))$('pmSpec').onclick=()=>{$('playerModal').classList.add('hidden');Engine.joinRoom(on.roomCode,true);};
    $('playerModal').classList.remove('hidden');
  },

  sortBackpack(){
    const u=Store.user,eqU=new Set([u.equipped.pistol,u.equipped.shotgun,u.equipped.skin,u.equipped.mug,u.equipped.taunt].filter(Boolean)),items=u.backpack.filter(Boolean);
    items.sort((a,b)=>{
      const ae=eqU.has(a.uid)?0:1,be=eqU.has(b.uid)?0:1;if(ae!==be)return ae-be;
      const am=getItemMeta(a),bm=getItemMeta(b);
      const ord=it=>it.kind==='case'?5:it.kind==='skin'?4:it.kind==='taunt'?3:it.kind==='mug'?2:getItemMeta(it).slot==='pistol'?0:1;
      if(ord(a)!==ord(b))return ord(a)-ord(b);
      return RARITY[bm.rarity].order-RARITY[am.rarity].order;
    });
    u.backpack=Store.emptyBP();
    for(let i=0;i<items.length&&i<BACKPACK_SLOTS;i++)u.backpack[i]=items[i];
    Store.persist();this.bpSelIdx=0;this.bpMoveIdx=null;this.renderBackpack();AudioFX.click();toast('Рюкзак отсортирован','ok');
  },
  renderBackpack(){
    const u=Store.user;document.querySelectorAll('#invFilters .flt-btn').forEach(b=>b.classList.toggle('active',b.dataset.flt===this.invFilter));
    $('bpCapacity').textContent=`${Store.bpCount(u)} / ${BACKPACK_SLOTS}`;$('bpMoveCancelBtn').classList.toggle('hidden',this.bpMoveIdx===null);
    const grid=$('bpGrid');grid.innerHTML='';
    for(let i=0;i<BACKPACK_SLOTS;i++){
      const it=u.backpack[i],slot=document.createElement('div');slot.className='bp-slot '+(it?'filled':'empty');
      if(it){
        const meta=getItemMeta(it),col=RARITY[meta.rarity].color,eq=Store.isEquippedUid(it.uid,u),itS=it.kind==='case'?'case':it.kind==='skin'?'skin':it.kind==='taunt'?'taunt':it.kind==='mug'?'mug':meta.slot;
        slot.style.setProperty('--slot-r',col);slot.draggable=true;if(it.kind==='case')slot.classList.add('is-case');
        if(this.invFilter!=='all'&&this.invFilter!==itS)slot.classList.add('dimmed');
        if(this.bpSelIdx===i)slot.classList.add('selected');if(this.bpMoveIdx===i)slot.classList.add('moving-src');
        slot.innerHTML=`<span class="bp-cls">${esc(meta.short||'•')}</span>${eq?'<span class="bp-eq-tag">ЭК</span>':''}<canvas width="110" height="84"></canvas><span class="bp-lbl">${esc(meta.name.replace(/^Кейс «|»$/g,''))}</span>`;
        drawItemThumb(slot.querySelector('canvas').getContext('2d'),it,55,44,1.18,24,1.08);
      }else{if(this.bpMoveIdx!==null)slot.classList.add('move-target');slot.innerHTML=`<span class="bp-idx">${i+1}</span>`;if(this.bpSelIdx===i)slot.classList.add('selected');}
      slot.onclick=()=>{if(this.bpMoveIdx!==null){if(this.bpMoveIdx!==i){const t=u.backpack[i];u.backpack[i]=u.backpack[this.bpMoveIdx];u.backpack[this.bpMoveIdx]=t;Store.persist();this.bpSelIdx=i;AudioFX.click();}this.bpMoveIdx=null;this.renderBackpack();return;}this.bpSelIdx=i;AudioFX.click();this.renderBackpack();};
      slot.ondblclick=()=>{if(!it)return;if(it.kind==='case'){this.openCaseSlot(i);return;}Store.equipByUid(it.uid);AudioFX.pop();this.refreshHud();this.renderBackpack();toast(`Экипировано: ${getItemMeta(it).name}`,'gold');};
      slot.ondragstart=e=>{if(!it){e.preventDefault();return;}this.bpDragIdx=i;e.dataTransfer.effectAllowed='move';};
      slot.ondragover=e=>{e.preventDefault();slot.classList.add('drag-over');};
      slot.ondragleave=()=>slot.classList.remove('drag-over');
      slot.ondrop=e=>{e.preventDefault();slot.classList.remove('drag-over');const from=this.bpDragIdx;this.bpDragIdx=null;if(from===null||from===i)return;const t=u.backpack[i];u.backpack[i]=u.backpack[from];u.backpack[from]=t;Store.persist();this.bpSelIdx=i;this.renderBackpack();AudioFX.click();};
      grid.appendChild(slot);
    }
    this.renderInspector();
  },
  renderInspector(){
    const u=Store.user,it=u.backpack[this.bpSelIdx],box=$('invInspector');
    if(!it){box.style.borderTopColor='#475569';box.innerHTML=`<div style="color:var(--muted);font-size:12.5px;text-align:center;margin:auto 0;padding:30px 10px;">Пустой слот #${this.bpSelIdx+1}.<br/>Выбери предмет в рюкзаке.</div>`;return;}
    const meta=getItemMeta(it),col=RARITY[meta.rarity].color,eq=Store.isEquippedUid(it.uid,u),sal=SALVAGE_VAL[meta.rarity]||0,canDel=!eq;
    box.style.borderTopColor=col;
    const specs=(it.kind==='weapon'||it.kind==='mug'||it.kind==='taunt')
      ? meta.specs.map(([k,v,c])=>`<div class="spec-row"><span>${esc(k)}</span><span class="sp-${c}">${esc(v)}</span></div>`).join('')
      : it.kind==='case'
        ? meta.pool.map(([k,id])=>{
            const m=k==='weapon'?WEAPONS[id]:k==='mug'?getMug(id):k==='taunt'?getTaunt(id):getSkin(id);
            const lbl=k==='weapon'?'Оружие':k==='mug'?'Кружка':k==='taunt'?'Насмешка':'Скин';
            return`<div class="spec-row"><span style="color:${RARITY[m.rarity].color};">${esc(m.name)}</span><span class="sp-neu">${lbl}</span></div>`;
          }).join('')
        : `<div class="spec-row"><span>Тип</span><span class="sp-neu">Облик бойца</span></div>`;
    box.innerHTML=`<div><div style="font-size:10px;font-weight:900;text-transform:uppercase;color:${col};">${RARITY[meta.rarity].label} • #${this.bpSelIdx+1}</div><div class="stroke-text" style="font-size:17px;color:${col};">${esc(meta.name)}</div></div><div class="insp-prev"><canvas width="240" height="130"></canvas></div><div style="font-size:11.5px;color:#cbd5e1;">${it.kind==='case'?'Открытие бесплатно (рулетка):':esc(meta.desc||'Облик арбуза.')}</div><div style="display:flex;flex-direction:column;gap:4px;">${specs}</div>${it.kind==='case'?`<button class="btn btn-amber" id="inspOpenCase">Открыть кейс</button>`:`<button class="btn ${eq?'btn-slate':'btn-green'}" id="inspEquipBtn" ${eq?'disabled':''}>${eq?'Экипировано ✓':'Экипировать'}</button>`}<div style="display:flex;gap:6px;"><button class="btn btn-slate btn-sm" id="inspMoveBtn" style="flex:1;">Переместить</button>${it.kind!=='case'&&sal>0&&canDel?`<button class="btn btn-amber btn-sm" id="inspSalvageBtn" style="flex:1;">+${sal} долек</button>`:''}</div>${canDel?`<button class="btn btn-ghost btn-xs" id="inspDelBtn" style="color:#f87171;">${ICONS.trash}<span>Удалить</span></button>`:''}`;
    drawItemThumb(box.querySelector('canvas').getContext('2d'),it,120,68,1.85,38,1.9);
    if($('inspEquipBtn')&&!eq)$('inspEquipBtn').onclick=()=>{Store.equipByUid(it.uid);AudioFX.pop();this.refreshHud();this.renderBackpack();toast(`Экипировано: ${meta.name}`,'gold');};
    if($('inspOpenCase'))$('inspOpenCase').onclick=()=>this.openCaseSlot(this.bpSelIdx);
    $('inspMoveBtn').onclick=()=>{this.bpMoveIdx=this.bpSelIdx;this.renderBackpack();};
    if($('inspSalvageBtn'))$('inspSalvageBtn').onclick=()=>{u.backpack[this.bpSelIdx]=null;u.slices+=sal;Store.persist();this.refreshHud();this.renderBackpack();toast(`+${sal} долек`,'ok');};
    if($('inspDelBtn'))$('inspDelBtn').onclick=()=>{u.backpack[this.bpSelIdx]=null;Store.persist();this.renderBackpack();};
  },
  openCaseSlot(slotIdx){
    const u=Store.user,it=u.backpack[slotIdx];if(!it||it.kind!=='case')return;
    const cs=CASES[it.id],winIdx=28,strip=[];for(let i=0;i<36;i++){const[k,id]=cs.pool[(Math.random()*cs.pool.length)|0];strip.push({kind:k,id});}
    const won=strip[winIdx];u.backpack[slotIdx]=null;const res=Store.addItem(won.kind,won.id);
    const getMeta=x=>x.kind==='weapon'?WEAPONS[x.id]:x.kind==='mug'?getMug(x.id):x.kind==='taunt'?getTaunt(x.id):getSkin(x.id);
    $('caseModalTitle').textContent=cs.name;$('caseResultTxt').textContent='Открываем...';$('caseResultTxt').style.color='var(--amber)';
    $('caseEquipBtn').classList.add('hidden');$('caseDoneBtn').disabled=true;$('caseCloseBtn').disabled=true;
    const track=$('rouletteTrack');track.style.transition='none';track.style.transform='translateX(0px)';
    track.innerHTML=strip.map(x=>{const m=getMeta(x);return`<div class="rl-item" style="border-bottom-color:${RARITY[m.rarity].color};"><canvas width="88" height="58"></canvas><span>${esc(m.name)}</span></div>`;}).join('');
    track.querySelectorAll('canvas').forEach((cv,i)=>drawItemThumb(cv.getContext('2d'),strip[i],44,30,.95,18,.8));
    $('caseModal').classList.remove('hidden');this.refreshHud();this.renderBackpack();
    const t0=performance.now();let lastTick=-1;
    const tickRaf=now=>{const p=clamp((now-t0)/3600,0,1),eased=1-Math.pow(1-p,3),idx=Math.floor(eased*winIdx);if(idx!==lastTick&&p<1){lastTick=idx;AudioFX.tick();}if(p<1)requestAnimationFrame(tickRaf);};
    requestAnimationFrame(()=>{const wrapW=track.parentElement.clientWidth,offset=winIdx*120+12+56-wrapW/2+rand(-18,18);track.style.transition='transform 3.6s cubic-bezier(.12,.82,.18,1)';track.style.transform=`translateX(-${offset}px)`;requestAnimationFrame(tickRaf);});
    setTimeout(()=>{const m=getMeta(won);$('caseResultTxt').textContent=`Выпало: ${m.name} (${RARITY[m.rarity].label})`;$('caseResultTxt').style.color=RARITY[m.rarity].color;AudioFX.drop();$('caseDoneBtn').disabled=false;$('caseCloseBtn').disabled=false;if(res.item){$('caseEquipBtn').classList.remove('hidden');$('caseEquipBtn').onclick=()=>{Store.equipByUid(res.item.uid);this.refreshHud();this.renderBackpack();$('caseModal').classList.add('hidden');toast(`Экипировано: ${m.name}`,'gold');};}},3700);
    $('caseDoneBtn').onclick=()=>$('caseModal').classList.add('hidden');$('caseCloseBtn').onclick=()=>$('caseModal').classList.add('hidden');
  },

  renderStore(){
    const u=Store.user,wp=isWpActive(u);
    $('storeSlicesLbl').textContent=`${u.slices.toLocaleString('ru-RU')} долек`;
    $('wpActiveTxt').textContent=wp?`Активен до ${new Date(u.wpUntil).toLocaleDateString('ru-RU')}`:'';
    $('buyWpBtn').textContent=wp?'Продлить (+30 дн.)':'Оформить WP';
    $('activeCreatorTxt').textContent=u.creatorCode?`Активный код игрока: ${u.creatorCode}`:'Поддержка автора не выбрана.';
    const wk=u.weekly,ready=wk.progress>=wk.goal&&!wk.claimed;
    $('wkStatusTxt').textContent=wk.claimed?'Забрано на этой неделе':`${Math.min(wk.progress,wk.goal)} / ${wk.goal} матчей`;
    $('wkBarFill').style.width=`${clamp(wk.progress/wk.goal*100,0,100)}%`;
    const rewards=[{k:'weapon',title:'Оружие',sub:'Случайное',ic:ICONS.weapon},{k:'wp1d',title:'WP 1 день',sub:'Дроп 15–25 мин',ic:ICONS.crown},{k:'skin',title:'Скин',sub:'Случайный',ic:ICONS.skin},{k:'case',title:'Кейс',sub:'Любой кейс',ic:ICONS.caseBox}];
    $('wkRewardsGrid').innerHTML=rewards.map(r=>`<div class="wk-card ${ready?'':'disabled'}" data-wk="${r.k}"><div class="wk-ic">${r.ic}</div><b style="font-size:11.5px;">${r.title}</b><span style="font-size:9.5px;color:var(--muted);">${r.sub}</span></div>`).join('');
    $('wkRewardsGrid').onclick=e=>{
      const c=e.target.closest('[data-wk]');if(!c||!ready)return;const kind=c.dataset.wk;wk.claimed=true;
      if(kind==='wp1d'){Store.grantWp(1);AudioFX.drop();toast('Вы получили Watermelon Premium на 1 день!','gold');}
      else if(kind==='case'){const cid=CASE_IDS[(Math.random()*CASE_IDS.length)|0],res=Store.addItem('case',cid);this.showDropModal({kind:'case',id:cid,uid:res.item?.uid,slot:res.slot,full:res.full});}
      else if(kind==='weapon'){const wid=DROP_WEAPONS[(Math.random()*DROP_WEAPONS.length)|0],res=Store.addItem('weapon',wid);this.showDropModal({kind:'weapon',id:wid,uid:res.item?.uid,slot:res.slot,full:res.full});}
      else{const sid=DROP_SKINS[(Math.random()*DROP_SKINS.length)|0],res=Store.addItem('skin',sid);this.showDropModal({kind:'skin',id:sid,uid:res.item?.uid,slot:res.slot,full:res.full});}
      Store.persist();this.refreshHud();this.renderStore();
    };
    $('storeDealsGrid').innerHTML=STORE_DEALS.map((d,i)=>{const m=d.kind==='weapon'?WEAPONS[d.id]:getSkin(d.id),col=RARITY[m.rarity].color;return`<div class="deal-card" data-prev-deal="${i}" style="border-bottom-color:${col};"><div style="font-size:10px;font-weight:900;color:#4ade80;">-${Math.round((1-d.price/d.old)*100)}%</div><div class="deal-prev"><canvas width="120" height="72"></canvas></div><b style="font-size:12px;">${esc(m.name)}</b><div style="font-size:10.5px;color:var(--muted);text-decoration:line-through;">${d.old} долек</div><button class="btn btn-amber btn-xs" data-buy-deal="${i}">${d.price} долек</button></div>`;}).join('');
    $('storeDealsGrid').querySelectorAll('canvas').forEach((cv,i)=>drawItemThumb(cv.getContext('2d'),STORE_DEALS[i],60,38,1.2,24));
    $('storeDealsGrid').onclick=e=>{const b=e.target.closest('[data-buy-deal]');if(b){e.stopPropagation();this.buyDeal(+b.dataset.buyDeal);return;}const c=e.target.closest('[data-prev-deal]');if(c)this.openDealPreview(+c.dataset.prevDeal);};
  },
  buyDeal(idx){const u=Store.user,d=STORE_DEALS[idx];if(!d)return;if(u.slices<d.price)return toast('Не хватает долек арбузов','error');const res=Store.addItem(d.kind,d.id);if(res.full)return toast('Рюкзак полон (50/50)','error');u.slices-=d.price;Store.persist();this.refreshHud();this.renderStore();$('dealModal').classList.add('hidden');this.showDropModal({kind:d.kind,id:d.id,uid:res.item.uid,slot:res.slot});},
  openDealPreview(idx){
    const d=STORE_DEALS[idx],m=d.kind==='weapon'?WEAPONS[d.id]:getSkin(d.id),col=RARITY[m.rarity].color;$('dealModalTitle').textContent=m.name;
    const specs=d.kind==='weapon'?m.specs.map(([k,v,c])=>`<div class="spec-row"><span>${esc(k)}</span><span class="sp-${c}">${esc(v)}</span></div>`).join(''):`<div class="spec-row"><span>Редкость</span><span class="sp-neu" style="color:${col};">${RARITY[m.rarity].label}</span></div>`;
    $('dealModalBody').innerHTML=`<div class="insp-prev"><canvas width="260" height="128"></canvas></div><div style="font-size:12px;color:#cbd5e1;">${esc(m.desc||'Облик арбуза для матчей и меню.')}</div><div class="stack-7">${specs}</div><button class="btn btn-amber" id="dmBuyBtn">Купить за ${d.price} долек</button>`;
    drawItemThumb($('dealModalBody').querySelector('canvas').getContext('2d'),d,130,66,1.9,40);$('dmBuyBtn').onclick=()=>this.buyDeal(idx);$('dealModal').classList.remove('hidden');
  },

  renderServers(){
    const q=$('srvSearch').value.trim().toLowerCase(),f=$('srvFilter').value;
    const list=[...Net.remoteServers.values()].filter(s=>f==='all'||s.mode===f).filter(s=>!q||s.name.toLowerCase().includes(q)||s.host.toLowerCase().includes(q)||s.code.toLowerCase().includes(q));
    const tb=$('serverBody');tb.innerHTML='';
    if(!list.length){tb.innerHTML=`<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:22px;">Нет активных комнат.</td></tr>`;return;}
    for(const s of list){
      const tr=document.createElement('tr');
      tr.innerHTML=`<td><b>${esc(s.name)}</b> ${s.official?'<span class="tag tag-comp">MM</span>':'<span class="tag tag-live">CUSTOM</span>'}<div style="font-size:10px;color:var(--muted);">Хост: <span class="link-nick" data-open-prof="${esc(s.host)}">${esc(s.host)}</span></div></td><td><span class="code-chip" style="padding:2px 6px;font-size:10.5px;">${esc(s.code)}</span></td><td><span class="tag ${MODE_META[s.mode]?.cls||'tag-casual'}">${MODE_META[s.mode]?.badge||s.mode}</span></td><td>${esc(getMap(s.map).name)}</td><td>${s.players||1}</td><td style="text-align:right;display:flex;gap:5px;justify-content:flex-end;"><button class="btn btn-slate btn-xs" data-sp>WMTV</button><button class="btn btn-ct btn-xs" data-jn>Войти</button></td>`;
      tr.querySelector('[data-jn]').onclick=()=>Engine.joinRoom(s.code,false);
      tr.querySelector('[data-sp]').onclick=()=>Engine.joinRoom(s.code,true);
      tr.querySelector('[data-open-prof]').onclick=()=>this.openPlayerProfile(s.host);
      tb.appendChild(tr);
    }
  },

  async renderCommunity(){
    document.querySelectorAll('#commSubtabs .flt-btn').forEach(b=>b.classList.toggle('active',b.dataset.ctab===this.commTab));
    ['friends','clans','wmtv','elo'].forEach(t=>$('ctab-'+t).classList.toggle('hidden',t!==this.commTab));
    if(this.commTab==='friends'){if(DB.enabled)await DB.loadFriends(Store.user);this.renderFriends();}
    if(this.commTab==='clans'){if(DB.enabled)await DB.loadClans();this.renderClans();}
    if(this.commTab==='wmtv'){Net.refreshRooms();this.renderWmtv();}
    if(this.commTab==='elo'){if(DB.enabled)await DB.loadLeaderboard();this.renderElo();}
  },
  renderFriends(){
    const u=Store.user;$('myFriendCodeTxt').textContent=`${u.nick}${u.code}`;$('friendsCountLbl').textContent=u.friends.length;
    $('friendReqCard').classList.toggle('hidden',!u.pendingIn.length);$('reqCountTag').textContent=u.pendingIn.length;
    $('friendReqList').innerHTML=u.pendingIn.map(r=>`<div class="row-item"><div class="fr-left"><b class="link-nick" data-prof="${esc(r.nick)}">${esc(r.nick)}</b></div><div class="fr-actions"><button class="btn btn-green btn-xs" data-acc="${esc(r.nick)}" data-code="${esc(r.code||'')}">Принять</button><button class="btn btn-red btn-xs" data-dec="${esc(r.nick)}">✕</button></div></div>`).join('');
    $('friendReqList').onclick=e=>{const p=e.target.closest('[data-prof]');if(p)return this.openPlayerProfile(p.dataset.prof);const a=e.target.closest('[data-acc]');if(a)return Net.acceptFriend(a.dataset.acc,a.dataset.code);const d=e.target.closest('[data-dec]');if(d)return Net.declineFriend(d.dataset.dec);};
    $('friendsList').innerHTML=!u.friends.length?`<div style="color:var(--muted);font-size:12px;text-align:center;padding:14px;">Нет друзей.</div>`:u.friends.map(f=>{const on=Net.onlinePlayers.get(f.nick.toLowerCase());return`<div class="row-item"><div class="fr-left"><div><div class="fr-name"><span class="link-nick" data-prof="${esc(f.nick)}">${esc(f.nick)}</span>${on?.wp?'<span class="tag tag-wp">WP</span>':''}${on?.clanTag?`<span class="tag tag-clan">[${esc(on.clanTag)}]</span>`:''}</div><div class="fr-sub"><span class="status-dot ${on?(on.state==='game'?'game':'on'):''}"></span>${on?(on.state==='game'?`В матче (${on.roomCode})`:'В сети'):'Оффлайн'}</div></div></div><div class="fr-actions">${on?.state==='game'&&on.roomCode?`<button class="btn btn-ct btn-xs" data-jn="${esc(on.roomCode)}">Войти</button>`:''}${Net.hostedSrv?`<button class="btn btn-amber btn-xs" data-iv="${esc(f.nick)}">Позвать</button>`:''}<button class="btn btn-ghost btn-xs" data-rm="${esc(f.nick)}">✕</button></div></div>`;}).join('');
    $('friendsList').onclick=e=>{const p=e.target.closest('[data-prof]');if(p)return this.openPlayerProfile(p.dataset.prof);const j=e.target.closest('[data-jn]');if(j)return Engine.joinRoom(j.dataset.jn,false);const iv=e.target.closest('[data-iv]');if(iv)return Net.inviteFriend(iv.dataset.iv,Net.hostedSrv?.code);const rm=e.target.closest('[data-rm]');if(rm)return Net.removeFriend(rm.dataset.rm);};
    const onl=[...Net.onlinePlayers.values()];$('onlineCountLbl').textContent=onl.length;
    $('onlinePlayersList').innerHTML=!onl.length?`<div style="color:var(--muted);font-size:12px;text-align:center;padding:14px;">Сейчас никого нет в сети.</div>`:onl.map(p=>{const isF=u.friends.some(f=>f.nick.toLowerCase()===p.nick.toLowerCase());return`<div class="row-item"><div class="fr-left"><div><div class="fr-name"><span class="link-nick" data-prof="${esc(p.nick)}">${esc(p.nick)}</span>${p.wp?'<span class="tag tag-wp">WP</span>':''}${p.clanTag?`<span class="tag tag-clan">[${esc(p.clanTag)}]</span>`:''}</div><div class="fr-sub"><span class="status-dot ${p.state==='game'?'game':'on'}"></span>${p.state==='game'?'В матче':'В меню'} • ${p.elo} ELO</div></div></div><div class="fr-actions">${p.state==='game'&&p.roomCode?`<button class="btn btn-slate btn-xs" data-sp="${esc(p.roomCode)}">WMTV</button>`:''}${!isF?`<button class="btn btn-green btn-xs" data-ad="${esc(p.nick)}" data-cd="${esc(p.code||'')}">+ Друг</button>`:'<span class="tag tag-casual">Друг</span>'}</div></div>`;}).join('');
    $('onlinePlayersList').onclick=e=>{const p=e.target.closest('[data-prof]');if(p)return this.openPlayerProfile(p.dataset.prof);const s=e.target.closest('[data-sp]');if(s)return Engine.joinRoom(s.dataset.sp,true);const a=e.target.closest('[data-ad]');if(a)return Net.sendFriendReq(a.dataset.ad,a.dataset.cd);};
  },
  async leaveClan(silent){
    const u=Store.user,cs=Store.clans(),c=cs[u.clanId];
    if(c){c.members=c.members.filter(m=>m.toLowerCase()!==u.nick.toLowerCase());if(!c.members.length){delete cs[u.clanId];if(DB.enabled)await DB.deleteClan(u.clanId);}else{if(c.leader.toLowerCase()===u.nick.toLowerCase())c.leader=c.members[0];if(DB.enabled)await DB.upsertClan(c);}Store.saveClans(cs);Net.broadcastClans();}
    u.clanId=null;Store.persist();if(!silent){this.refreshHud();this.renderClans();toast('Ты вышел из клана','ok');}
  },
  renderClans(){
    const u=Store.user,cs=Store.clans(),mine=u.clanId?cs[u.clanId]:null,mc=$('myClanCard');
    if(!mine)mc.innerHTML=`<div class="sc-title"><span>Мой клан</span></div><div style="color:var(--muted);font-size:12.5px;text-align:center;padding:20px;">Ты не состоишь в клане.</div>`;
    else{
      const isLeader=mine.leader.toLowerCase()===u.nick.toLowerCase();
      mc.innerHTML=`<div class="sc-title"><span style="color:${esc(mine.color)};">[${esc(mine.tag)}] ${esc(mine.name)}</span><button class="btn btn-red btn-xs" id="leaveClanBtn">Выйти</button></div><div style="font-size:12px;color:#cbd5e1;">${esc(mine.desc||'')}</div><div class="row-item" style="padding:7px 9px;background:#090e15;"><span style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--amber);">${ICONS.megaphone}${esc(mine.notice||'')}</span>${isLeader?`<button class="btn btn-ghost btn-xs" id="editNoticeBtn" title="Изменить">${ICONS.edit}</button>`:''}</div><div class="stack-7">${mine.members.map(m=>`<div class="row-item" style="padding:6px 9px;"><span class="link-nick" data-prof="${esc(m)}">${esc(m)}</span><div class="fr-actions"><span class="tag">${m.toLowerCase()===mine.leader.toLowerCase()?'Лидер':'Боец'}</span>${isLeader&&m.toLowerCase()!==u.nick.toLowerCase()?`<button class="btn btn-ghost btn-xs" data-kick="${esc(m)}" style="color:#f87171;">✕</button>`:''}</div></div>`).join('')}</div>`;
      $('leaveClanBtn').onclick=()=>this.leaveClan(false);
      if($('editNoticeBtn'))$('editNoticeBtn').onclick=async()=>{const txt=prompt('Новое объявление клана:',mine.notice||'');if(txt===null)return;const cl=Store.clans();if(cl[mine.id]){cl[mine.id].notice=txt.trim().slice(0,90);Store.saveClans(cl);if(DB.enabled)await DB.upsertClan(cl[mine.id]);Net.broadcastClans();this.renderClans();}};
      mc.onclick=async e=>{const p=e.target.closest('[data-prof]');if(p)return this.openPlayerProfile(p.dataset.prof);const k=e.target.closest('[data-kick]');if(k){const cl=Store.clans();if(cl[mine.id]){cl[mine.id].members=cl[mine.id].members.filter(x=>x!==k.dataset.kick);Store.saveClans(cl);if(DB.enabled)await DB.upsertClan(cl[mine.id]);Net.broadcastClans();this.renderClans();toast(`${k.dataset.kick} исключён`,'ok');}}};
    }
    const list=Object.values(cs);
    $('clansList').innerHTML=!list.length?`<div style="color:var(--muted);font-size:12px;text-align:center;padding:18px;">Кланов пока нет.</div>`:list.map(c=>`<div class="row-item"><div><div class="fr-name"><span class="tag" style="background:${esc(c.color)};color:#090d14;">[${esc(c.tag)}]</span>${esc(c.name)}</div><div class="fr-sub">Участников: ${c.members.length} • Лидер: <span class="link-nick" data-prof="${esc(c.leader)}">${esc(c.leader)}</span></div></div>${u.clanId===c.id?'<span class="tag tag-casual">Твой</span>':`<button class="btn btn-ct btn-xs" data-join-clan="${esc(c.id)}">Вступить</button>`}</div>`).join('');
    $('clansList').onclick=async e=>{const p=e.target.closest('[data-prof]');if(p)return this.openPlayerProfile(p.dataset.prof);const j=e.target.closest('[data-join-clan]');if(!j)return;if(u.clanId)await this.leaveClan(true);const cl=Store.clans(),t=cl[j.dataset.joinClan];if(!t)return;if(!t.members.some(m=>m.toLowerCase()===u.nick.toLowerCase()))t.members.push(u.nick);Store.saveClans(cl);if(DB.enabled)await DB.upsertClan(t);u.clanId=t.id;Store.persist();Net.broadcastClans();this.refreshHud();this.renderClans();toast(`Ты вступил в [${t.tag}]`,'gold');};
  },
  renderWmtv(){
    const list=[...Net.remoteServers.values()],box=$('wmtvList');
    if(!list.length){box.innerHTML=`<div style="text-align:center;padding:28px 12px;display:flex;flex-direction:column;align-items:center;gap:10px;"><div style="color:var(--muted);font-size:13px;">Сейчас нет активных матчей в эфире.</div><button class="btn btn-amber btn-sm" id="wmtvGoPlay">Начать матч</button></div>`;$('wmtvGoPlay').onclick=()=>this.switchTab('play');return;}
    box.innerHTML=list.map(s=>`<div class="wmtv-card"><div class="wmtv-prev"><canvas width="88" height="60" data-mp="${esc(s.map)}"></canvas></div><div style="flex:1;min-width:140px;"><div class="fr-name"><span class="tag tag-live">LIVE</span>${esc(s.name)} <span style="color:var(--amber);font-size:15px;">${s.sA??0}:${s.sB??0}</span></div><div class="fr-sub">${esc(getMap(s.map).name)} • Игроков: ${s.players||1} • Зрителей: ${s.spectators||0}</div></div><button class="btn btn-amber btn-sm" data-watch="${esc(s.code)}">Смотреть</button></div>`).join('');
    box.querySelectorAll('canvas[data-mp]').forEach(cv=>drawMapPreview(cv.getContext('2d'),getMap(cv.dataset.mp),88,60,MAP_THEMES));
    box.onclick=e=>{const b=e.target.closest('[data-watch]');if(b)Engine.joinRoom(b.dataset.watch,true);};
  },
  renderElo(){
    const u=Store.user,m=new Map();
    for(const a of Object.values(Store.all()))m.set(a.nick.toLowerCase(),{nick:a.nick,elo:a.elo||1000,wins:a.stats?.wins||0,wp:isWpActive(a),clanTag:Store.getClanTag(a)});
    for(const k of Object.values(Store.known()))if(!m.has(k.nick.toLowerCase()))m.set(k.nick.toLowerCase(),{nick:k.nick,elo:k.elo||1000,wins:k.wins||0,wp:!!k.wp,clanTag:k.clanTag||''});
    const list=[...m.values()].sort((a,b)=>b.elo-a.elo||b.wins-a.wins),[p1,p2,p3]=list;
    $('top3Podium').innerHTML=`<div class="pod pod-2"><b>#2</b><span class="link-nick" data-prof="${esc(p2?.nick||'')}">${p2?esc(p2.nick):'—'}</span><small>${p2?p2.elo+' ELO':''}</small></div><div class="pod pod-1"><b>#1</b><span class="link-nick" data-prof="${esc(p1?.nick||'')}">${p1?esc(p1.nick):'—'}</span><small>${p1?p1.elo+' ELO':''}</small></div><div class="pod pod-3"><b>#3</b><span class="link-nick" data-prof="${esc(p3?.nick||'')}">${p3?esc(p3.nick):'—'}</span><small>${p3?p3.elo+' ELO':''}</small></div>`;
    $('lbBody').innerHTML=list.map((p,i)=>{const r=getRank(p.elo),me=p.nick.toLowerCase()===u.nick.toLowerCase();return`<tr class="${me?'me':''}"><td><b>${i+1}</b></td><td><span class="link-nick" data-prof="${esc(p.nick)}">${p.clanTag?`[${esc(p.clanTag)}] `:''}${esc(p.nick)}</span> ${p.wp?'<span class="tag tag-wp">WP</span>':''}</td><td style="color:${r.color};">${r.name}</td><td><b>${p.elo}</b></td><td>${p.wins}</td></tr>`;}).join('');
    $('ctab-elo').onclick=e=>{const p=e.target.closest('[data-prof]');if(p&&p.dataset.prof)this.openPlayerProfile(p.dataset.prof);};
    const cur=getRank(u.elo).name;
    $('rankLadder').innerHTML=RANKS.map(r=>`<div style="display:flex;justify-content:space-between;padding:6px 10px;border-radius:8px;border:2px solid ${r.name===cur?'var(--amber)':'var(--ink)'};background:${r.name===cur?'#243247':'#0f1620'};font-size:12px;"><b style="color:${r.color};">${r.name}</b><span>${r.min}+ ELO</span></div>`).join('');
  },
  renderProfile(){
    const u=Store.user,st=u.stats,eq=Store.getEquippedIds(u),r=getRank(u.elo),nr=getNextRank(u.elo),wp=isWpActive(u),tag=Store.getClanTag(u);
    $('profNick').textContent=u.nick;$('profWpTag').classList.toggle('hidden',!wp);
    $('profClanTag').textContent=tag?`[${tag}]`:'';$('profClanTag').classList.toggle('hidden',!tag);
    $('profRank').textContent=r.name;$('profRank').style.background=r.color;$('profRank').style.color='#090d14';
    $('profCodeBtn').textContent=`${u.nick}${u.code}`;$('profEloTxt').textContent=`${u.elo} ELO`;
    $('profNextRankTxt').textContent=nr?`До ${nr.name}: ${nr.min-u.elo}`:'Макс. ранг';
    $('profRankBar').style.width=nr?`${clamp((u.elo-r.min)/(nr.min-r.min)*100,4,100)}%`:'100%';
    $('profBioInput').value=u.bio||'';
    const cx=$('profCanvas').getContext('2d');cx.clearRect(0,0,180,150);cx.save();cx.translate(90,78);drawMelon(cx,eq.skin,eq.pistol,-.1,42,false,wp?'#ffd54f':r.color);cx.restore();
    const kd=st.deaths>0?(st.kills/st.deaths).toFixed(2):st.kills.toFixed(2),wr=st.matches>0?Math.round((st.wins/st.matches)*100):0;
    $('profStats').innerHTML=`<div class="stat-tile"><div class="sv">${st.matches}</div><div class="sl">Матчи</div></div><div class="stat-tile"><div class="sv" style="color:#4ade80;">${st.wins}</div><div class="sl">Победы</div></div><div class="stat-tile"><div class="sv" style="color:#4ade80;">${wr}%</div><div class="sl">Винрейт</div></div><div class="stat-tile"><div class="sv">${st.kills}</div><div class="sl">Фраги</div></div><div class="stat-tile"><div class="sv" style="color:#f87171;">${st.deaths}</div><div class="sl">Смерти</div></div><div class="stat-tile"><div class="sv" style="color:var(--ct);">${kd}</div><div class="sl">K/D</div></div>`;
    const h=u.history||[];$('profHistCount').textContent=h.length;
    $('profHistory').innerHTML=!h.length?`<div style="color:var(--muted);font-size:12px;text-align:center;padding:12px;">Нет матчей.</div>`:h.slice(0,10).map(m=>`<div class="row-item" style="padding:7px 11px;"><div><span class="tag ${m.win?'tag-casual':'tag-dm'}">${m.win?'Победа':'Пораж.'}</span> <b>${esc(m.mode)}</b> <small style="color:var(--muted);">${m.kills}/${m.deaths}</small></div><b style="color:${m.eloDelta==null?'var(--muted)':m.eloDelta>=0?'#4ade80':'#f87171'};">${m.eloDelta==null?'—':(m.eloDelta>=0?'+':'')+m.eloDelta}</b></div>`).join('');
  },
  showDropModal(d){
    this.pendingDrop=d;const m=getItemMeta(d),col=RARITY[m.rarity].color;
    $('dropModalCard').style.borderTopColor=col;$('dropName').textContent=m.name;
    $('dropSub').textContent=`${RARITY[m.rarity].label}${d.full?' • Рюкзак полон!':` • Слот #${(d.slot??0)+1}`}`;$('dropSub').style.color=col;
    $('dropDesc').textContent=m.desc||'';$('dropEquipBtn').classList.toggle('hidden',!!d.full||d.kind==='case');
    const cx=$('dropCanvas').getContext('2d');cx.clearRect(0,0,240,140);drawItemThumb(cx,d,120,72,2.0,42,2.0);
    $('dropModal').classList.remove('hidden');AudioFX.drop();
  },
  startPodium(){
    this.stopPodium();const cv=$('podiumCanvas'),cx=cv.getContext('2d');let last=performance.now();
    const tick=now=>{
      if(!Store.user||$('lobbyScreen').classList.contains('hidden')||this.currentTab!=='play')return;
      const dt=Math.min(.05,(now-last)/1000);last=now;this.podiumBounce=Math.max(0,this.podiumBounce-dt*3.8);
      cx.clearRect(0,0,cv.width,cv.height);const rc=cv.getBoundingClientRect(),ang=Math.atan2(this.podiumMouse.y-(rc.top+rc.height*.45),this.podiumMouse.x-(rc.left+rc.width*.5)),bob=Math.sin(now*.0032)*5,sq=1+Math.sin(this.podiumBounce*Math.PI)*.12;
      cx.save();cx.translate(cv.width/2,cv.height*.74);cx.fillStyle='#1e293b';cx.strokeStyle='#090d14';cx.lineWidth=4;cx.beginPath();cx.ellipse(0,0,86,20,0,0,Math.PI*2);cx.fill();cx.stroke();cx.strokeStyle=isWpActive(Store.user)?'#ffd54f':'#f5a623';cx.lineWidth=3;cx.beginPath();cx.ellipse(0,0,64,13,0,0,Math.PI*2);cx.stroke();cx.restore();
      const eq=Store.getEquippedIds();cx.save();cx.translate(cv.width/2,cv.height*.45+bob);cx.scale(sq,2-sq);drawMelon(cx,eq.skin,eq.pistol,ang,46,false,isWpActive(Store.user)?'#ffd54f':'rgba(245,166,35,.4)');cx.restore();
      this.podiumRaf=requestAnimationFrame(tick);
    };this.podiumRaf=requestAnimationFrame(tick);
  },
  stopPodium(){if(this.podiumRaf){cancelAnimationFrame(this.podiumRaf);this.podiumRaf=null;}}
};

/* ==================== GAME ENGINE ==================== */
const Engine = {
  canvas:$('gameCanvas'),ctx:null,terrainCanvas:null,decalCanvas:null,decalCtx:null,
  vw:0,vh:0,dpr:1,raf:null,lastTs:0,accum:0,game:null,lastCfg:null,sbPinned:false,fpsFrames:0,fpsAcc:0,
  keys:Object.create(null),mouse:{x:0,y:0,wx:1000,wy:700,down:false,rdown:false},
  touch:{enabled:false,moveX:0,moveY:0,aimActive:false,aimX:1,aimY:0,fireBtn:false,adsToggle:false},
  hudCache:Object.create(null),hudTimer:0,hitMarker:0,crossSpread:0,snapAcc:0,inpAcc:0,
  _pDash:false,_pRel:false,_pMug:false,_pTaunt:false,_seq:0,_predLog:[],_lastInpSig:'',_lastMvSig:'',_lastAngSent:0,_angAcc:0,_idleAcc:0,_localFireCd:0,
  _snapBuf:new Map(),_renderOff:{x:0,y:0},_metaDirty:true,_snapMetaAcc:0,_entityMeta:new Map(),

  init(){
    this.ctx=this.canvas.getContext('2d',{alpha:false});
    this.setTouch(!!(window.matchMedia?.('(pointer: coarse)').matches));
    this.bindEvents();this.bindTouch();Console.init();
  },
  setTouch(on){this.touch.enabled=on;$('touchControls').classList.toggle('hidden',!on||!!this.game?.isSpectator);document.body.classList.toggle('touch-on',on);$('btnTouch').classList.toggle('btn-amber',on);},
  cycleSpec(dir){const g=this.game;if(!g?.isSpectator||!g.entities.length)return;const i=g.entities.findIndex(x=>x.id===g.specFollow);g.specFollow=g.entities[(i+dir+g.entities.length)%g.entities.length].id;this.renderSpecBar();},
  toggleScoreboard(force){const open=typeof force==='boolean'?force:$('scoreboard').classList.contains('hidden');if(open)this.renderScoreboard();$('scoreboard').classList.toggle('hidden',!open);},
  bindEvents(){
    window.addEventListener('resize',()=>{if(this.game)this.resize();});
    this.canvas.addEventListener('contextmenu',e=>e.preventDefault());
    window.addEventListener('keydown', e => {
      const k = (e.key || '').toLowerCase();
      if ('console'.includes(k)) {
        secretBuffer += k;
        if (secretBuffer.length > 7) secretBuffer = secretBuffer.slice(-7);
      }
      if(e.code==='Backquote'||e.key==='~'||e.key==='`'||e.key==='ё'||e.key==='Ё'){
        e.preventDefault();
        if (secretBuffer.endsWith('console') && isCreator()) {
          secretBuffer = '';
          DevConsole.toggle(true);
          return;
        }
        if(this.game&&!this.game.official&&this.game.isHost)Console.toggle();
        return;
      }
      if(!this.game||this.game.consoleOpen||!$('dropModal').classList.contains('hidden')||!$('settingsModal').classList.contains('hidden'))return;
      if(e.code==='Escape'&&this.sbPinned){this.sbPinned=false;this.toggleScoreboard(false);return;}
      this.keys[e.code]=true;
      if(e.code==='Tab'){e.preventDefault();this.toggleScoreboard(true);return;}
      if(e.code==='KeyP'){this.sbPinned=!this.sbPinned;this.toggleScoreboard(this.sbPinned);return;}
      if(this.game.isSpectator){if(e.code==='ArrowRight')this.cycleSpec(1);if(e.code==='ArrowLeft')this.cycleSpec(-1);return;}
      const me=this.game.me;if(!me?.alive)return;
      if(e.code==='KeyR')this.reqReload();
      if(e.code==='Space'||e.code==='ShiftLeft')this.reqDash();
      if(e.code==='Digit1')this.selectWeapon(me.weapons[0]);
      if(e.code==='Digit2')this.selectWeapon(me.weapons[1]);
      if(e.code==='Digit3')this.reqMug();
      if(e.code==='KeyG'){e.preventDefault();this.reqTaunt();}
    });
    window.addEventListener('keyup',e=>{this.keys[e.code]=false;if(e.code==='Tab'&&!this.sbPinned)this.toggleScoreboard(false);});
    this.canvas.addEventListener('mousemove',e=>{this.mouse.x=e.clientX;this.mouse.y=e.clientY;});
    this.canvas.addEventListener('mousedown',e=>{
      if(!this.game||this.game.consoleOpen||!$('dropModal').classList.contains('hidden')||!$('settingsModal').classList.contains('hidden'))return;
      AudioFX.ensure();
      if(this.game.isSpectator){const wx=(e.clientX-this.vw/2)/this.game.zoom+this.game.camX,wy=(e.clientY-this.vh/2)/this.game.zoom+this.game.camY;const hit=this.game.entities.find(x=>x.alive&&Math.hypot(x.x-wx,x.y-wy)<34);this.game.specFollow=hit?hit.id:null;this.renderSpecBar();return;}
      if(e.button===0)this.mouse.down=true;if(e.button===2)this.mouse.rdown=true;
    });
    window.addEventListener('mouseup',e=>{if(e.button===0)this.mouse.down=false;if(e.button===2)this.mouse.rdown=false;});
    this.canvas.addEventListener('wheel',()=>{const me=this.game?.me;if(!me||this.game.isSpectator)return;this.selectWeapon(me.weapon===me.weapons[0]?me.weapons[1]:me.weapons[0]);},{passive:true});
    $('hudPlayersCount').onclick=()=>{this.sbPinned=!this.sbPinned;this.toggleScoreboard(this.sbPinned);};
    $('sbCloseBtn').onclick=()=>{this.sbPinned=false;this.toggleScoreboard(false);};
    $('hudRoomCode').onclick=()=>{const c=this.game?.cfg?.roomCode;if(c){navigator.clipboard?.writeText(c).catch(()=>{});toast(`Код: ${c}`,'gold');}};
    $('btnTouch').onclick=()=>this.setTouch(!this.touch.enabled);
    $('btnMute').onclick=()=>{Settings.save({muted:!Settings.data.muted});UI.syncSettingsUI();};
    $('btnConsole').onclick=()=>Console.toggle();
    $('btnExit').onclick=()=>this.exit();$('resLobbyBtn').onclick=()=>this.exit();
    $('resAgainBtn').onclick=()=>{if(this.game?.isClient&&this.game.cfg.roomCode)this.joinRoom(this.game.cfg.roomCode,false);else if(this.lastCfg)this.startHost(this.lastCfg);};
    $('hudHotbar').onclick=e=>{
      const tb=e.target.closest('[data-taunt]');if(tb){this.reqTaunt();return;}
      const mb=e.target.closest('[data-mug]');if(mb){this.reqMug();return;}
      const b=e.target.closest('.wslot');if(b&&this.game?.me)this.selectWeapon(b.dataset.w);
    };
  },
  bindTouch(){
    const bj=(zid,kid,ch,en)=>{const z=$(zid),k=$(kid);let pid=null;const u=(cx,cy)=>{const r=z.getBoundingClientRect(),mr=r.width*.42;let dx=cx-(r.left+r.width/2),dy=cy-(r.top+r.height/2),d=Math.hypot(dx,dy);if(d>mr){dx=dx/d*mr;dy=dy/d*mr;d=mr;}k.style.transform=`translate(${dx}px,${dy}px)`;ch(dx/mr,dy/mr,d/mr);};z.addEventListener('pointerdown',e=>{e.preventDefault();AudioFX.ensure();pid=e.pointerId;z.setPointerCapture(pid);u(e.clientX,e.clientY);});z.addEventListener('pointermove',e=>{if(e.pointerId===pid){e.preventDefault();u(e.clientX,e.clientY);}});const ed=e=>{if(e.pointerId!==pid)return;pid=null;k.style.transform='translate(0,0)';en();};z.addEventListener('pointerup',ed);z.addEventListener('pointercancel',ed);};
    bj('joyMove','knobMove',(x,y)=>{this.touch.moveX=x;this.touch.moveY=y;},()=>{this.touch.moveX=0;this.touch.moveY=0;});
    bj('joyAim','knobAim',(x,y,m)=>{if(m>.18){this.touch.aimX=x;this.touch.aimY=y;this.touch.aimActive=m>.42;}},()=>{this.touch.aimActive=false;});
    const fb=$('tbFire');fb.addEventListener('pointerdown',e=>{e.preventDefault();AudioFX.ensure();this.touch.fireBtn=true;fb.classList.add('active');});['pointerup','pointercancel','pointerleave'].forEach(ev=>fb.addEventListener(ev,()=>{this.touch.fireBtn=false;fb.classList.remove('active');}));
    $('tbDash').addEventListener('pointerdown',e=>{e.preventDefault();this.reqDash();});
    $('tbReload').addEventListener('pointerdown',e=>{e.preventDefault();this.reqReload();});
    $('tbAds').addEventListener('pointerdown',e=>{e.preventDefault();this.touch.adsToggle=!this.touch.adsToggle;$('tbAds').classList.toggle('active',this.touch.adsToggle);});
    const mb=$('tbMug');
    if(mb)mb.addEventListener('pointerdown',e=>{e.preventDefault();AudioFX.ensure();this.reqMug();});
    const tnb=$('tbTaunt');
    if(tnb)tnb.addEventListener('pointerdown',e=>{e.preventDefault();AudioFX.ensure();this.reqTaunt();});
  },
  resize(){this.dpr=Math.min(devicePixelRatio||1,2);this.vw=innerWidth;this.vh=innerHeight;this.canvas.width=Math.floor(this.vw*this.dpr);this.canvas.height=Math.floor(this.vh*this.dpr);this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);},
  bakeTerrain(m){
    this.terrainCanvas=document.createElement('canvas');this.terrainCanvas.width=m.width;this.terrainCanvas.height=m.height;
    const tc=this.terrainCanvas.getContext('2d'),pal=m.theme==='custom'&&m.customColors?m.customColors:(MAP_THEMES[m.theme]||MAP_THEMES.freezer);
    tc.fillStyle=pal.g1;tc.fillRect(0,0,m.width,m.height);tc.fillStyle=pal.g2;
    for(let x=0;x<m.width;x+=100)for(let y=0;y<m.height;y+=100)if(((x/100+y/100)&1)===0)tc.fillRect(x,y,100,100);
    for(const z of m.zones||[])drawZone(tc,z,m.theme);
    tc.strokeStyle=pal.night?'rgba(167,139,250,.18)':'rgba(255,255,255,.22)';tc.lineWidth=5;
    tc.beginPath();tc.moveTo(m.width/2,24);tc.lineTo(m.width/2,m.height-24);tc.stroke();tc.beginPath();tc.arc(m.width/2,m.height/2,120,0,Math.PI*2);tc.stroke();
    for(const r of m.obstacles)drawObstacle(tc,r,m.theme);
    tc.strokeStyle='#090d14';tc.lineWidth=28;tc.strokeRect(0,0,m.width,m.height);tc.strokeStyle=pal.fence;tc.lineWidth=18;tc.strokeRect(0,0,m.width,m.height);
    this.decalCanvas=document.createElement('canvas');this.decalCanvas.width=m.width;this.decalCanvas.height=m.height;this.decalCtx=this.decalCanvas.getContext('2d');
  },
  stampSplatter(x,y,col,r=24){const d=this.decalCtx;if(!d)return;d.save();d.globalAlpha=.42;d.fillStyle=col;d.beginPath();d.arc(x,y,r,0,Math.PI*2);d.fill();d.restore();},

  setJuggernaut(ent){
    const g=this.game;if(!g||!ent)return;
    for(const o of g.entities){
      if(o.isJugg){o.isJugg=false;o.team='HUNT';PlayerSys.syncMaxHp(o);}
    }
    const hunters=Math.max(1,g.entities.filter(e=>e.id!==ent.id).length);
    ent.isJugg=true;ent.team='JUGG';ent.juggMaxHp=350+hunters*65;
    ent.maxHp=ent.juggMaxHp;ent.hp=ent.maxHp;ent.shield=0;ent.radius=31;
    ent.alive=true;ent.slowed=false;ent.cloakTimer=0;
    g.juggId=ent.id;
    const txt=`ДЖАГГЕРНАУТ: ${ent.nick}!`;
    this.showTitle(txt,2.2);
    g.evQueue.push({kind:'title',text:txt,dur:2.2});
    this._metaDirty=true;
  },

  async startHost(cfg){
    const rc=cfg.roomCode||makeCode(6),official=!!cfg.official;
    const def=MODE_DEFAULTS[cfg.mode]||MODE_DEFAULTS.koth;
    const full={...cfg,goal:cfg.goal||def.goal,roomCode:rc,official,isHost:true,isClient:false,isSpectator:false,hostNick:Store.user.nick};
    this.lastCfg={...full};this._setup(full);
    const eq=Store.getEquippedIds();
    const myTeam=full.mode==='royale'?'DM_HOST':full.mode==='juggernaut'?'HUNT':'A';
    const me=PlayerSys.createEntity({
      id:'host_'+Net.tabId,nick:Store.user.nick,code:Store.user.code,
      clanTag:Store.getClanTag(),wp:isWpActive(Store.user),
      isPlayer:true,isBot:false,team:myTeam,
      skinId:eq.skin,mugId:eq.mug,tauntId:eq.taunt,weapons:[eq.pistol,eq.shotgun],
      spawn:this.findSpawn(myTeam)
    });
    this.game.entities.push(me);this.game.me=me;this.game.camX=me.x;this.game.camY=me.y;
    const bc=cfg.bots??def.bots;
    for(let i=0;i<bc;i++){
      const bt=full.mode==='royale'?'DM':full.mode==='juggernaut'?'HUNT':(i%2===0?'B':'A');
      this.spawnBot(bt);
    }
    if(full.mode==='juggernaut'){
      const pick=this.game.entities[(Math.random()*this.game.entities.length)|0];
      this.setJuggernaut(pick);
    }
    const pkCount=full.mode==='royale'?8:4;
    for(let i=0;i<pkCount;i++)this.spawnPickup();
    this.renderHotbar();
    await Net.startHost({code:rc,name:full.name,host:Store.user.nick,mode:full.mode,map:full.map,bots:bc,goal:full.goal,official,players:1,spectators:0,sA:0,sB:0,max:12});
    Net.heartbeat();this.showTitle(official?`${MODE_META[full.mode].name.toUpperCase()} • ${getMap(full.map).name.toUpperCase()}`:`КОМНАТА ${rc}`,2.2);
    this._startLoop();
  },
  joinRoom(code,asSpec=false){
    toast(`${asSpec?'Подключение WMTV':'Подключение'} к ${code.toUpperCase()}...`,'ok');
    Net.connectToRoom(code,asSpec,srv=>{
      const md=MODE_META[srv.mode]?srv.mode:'koth';
      const cfg={name:srv.name||'Онлайн',mode:md,map:srv.map||'soktok',goal:srv.goal||(MODE_DEFAULTS[md].goal),roomCode:srv.code,official:!!srv.official,isHost:false,isClient:true,isSpectator:asSpec,hostNick:srv.host};
      this._setup(cfg);this.game.myNetId=asSpec?'spec':Net.tabId;
      this.showTitle(asSpec?'WMTV НАБЛЮДАТЕЛЬ':`ПОДКЛЮЧЕНО • ${srv.code}`,2.0);AudioFX.join();this._startLoop();Net.heartbeat();
    },er=>toast(er,'error'));
  },
  _setup(cfg){
    UI.stopPodium();$('lobbyScreen').classList.add('hidden');$('resultModal').classList.add('hidden');$('devConsole').classList.add('hidden');$('dropModal').classList.add('hidden');$('hudDropAlert').classList.add('hidden');$('scoreboard').classList.add('hidden');$('gameScreen').classList.remove('hidden');
    const md=getMap(cfg.map),w=md.width||2000,h=md.height||1400,def=MODE_DEFAULTS[cfg.mode]||MODE_DEFAULTS.koth;
    this.resize();this.bakeTerrain(md);this.hudCache=Object.create(null);this.hudTimer=0;this.sbPinned=false;this.keys=Object.create(null);this.mouse.down=false;this.mouse.rdown=false;this.accum=0;
    this.inpAcc=0;this._pDash=false;this._pRel=false;this._pMug=false;this._pTaunt=false;this._seq=0;this._predLog=[];this._lastInpSig='';this._idleAcc=0;this._localFireCd=0;
    this._snapBuf.clear();this._entityMeta.clear();this._renderOff.x=0;this._renderOff.y=0;
    this._metaDirty=true;this._snapMetaAcc=0;this._lastMvSig='';this._lastAngSent=0;this._angAcc=0;
    const snow=md.theme==='freezer'?Array.from({length:48},()=>({x:rand(0,w),y:rand(0,h),s:rand(1.5,3.5),v:rand(30,75)})):[];
    this.game={
      cfg,mapData:md,worldW:w,worldH:h,mode:cfg.mode,official:!!cfg.official,
      isHost:!!cfg.isHost,isClient:!!cfg.isClient,isSpectator:!!cfg.isSpectator,specFollow:null,
      obstacles:md.obstacles||[],zones:md.zones||[],lamps:md.lamps||[],snow,
      entities:[],bullets:[],puddles:[],particles:[],bombs:[],pickups:[],texts:[],
      scoreA:0,scoreB:0,goal:cfg.goal||def.goal,timeLeft:def.time,ended:false,cheats:false,speedMult:1,
      shake:0,zoom:1,camX:w/2,camY:h/2,consoleOpen:false,pickupTimer:cfg.mode==='royale'?5:7,titleTimer:0,dropSaveAcc:0,
      remoteInputs:new Map(),clientSeq:new Map(),evQueue:[],snapAge:0,
      cp:{x:w/2,y:h/2,r:155,owner:null,capTeam:null,capProg:0},
      storm:{x:w/2,y:h/2,r:Math.hypot(w,h)/2,minR:110,spd:11.5,tick:0},
      juggId:null,
      flags:{
        A:{team:'A',homeX:170,homeY:h/2,x:170,y:h/2,carrier:null,dropT:0},
        B:{team:'B',homeX:w-170,homeY:h/2,x:w-170,y:h/2,carrier:null,dropT:0}
      }
    };
    $('hudSrv').textContent=`${MODE_META[cfg.mode]?.name||cfg.name} • ${md.name}`;
    $('hudGoalTxt').textContent=cfg.mode==='royale'?'Выжить':cfg.mode==='koth'?`До ${this.game.goal}с`:`До ${this.game.goal}`;
    $('hudHost').classList.toggle('hidden',!this.game.isHost);$('hudClient').classList.toggle('hidden',!this.game.isClient||this.game.isSpectator);$('hudSpec').classList.toggle('hidden',!this.game.isSpectator);
    $('hudRoomCode').textContent=`КОД: ${cfg.roomCode||''}`;$('hudRoomCode').classList.toggle('hidden',!cfg.roomCode);
    $('btnConsole').classList.toggle('hidden',this.game.official||!this.game.isHost);
    $('btnTouch').classList.toggle('hidden',this.game.isSpectator);
    $('touchControls').classList.toggle('hidden',!this.touch.enabled||this.game.isSpectator);
    $('hudVitalsBox').classList.toggle('hidden',this.game.isSpectator);$('hudWeaponsBox').classList.toggle('hidden',this.game.isSpectator);
    $('specDock').classList.toggle('hidden',!this.game.isSpectator);
    $('hudFps').classList.toggle('hidden',!Settings.data.showFps);
    $('hudCheat').classList.add('hidden');$('killFeed').innerHTML='';
  },
  _startLoop(){if(this.raf)cancelAnimationFrame(this.raf);this.lastTs=performance.now();this.raf=requestAnimationFrame(t=>this.loop(t));},
  onHostClientJoin(pid,pl,sendW){
    const g=this.game;if(!g?.isHost)return;
    if(g.entities.some(e=>e.id===pid)){sendW({type:'welcome'});return;}
    const bi=g.entities.findIndex(e=>e.isBot);if(bi>=0&&g.entities.length>=6)swapPop(g.entities,bi);
    const cA=g.entities.filter(e=>!e.isBot&&e.team==='A').length,cB=g.entities.filter(e=>!e.isBot&&e.team==='B').length;
    const team=g.mode==='royale'?'DM_'+pid.slice(-4):g.mode==='juggernaut'?'HUNT':(cB<=cA?'B':'A');
    const ent=PlayerSys.createEntity({
      id:pid,nick:String(pl.nick||'Игрок').slice(0,18),code:pl.code||'',
      clanTag:pl.clanTag||'',wp:!!pl.wp,isPlayer:false,isBot:false,isRemote:true,
      team,skinId:pl.skin||'rind',mugId:pl.mug||'milk',tauntId:pl.taunt||null,
      weapons:Array.isArray(pl.weapons)&&pl.weapons.length===2?pl.weapons:['pistol','shotgun'],
      spawn:this.findSpawn(team)
    });
    g.entities.push(ent);this._metaDirty=true;
    g.remoteInputs.set(pid,{ix:0,iy:0,ang:0,fire:false,ads:false,dash:false,reload:false,mug:false,taunt:false,weapon:ent.weapon});
    if(g.mode==='juggernaut'&&!g.juggId)this.setJuggernaut(ent);
    sendW({type:'welcome'});AudioFX.join();toast(`${ent.nick} подключился!`,'ok');Net.broadcastEvent({kind:'join',nick:ent.nick});Net.heartbeat();
  },
  onHostClientInput(pid,inp){
    const g=this.game;if(!g?.isHost||!inp)return;
    const p=g.remoteInputs.get(pid)||{};
    g.remoteInputs.set(pid,{...inp,dash:p.dash||inp.dash,reload:p.reload||inp.reload,mug:p.mug||inp.mug,taunt:p.taunt||inp.taunt});
    if(typeof inp.seq==='number')g.clientSeq.set(pid,Math.max(g.clientSeq.get(pid)||0,inp.seq));
  },
  onHostClientLeave(pid){
    const g=this.game;if(!g?.isHost)return;
    const i=g.entities.findIndex(e=>e.id===pid);
    if(i>=0){
      const ent=g.entities[i],n=ent.nick,wasJugg=ent.isJugg;
      if(g.mode==='ctf'){
        for(const fk of['A','B']){
          const fl=g.flags[fk];
          if(fl.carrier===pid){fl.carrier=null;fl.x=ent.x;fl.y=ent.y;fl.dropT=15;}
        }
      }
      swapPop(g.entities,i);this._metaDirty=true;g.remoteInputs.delete(pid);g.clientSeq.delete(pid);
      if(g.mode==='juggernaut'&&wasJugg&&g.entities.length)this.setJuggernaut(g.entities[(Math.random()*g.entities.length)|0]);
      toast(`${n} вышел`,'error');Net.broadcastEvent({kind:'leave',nick:n});Net.heartbeat();
    }
  },
  onClientMessage(m){if(m.kind==='welcome'&&this.game?.isClient&&!this.game.isSpectator)this.game.myNetId=Net.tabId;},
  onClientEvent(ev){
    if(!ev||!this.game)return;
    if(ev.kind==='join'){AudioFX.join();toast(`${ev.nick} подключился!`,'ok');}
    else if(ev.kind==='leave')toast(`${ev.nick} вышел`,'error');
    else if(ev.kind==='kill')this.addKillFeed(ev.a,ev.v,ev.w,ev.c);
    else if(ev.kind==='shot'){if(!this.game.isSpectator&&this.game.me&&ev.attId!==this.game.myNetId&&Math.hypot(ev.x-this.game.me.x,ev.y-this.game.me.y)<600)AudioFX.shoot(ev.w);}
    else if(ev.kind==='taunt'){if(!this.game.isSpectator&&this.game.me&&Math.hypot(ev.x-this.game.me.x,ev.y-this.game.me.y)<620)AudioFX.taunt(ev.tauntId);}
    else if(ev.kind==='mug'){
      const mug=getMug(ev.mugId);
      this.spawnParticles(ev.x,ev.y,mug.color||'#fff',10,160);
      if(ev.id===this.game.myNetId){
        AudioFX.pickup();
        const txt=ev.mugId==='milk'?'+100 ВРЕМ. HP • -10% УРОН':ev.mugId==='lemonade'?'ЛИМОНАД +15% СКОР.':(ev.buff==='spd'?'БАФФ: +22% СКОР.':ev.buff==='dmg'?'БАФФ: +20% УРОН':'БАФФ: +40 ЩИТ');
        this.addText(ev.x,ev.y-28,txt,mug.color||'#fff');
      }
    }
    else if(ev.kind==='hit'){
      if(ev.attId===this.game.myNetId){this.hitMarker=.15;AudioFX.hit();this.addText(ev.x,ev.y-22,ev.tag||`-${ev.dmg}`,ev.col||'#f87171');}
      else if(ev.vicId===this.game.myNetId)AudioFX.hit();
    }
    else if(ev.kind==='splat'){this.stampSplatter(ev.x,ev.y,ev.col,28);this.spawnParticles(ev.x,ev.y,ev.col,12,230);AudioFX.splat();}
    else if(ev.kind==='boom'){this.stampSplatter(ev.x,ev.y,'#ef4444',58);this.spawnParticles(ev.x,ev.y,'#f5a623',18,300);AudioFX.boom();this.game.shake=Math.max(this.game.shake,14);}
    else if(ev.kind==='title')this.showTitle(ev.text,ev.dur||2.4);
    else if(ev.kind==='dev_gift_target' && ev.to === Store.user?.nick?.toLowerCase()){
      Store.addItem(ev.itemKind, ev.itemId);
      UI.refreshHud();
      if(UI.currentTab==='inv')UI.renderBackpack();
      AudioFX.drop();
      toast(`🎁 Создатель (${ev.from}) выдал вам: ${ev.itemId}!`, 'gold');
    }
    else if(ev.kind==='horror_state'){horrorMode=!!ev.active;AudioFX.boom();}
    else if(ev.kind==='finish'&&!this.game.isSpectator)this.finish(ev.winId===this.game.myNetId||(!!ev.winTeam&&ev.winTeam===this.game.me?.team),ev.reason);
  },
  onClientSnapshot(s){
    const g=this.game;if(!g||!g.isClient||!s)return;
    g.scoreA=s.sA;g.scoreB=s.sB;g.timeLeft=s.tm;g.cheats=!!s.ch;g.snapAge=0;

    if(Array.isArray(s.meta)){
      for(const mt of s.meta)this._entityMeta.set(mt.id,mt);
    }

    if(Array.isArray(s.ev)){
      let shotSnds=0;
      for(const ev of s.ev){
        if(ev.kind==='shot'){if(++shotSnds>2)continue;}
        this.onClientEvent(ev);
      }
    }

    const ack=s.ack?.[g.myNetId]||0;
    const now=performance.now();
    const seen=new Set();

    for(const se of s.es){
      seen.add(se.id);
      const mt=this._entityMeta.get(se.id)||{};
      let e=g.entities.find(x=>x.id===se.id);
      const isMe=!g.isSpectator&&se.id===g.myNetId;

      if(!e){
        const am={};for(const w of Object.values(WEAPONS))am[w.id]=w.mag;
        if(se.ac!==undefined)am[se.w]=se.ac;
        e={
          id:se.id,nick:mt.n||'Игрок',code:mt.cd||'',clanTag:mt.ct||'',wp:!!mt.wp,
          team:mt.t||'B',skinId:mt.sk||'rind',mugId:mt.mg||'milk',
          tauntId:mt.tn||null,tauntActive:se.ta||null,tauntTime:se.tt||0,tauntTimer:0,
          mugCd:se.mc||0,mugCdMax:se.mm||20,milkHp:se.mhp||0,milkTick:0,
          lemBuff:se.lb||0,lemDebuff:se.ld||0,
          carBuff:se.cb||null,carBuffT:se.cbt||0,carDebuff:se.cdb||null,carDebuffT:se.cdbt||0,
          isPlayer:isMe,isBot:!!mt.b,isRemote:!isMe&&!mt.b,isJugg:!!se.jg,
          x:se.x,y:se.y,vx:0,vy:0,tx:se.x,ty:se.y,tvx:se.vx||0,tvy:se.vy||0,
          angle:se.a,radius:se.jg?31:22,hp:se.hp,maxHp:mt.mh||100,shield:se.sh,maxShield:100,
          alive:!!se.al,weapons:mt.ws||['pistol','shotgun'],weapon:se.w,ammo:am,
          reloadTimer:se.rl||0,dashCd:se.dc||0,dashCdMax:mt.dm||2.2,dashTimer:0,
          dashDirX:0,dashDirY:0,dashSpd:700,cloakTimer:se.cl||0,cloakCd:se.cc2||0,
          charging:!!se.cg,chargeCount:se.cc||0,burstLeft:se.bl||0,bowCharge:se.bc||0,
          spinTime:se.sp||0,ads:!!se.ad,speedBuff:se.sb||0,killBoost:se.kb||0,
          slowed:!!se.sl,onIce:!!se.ic,kills:se.k||0,deaths:se.d||0,hitFlash:se.hf||0
        };
        g.entities.push(e);
        if(isMe){g.me=e;g.camX=e.x;g.camY=e.y;this.renderHotbar();}
      }else{
        if(mt.n)e.nick=mt.n;
        if(mt.cd!==undefined)e.code=mt.cd;
        if(mt.ct!==undefined)e.clanTag=mt.ct;
        if(mt.wp!==undefined)e.wp=!!mt.wp;
        if(mt.t)e.team=mt.t;
        if(mt.sk)e.skinId=mt.sk;
        if(mt.mg&&e.mugId!==mt.mg){e.mugId=mt.mg;if(isMe)this.renderHotbar();}
        if(mt.tn!==undefined&&e.tauntId!==(mt.tn||null)){e.tauntId=mt.tn||null;if(isMe)this.renderHotbar();}
        if(mt.b!==undefined)e.isBot=!!mt.b;
        if(mt.ws)e.weapons=mt.ws;
        if(mt.mh)e.maxHp=mt.mh;
        if(mt.dm)e.dashCdMax=mt.dm;

        const wasAlive=e.alive;
        e.isJugg=!!se.jg;e.radius=e.isJugg?31:22;
        e.hp=se.hp;e.shield=se.sh;e.alive=!!se.al;
        e.tauntActive=se.ta||null;
        if(se.ta&&se.tt!==undefined)e.tauntTime=se.tt;
        else if(!se.ta)e.tauntTime=0;
        e.mugCd=se.mc||0;if(se.mm)e.mugCdMax=se.mm;
        e.milkHp=se.mhp||0;e.lemBuff=se.lb||0;e.lemDebuff=se.ld||0;
        e.carBuff=se.cb||null;e.carBuffT=se.cbt||0;e.carDebuff=se.cdb||null;e.carDebuffT=se.cdbt||0;
        if(!isMe||!e.weapon)e.weapon=se.w;
        if(se.ac!==undefined)e.ammo[se.w]=se.ac;
        e.reloadTimer=se.rl||0;e.dashCd=se.dc||0;
        e.cloakTimer=se.cl||0;e.cloakCd=se.cc2||0;e.charging=!!se.cg;e.chargeCount=se.cc||0;
        e.burstLeft=se.bl||0;e.bowCharge=se.bc||0;e.spinTime=se.sp||0;e.speedBuff=se.sb||0;
        e.killBoost=se.kb||0;e.slowed=!!se.sl;e.onIce=!!se.ic;e.kills=se.k||0;e.deaths=se.d||0;e.hitFlash=se.hf||0;

        if(!isMe){
          const buf=this._snapBuf.get(se.id)||[];
          if(!buf.length||now>buf[buf.length-1].t){
            buf.push({t:now,x:se.x,y:se.y,vx:se.vx||0,vy:se.vy||0,a:se.a});
            if(buf.length>12)buf.shift();
            this._snapBuf.set(se.id,buf);
          }
          e.ads=!!se.ad;
        }else{
          if(!wasAlive&&e.alive){
            e.x=se.x;e.y=se.y;e.vx=0;e.vy=0;this._predLog=[];
          }else if(ack>0){
            let rec=null;
            for(const p of this._predLog)if(p.seq<=ack)rec=p;
            this._predLog=this._predLog.filter(p=>p.seq>ack);
            if(rec){
              const dx=se.x-rec.x,dy=se.y-rec.y,dist=Math.hypot(dx,dy);
              if(dist>160){
                e.x=se.x;e.y=se.y;e.vx=0;e.vy=0;this._predLog=[];
              }else if(dist>12){
                const cx=dx*.25,cy=dy*.25;
                e.x+=cx;e.y+=cy;
                for(const p of this._predLog){p.x+=cx;p.y+=cy;}
              }
            }
          }
        }
      }
    }

    if(s.ms){
      if(s.ms.t==='koth'){g.cp.owner=s.ms.o;g.cp.capTeam=s.ms.c;g.cp.capProg=s.ms.p;}
      else if(s.ms.t==='royale'){g.storm.r=s.ms.r;g.storm.x=s.ms.x;g.storm.y=s.ms.y;}
      else if(s.ms.t==='jugg'){g.juggId=s.ms.id;}
      else if(s.ms.t==='ctf'){
        g.flags.A.x=s.ms.a[0];g.flags.A.y=s.ms.a[1];g.flags.A.carrier=s.ms.a[2]||null;
        g.flags.B.x=s.ms.b[0];g.flags.B.y=s.ms.b[1];g.flags.B.carrier=s.ms.b[2]||null;
      }
    }

    for(const id of [...this._snapBuf.keys()])if(!seen.has(id))this._snapBuf.delete(id);
    for(const id of [...this._entityMeta.keys()])if(!seen.has(id))this._entityMeta.delete(id);
    g.entities=g.entities.filter(e=>seen.has(e.id));
    g.bullets=(s.bs||[]).map(b=>({x:b[0],y:b[1],vx:b[2],vy:b[3],r:b[4],color:b[5],boomerang:!!b[6],returning:!!b[7]}));
    g.puddles=(s.pd||[]).map(p=>({x:p[0],y:p[1],r:p[2],life:p[3]}));
    g.pickups=(s.ps||[]).map(p=>({type:p[0],x:p[1],y:p[2],bob:p[3]}));
    g.bombs=(s.bm||[]).map(m=>({x:m[0],y:m[1],timer:m[2],max:m[3],r:m[4]}));
    if(g.isSpectator)this.renderSpecBar();
  },
  renderSpecBar(){
    const g=this.game;if(!g?.isSpectator)return;const f=g.entities.find(x=>x.id===g.specFollow);
    const info=f?`<span class="tag" style="background:#1e293b;color:#fff;">${Math.ceil(f.hp)} HP • ${f.kills}/${f.deaths}</span>`:'';
    $('specBar').innerHTML=`<button class="btn btn-xs ${!g.specFollow?'btn-amber':'btn-slate'}" data-sf="">Свободная</button>`+g.entities.map(e=>`<button class="btn btn-xs ${g.specFollow===e.id?'btn-amber':'btn-slate'}" data-sf="${esc(e.id)}">${esc(e.nick)}</button>`).join('')+info;
    $('specBar').onclick=e=>{const b=e.target.closest('[data-sf]');if(b){g.specFollow=b.dataset.sf||null;this.renderSpecBar();}};
  },
  applyLoadoutToMe(){
    const me=this.game?.me,eq=Store.getEquippedIds();if(!me)return;
    me.skinId=eq.skin;me.mugId=eq.mug||'milk';me.tauntId=eq.taunt||null;
    const s=me.weapon===me.weapons[1]?1:0;me.weapons=[eq.pistol,eq.shotgun];me.weapon=me.weapons[s];
    PlayerSys.syncMaxHp(me);this._metaDirty=true;this.renderHotbar();
  },
  async exit(){if(this.raf){cancelAnimationFrame(this.raf);this.raf=null;}if(this.game?.isClient)await Net.leaveAsClient();else await Net.stopHost();Store.persist();this.game=null;this.keys=Object.create(null);this.mouse.down=false;this.mouse.rdown=false;$('resultModal').classList.add('hidden');$('devConsole').classList.add('hidden');$('scoreboard').classList.add('hidden');UI.enterLobby();},

  circleHitsRect(cx,cy,cr,r){const dx=cx-clamp(cx,r.x,r.x+r.w),dy=cy-clamp(cy,r.y,r.y+r.h);return dx*dx+dy*dy<cr*cr;},
  hitsAny(cx,cy,cr){for(const r of this.game.obstacles)if(r.kind!=='bush'&&this.circleHitsRect(cx,cy,cr,r))return r;return null;},
  inZone(x,y,kind){for(const z of this.game.zones)if(z.kind===kind&&x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h)return true;return false;},
  resolveEntity(e){const g=this.game;for(const r of g.obstacles){if(r.kind==='bush')continue;const nx=clamp(e.x,r.x,r.x+r.w),ny=clamp(e.y,r.y,r.y+r.h),dx=e.x-nx,dy=e.y-ny,d2=dx*dx+dy*dy;if(d2<e.radius*e.radius){const d=Math.sqrt(d2);if(d>.001){const p=e.radius-d;e.x+=(dx/d)*p;e.y+=(dy/d)*p;}else e.x-=e.radius;}}e.x=clamp(e.x,e.radius+16,g.worldW-e.radius-16);e.y=clamp(e.y,e.radius+16,g.worldH-e.radius-16);},
  findSpawn(team){
    const g=this.game;
    for(let i=0;i<40;i++){
      const zw=Math.min(440,g.worldW*.22);
      const x=team==='A'?rand(90,zw):team==='B'?rand(g.worldW-zw,g.worldW-90):team==='JUGG'?rand(g.worldW/2-180,g.worldW/2+180):rand(120,g.worldW-120);
      const y=rand(110,g.worldH-110);
      if(!this.hitsAny(x,y,32))return{x,y};
    }
    return{x:g.worldW/2,y:g.worldH/2};
  },
  spawnBot(f){
    const g=this.game;if(!g||g.isClient)return null;
    const cA=g.entities.filter(e=>e.team==='A').length,cB=g.entities.filter(e=>e.team==='B').length;
    const team=g.mode==='royale'?'DM_'+Math.random().toString(36).slice(2,5):g.mode==='juggernaut'?'HUNT':(f==='A'||f==='B'?f:(cB<=cA?'B':'A'));
    const base=BOT_NAMES[(Math.random()*BOT_NAMES.length)|0],nick=g.entities.some(e=>e.nick===base)?`${base}${Math.floor(rand(10,99))}`:base;
    const ws=BOT_WEAPONS[(Math.random()*BOT_WEAPONS.length)|0];
    const b=PlayerSys.createEntity({nick,isBot:true,team,weapons:ws,spawn:this.findSpawn(team)});
    b.weapon=Math.random()>.55?ws[1]:ws[0];PlayerSys.syncMaxHp(b);b.hp=b.maxHp;g.entities.push(b);return b;
  },
  spawnPickup(type){const g=this.game;if(!g||g.isClient||g.pickups.length>=(g.mode==='royale'?10:6))return;const ch=type||['medkit','shield','speed'][(Math.random()*3)|0];for(let i=0;i<28;i++){const x=rand(140,g.worldW-140),y=rand(140,g.worldH-140);if(!this.hitsAny(x,y,24)){g.pickups.push({type:ch,x,y,life:30,bob:Math.random()*6.28});return;}}},
  dropBomb(x,y){const g=this.game;if(!g||g.isClient)return;g.bombs.push({x:clamp(x,80,g.worldW-80),y:clamp(y,80,g.worldH-80),timer:1.3,max:1.3,r:165});},
  showTitle(t,d=2.4){if(!this.game)return;$('titleText').textContent=t;$('titleOverlay').classList.remove('hidden');this.game.titleTimer=d;},
  selectWeapon(id){const me=this.game?.me;if(!me||!me.weapons.includes(id)||me.weapon===id)return;me.weapon=id;me.reloadTimer=0;me.charging=false;me.chargeCount=0;me.burstLeft=0;me.bowCharge=0;me.spinTime=0;PlayerSys.syncMaxHp(me);this.renderHotbar();AudioFX.click();},
  reqReload(){if(!this.game?.me?.alive)return;if(this.game.isClient)this._pRel=true;else PlayerSys.startReload(this.game.me);},
  reqDash(){
    const me=this.game?.me;if(!me?.alive)return;
    if(me.tauntActive){
      if(this.game.isClient){this._pTaunt=true;this._idleAcc=9;}
      else this.toggleTaunt(me);
      return;
    }
    if(me.slowed){this.addText(me.x,me.y-26,'ЖВАЧКА!','#f43f5e');return;}
    const m=this._mv();
    if(this.game.isClient){this._pDash=true;PlayerSys.tryDash(me,m.x,m.y);this._idleAcc=9;}
    else PlayerSys.tryDash(me,m.x,m.y);
  },
  reqMug(){
    const me=this.game?.me;if(!me?.alive)return;
    if(me.mugCd>0){this.addText(me.x,me.y-26,`КД ${me.mugCd.toFixed(1)}с`,'#94a3b8');return;}
    if(this.game.isClient){this._pMug=true;this._idleAcc=9;}
    else this.useMug(me);
  },
  useMug(ent){
    const g=this.game;if(!g||g.isClient||!ent?.alive||ent.mugCd>0)return false;
    const mug=getMug(ent.mugId);
    if(mug.id==='milk'){
      ent.milkHp=100;
      ent.milkTick=0.3;
      ent.mugCdMax=mug.cd||20;
      ent.mugCd=ent.mugCdMax;
      if(ent.isPlayer){AudioFX.pickup();this.addText(ent.x,ent.y-28,'+100 ВРЕМ. HP • -10% УРОН','#f8fafc');}
    }else if(mug.id==='lemonade'){
      ent.lemBuff=6;
      ent.lemDebuff=0;
      ent.mugCdMax=mug.cd||15;
      ent.mugCd=ent.mugCdMax;
      if(ent.isPlayer){AudioFX.pickup();this.addText(ent.x,ent.y-28,'ЛИМОНАД +15% СКОР.','#fde047');}
    }else if(mug.id==='caramel_melon'){
      const buffs=['spd','dmg','shield'];
      const b=buffs[(Math.random()*buffs.length)|0];
      ent.carBuff=b;ent.carBuffT=5;ent.carDebuff=null;ent.carDebuffT=0;ent.carPendingDeb=true;
      if(b==='shield')ent.shield=Math.min(ent.maxShield,ent.shield+40);
      ent.mugCdMax=Math.round(rand(mug.cdMin||10,mug.cdMax||20));
      ent.mugCd=ent.mugCdMax;
      const bLbl=b==='spd'?'+22% СКОР.':b==='dmg'?'+20% УРОН':'+40 ЩИТ';
      if(ent.isPlayer){AudioFX.pickup();this.addText(ent.x,ent.y-28,`БАФФ: ${bLbl}`,'#fb923c');}
    }
    this.spawnParticles(ent.x,ent.y,mug.color||'#fff',10,160);
    if((Net.hostClients.size||Net.hostSpecs.size)&&g.evQueue.length<12){
      g.evQueue.push({kind:'mug',id:ent.id,mugId:mug.id,x:Math.round(ent.x),y:Math.round(ent.y),buff:ent.carBuff||''});
    }
    return true;
  },
  reqTaunt(){
    const me=this.game?.me;if(!me?.alive)return;
    if(!me.tauntId&&!me.tauntActive){this.addText(me.x,me.y-26,'НЕТ НАСМЕШКИ [G]','#94a3b8');return;}
    if(this.game.isClient){this._pTaunt=true;this._idleAcc=9;}
    else this.toggleTaunt(me);
  },
  toggleTaunt(ent){
    const g=this.game;if(!g||g.isClient||!ent?.alive)return false;
    if(ent.tauntActive){
      ent.tauntActive=null;ent.tauntTimer=0;ent.tauntTime=0;
      return true;
    }
    const tm=getTaunt(ent.tauntId);if(!tm)return false;
    ent.tauntActive=tm.id;ent.tauntTime=0;ent.tauntTimer=tm.loop?0:(tm.dur||2.5);
    ent.charging=false;ent.chargeCount=0;ent.burstLeft=0;
    ent.bowCharge=0;ent.spinTime=0;ent.cloakTimer=0;ent.ads=false;
    if(ent.isPlayer)AudioFX.taunt(tm.id);
    if((Net.hostClients.size||Net.hostSpecs.size)&&g.evQueue.length<12){
      g.evQueue.push({kind:'taunt',id:ent.id,tauntId:tm.id,x:Math.round(ent.x),y:Math.round(ent.y)});
    }
    return true;
  },
  _mv(){return{x:this.touch.enabled&&(Math.abs(this.touch.moveX)>.08||Math.abs(this.touch.moveY)>.08)?this.touch.moveX:(this.keys.KeyD||this.keys.ArrowRight?1:0)-(this.keys.KeyA||this.keys.ArrowLeft?1:0),y:this.touch.enabled&&(Math.abs(this.touch.moveX)>.08||Math.abs(this.touch.moveY)>.08)?this.touch.moveY:(this.keys.KeyS||this.keys.ArrowDown?1:0)-(this.keys.KeyW||this.keys.ArrowUp?1:0)};},
  sameTeam(a,b){if(this.game.mode==='royale')return false;return a.team===b.team;},
  spawnParticles(x,y,col,n,spd){const ps=this.game.particles;for(let i=0;i<n;i++){if(ps.length>=MAX_PARTICLES)swapPop(ps,(Math.random()*ps.length)|0);const a=Math.random()*6.283,s=rand(spd*.25,spd);ps.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:rand(3.5,8),color:(i&3)===0?'#090d14':col,life:rand(.2,.5),max:.5});}},
  addText(x,y,text,color){const ts=this.game.texts;if(ts.length>32)swapPop(ts,0);ts.push({x,y,text,color,life:.75,max:.75});},
  addKillFeed(a,v,w,c){const f=$('killFeed'),d=document.createElement('div');d.className='kf-row';d.style.borderRightColor=c;d.innerHTML=a?`<span>${esc(a)}</span><span class="kf-w">[${esc(w)}]</span><span>${esc(v)}</span>`:`<span>${esc(v)}</span><span class="kf-w">${esc(w||'ВЗРЫВ')}</span>`;f.prepend(d);while(f.children.length>5)f.lastChild.remove();setTimeout(()=>d.remove(),4500);},

  damage(victim,rawDmg,attacker,isBlast=false,wName='',shotAngle=null){
    const g=this.game;if(!victim.alive||g.ended||g.isClient)return;
    if(attacker&&victim.id!==attacker.id&&this.sameTeam(attacker,victim)&&!isBlast)return;
    const mod=PlayerSys.computeHitDamage(victim,rawDmg,attacker,shotAngle);
    let dmg=mod.dmg;if(victim.isPlayer&&g.cheats&&!isBlast)dmg*=.2;
    let rem=dmg;
    if(victim.milkHp>0){const ab=Math.min(victim.milkHp,rem);victim.milkHp-=ab;rem-=ab;}
    if(rem>0&&victim.shield>0){const ab=Math.min(victim.shield,rem);victim.shield-=ab;rem-=ab;}
    victim.hp-=rem;victim.hitFlash=.11;
    const sk=getSkin(victim.skinId);this.spawnParticles(victim.x,victim.y,sk.flesh,3,150);
    const col=mod.color||(dmg>=36?'#f5a623':'#f87171'),txt=mod.tag?`-${Math.round(dmg)} ${mod.tag}`:`-${Math.round(dmg)}`;
    if(attacker?.isPlayer){this.hitMarker=.15;AudioFX.hit();this.addText(victim.x+rand(-8,8),victim.y-24,txt,col);}
    else if(victim.isPlayer)AudioFX.hit();
    if(attacker&&!attacker.isBot&&g.evQueue.length<12)g.evQueue.push({kind:'hit',attId:attacker.id,vicId:victim.id,x:Math.round(victim.x),y:Math.round(victim.y),dmg:Math.round(dmg),tag:mod.tag?txt:'',col});
    if(victim.hp<=0){
      victim.hp=0;victim.alive=false;victim.deaths++;victim.cloakTimer=0;
      victim.tauntActive=null;victim.tauntTimer=0;victim.tauntTime=0;
      victim.milkHp=0;victim.milkTick=0;victim.lemBuff=0;victim.lemDebuff=0;
      victim.carBuff=null;victim.carBuffT=0;victim.carDebuff=null;victim.carDebuffT=0;victim.carPendingDeb=false;
      victim.respawnTimer=g.mode==='royale'?999999:2.4;
      this.stampSplatter(victim.x,victim.y,sk.flesh,28);this.spawnParticles(victim.x,victim.y,sk.flesh,18,280);
      if(g.evQueue.length<16)g.evQueue.push({kind:'splat',x:Math.round(victim.x),y:Math.round(victim.y),col:sk.flesh});

      if(g.mode==='ctf'){
        for(const fk of['A','B']){
          const fl=g.flags[fk];
          if(fl.carrier===victim.id){fl.carrier=null;fl.x=victim.x;fl.y=victim.y;fl.dropT=15;}
        }
      }

      if(attacker&&attacker.id!==victim.id){
        attacker.kills++;
        if(g.mode==='juggernaut'){
          if(victim.isJugg){
            attacker.kills+=1; // итого +2 очка за свержение Джаггернаута
            this.setJuggernaut(attacker);
          }else if(attacker.isJugg){
            g.scoreA=attacker.kills;
          }
        }
        const aw=WEAPONS[attacker.weapon];if(aw?.killSpeedBoost)attacker.killBoost=3;
        const wn=wName||aw?.name||'',kc=attacker.isJugg?'#facc15':(attacker.team==='A'?'#22c55e':'#ef4444');
        this.addKillFeed(attacker.nick,victim.nick,wn,kc);if(g.evQueue.length<16)g.evQueue.push({kind:'kill',a:attacker.nick,v:victim.nick,w:wn,c:kc});
      }else{
        this.addKillFeed(null,victim.nick,wName||'','#f5a623');if(g.evQueue.length<16)g.evQueue.push({kind:'kill',a:null,v:victim.nick,w:wName||'',c:'#f5a623'});
      }

      if(g.mode==='juggernaut'&&victim.isJugg&&(!attacker||attacker.id===victim.id)){
        const pool=g.entities.filter(e=>e.id!==victim.id);
        if(pool.length)this.setJuggernaut(pool[(Math.random()*pool.length)|0]);
      }

      if(victim.isPlayer||attacker?.isPlayer){AudioFX.splat();g.shake=Math.max(g.shake,7);}
      this.checkWin();
    }
  },
  explode(x,y,r,maxDmg,owner,isBomb){
    this.stampSplatter(x,y,'#ef4444',58);this.spawnParticles(x,y,'#ef4444',28,360);AudioFX.boom();this.game.shake=Math.max(this.game.shake,18);
    if(this.game.evQueue.length<16)this.game.evQueue.push({kind:'boom',x:Math.round(x),y:Math.round(y)});
    for(const e of this.game.entities){if(!e.alive)continue;const d=Math.hypot(e.x-x,e.y-y);if(d<=r+22)this.damage(e,maxDmg*clamp(1-d/(r+35),.25,1),owner,isBomb,'Бомба');}
  },
  fireWeapon(ent,forcedAds=null,dmgMult=1){
    const w=WEAPONS[ent.weapon];if(!w||!ent.alive||ent.fireCd>0||ent.reloadTimer>0||ent.cloakTimer>0||ent.tauntActive)return false;
    const inf=ent.isPlayer&&this.game.cheats;
    if(!inf&&ent.ammo[w.id]<=0){PlayerSys.startReload(ent);return false;}
    if(!inf)ent.ammo[w.id]--;
    let rate=inf?w.rate*.68:w.rate;
    if(w.spitGum&&this.game.entities.some(o=>o.alive&&o.id!==ent.id&&!this.sameTeam(ent,o)&&o.slowed))rate*=.95;
    ent.fireCd=rate;
    const isAds=forcedAds!==null?forcedAds:(w.hasAds&&ent.ads);
    let baseDmg=w.dmg*dmgMult*(inf?2.2:1);if(w.hipfireMult&&!isAds)baseDmg*=w.hipfireMult;
    const spread=isAds?w.spread*.25:w.spread,mx=ent.x+Math.cos(ent.angle)*(ent.radius+6),my=ent.y+Math.sin(ent.angle)*(ent.radius+6);
    for(let i=0;i<w.pellets;i++){
      const a=ent.angle+(Math.random()-.5)*spread;
      this.game.bullets.push({x:mx,y:my,vx:Math.cos(a)*w.speed,vy:Math.sin(a)*w.speed,dmg:baseDmg,owner:ent,wName:w.name,color:w.color,r:w.r,life:w.slot==='shotgun'?(w.boomerang?1.85:.56):w.bounces?1.75:1.25,age:0,distanceScale:!!w.distanceScale,boomerang:!!w.boomerang,returnAt:w.returnAt||.26,returning:false,bouncesLeft:w.bounces||0,bounceDmgMult:w.bounceDmgMult||0,spitGum:!!w.spitGum,hitsOut:[],hitsBack:[]});
    }
    if(ent.isPlayer){this.crossSpread=Math.min(14,this.crossSpread+(w.slot==='shotgun'?7:4));if(w.slot==='shotgun')this.game.shake=Math.max(this.game.shake,3);AudioFX.shoot(w.id);}
    else if(this.game.me&&Math.hypot(ent.x-this.game.me.x,ent.y-this.game.me.y)<520)AudioFX.shoot(w.id);
    if((Net.hostClients.size||Net.hostSpecs.size)&&this.game.evQueue.length<12)this.game.evQueue.push({kind:'shot',attId:ent.id,x:Math.round(ent.x),y:Math.round(ent.y),w:w.id});
    if(!inf&&ent.ammo[w.id]<=0&&ent.burstLeft<=0)PlayerSys.startReload(ent);
    return true;
  },
  triggerDropNow(forcedId,openNow=false){
    const d=Store.rollDrop(forcedId);if(d.full)return toast('Рюкзак полон (50/50)!','error');
    if(openNow||!this.game||this.game.ended)UI.showDropModal(d);
    else{UI.pendingDrop=d;$('hudDropAlert').classList.remove('hidden');AudioFX.drop();toast(`Новый предмет: ${getItemMeta(d).name}!`,'gold');}
  },
  checkWin(){
    const g=this.game;if(g.ended||g.isClient)return;
    if(g.mode==='royale'){
      const alive=g.entities.filter(e=>e.alive);
      if(alive.length<=1){
        const w=alive[0]||g.entities[0],r=`Победитель КБ: ${w?.nick||'—'}`;
        Net.broadcastEvent({kind:'finish',winId:w?.id,winTeam:null,reason:r});
        this.finish(w?.id===g.me?.id,r);
      }
    }else if(g.mode==='juggernaut'){
      const top=g.entities.reduce((a,b)=>b.kills>a.kills?b:a,g.entities[0]);
      if(top&&top.kills>=g.goal){
        const r=`${top.nick} набрал ${g.goal} очков`;
        Net.broadcastEvent({kind:'finish',winId:top.id,winTeam:null,reason:r});
        this.finish(top.id===g.me?.id,r);
      }
    }else if(g.scoreA>=g.goal){
      const r=g.mode==='koth'?'Команда A удержала точку!':'Команда A захватила 3 корки!';
      Net.broadcastEvent({kind:'finish',winId:null,winTeam:'A',reason:r});this.finish(true,r);
    }else if(g.scoreB>=g.goal){
      const r=g.mode==='koth'?'Команда B удержала точку!':'Команда B захватила 3 корки!';
      Net.broadcastEvent({kind:'finish',winId:null,winTeam:'B',reason:r});this.finish(false,r);
    }
  },
  finish(win,reason){
    const g=this.game;if(!g||g.ended)return;g.ended=true;this.canvas.classList.add('show-cursor');
    const u=Store.user,me=g.me||{kills:0,deaths:0},slices=win?180:85;
    u.slices+=slices;u.stats.kills+=me.kills;u.stats.deaths+=me.deaths;u.stats.matches++;win?u.stats.wins++:u.stats.losses++;
    if(u.weekly&&!u.weekly.claimed)u.weekly.progress++;
    const eloDelta=Math.round((win?28:-18)+clamp((me.kills-me.deaths)*3,-12,18));
    u.elo=Math.max(100,u.elo+eloDelta);
    u.history=[{mode:MODE_META[g.mode]?.name||g.mode,win,kills:me.kills,deaths:me.deaths,eloDelta},...(u.history||[])].slice(0,20);
    Store.persist();
    $('resTitle').textContent=win?'ПОБЕДА':'ПОРАЖЕНИЕ';$('resTitle').style.color=win?'#4ade80':'#f87171';
    $('resSub').textContent=reason;$('resKD').textContent=`${me.kills} / ${me.deaths}`;$('resSlices').textContent=`+${slices}`;
    $('resElo').textContent=`${eloDelta>=0?'+':''}${eloDelta}`;$('resultModal').classList.remove('hidden');
  },

  stepClient(dt){
    const g=this.game;if(g.titleTimer>0&&(g.titleTimer-=dt)<=0)$('titleOverlay').classList.add('hidden');
    g.snapAge=Math.min(.14,(g.snapAge||0)+dt);
    for(const fl of g.snow){fl.y+=fl.v*dt;fl.x+=Math.sin(fl.y*.02)*14*dt;if(fl.y>g.worldH)fl.y=0;}
    for(let i=g.bullets.length-1;i>=0;i--){
      const b=g.bullets[i];if(b.vx===undefined)continue;
      const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;
      if(nx<16||nx>g.worldW-16||ny<16||ny>g.worldH-16||this.hitsAny(nx,ny,b.r)){if(!b.boomerang)swapPop(g.bullets,i);}
      else{b.x=nx;b.y=ny;}
    }
    const nowMs=performance.now(),renderTime=nowMs-120;
    for(const e of g.entities){
      if(e.hitFlash>0)e.hitFlash-=dt;
      if(e.tauntActive)e.tauntTime=(e.tauntTime||0)+dt;
      if(e.isPlayer)continue;
      const buf=this._snapBuf.get(e.id);
      if(!buf||!buf.length)continue;
      if(buf.length===1){e.x=buf[0].x;e.y=buf[0].y;e.angle=buf[0].a;continue;}
      let placed=false;
      for(let i=0;i<buf.length-1;i++){
        const s0=buf[i],s1=buf[i+1];
        if(renderTime>=s0.t&&renderTime<=s1.t){
          const t=clamp((renderTime-s0.t)/Math.max(1,s1.t-s0.t),0,1);
          e.x=s0.x+(s1.x-s0.x)*t;e.y=s0.y+(s1.y-s0.y)*t;
          let da=((s1.a-s0.a+Math.PI)%(Math.PI*2))-Math.PI;if(da<-Math.PI)da+=Math.PI*2;
          e.angle=s0.a+da*t;placed=true;break;
        }
      }
      if(!placed){
        const last=buf[buf.length-1],age=Math.min(.09,Math.max(0,(nowMs-last.t)/1000));
        const tx=last.x+(last.vx||0)*age,ty=last.y+(last.vy||0)*age;
        const k=Math.min(1,dt*18);
        e.x+=(tx-e.x)*k;e.y+=(ty-e.y)*k;e.angle=last.a;
      }
    }
    const decay=Math.exp(-18*dt);
    this._renderOff.x*=decay;this._renderOff.y*=decay;
    if(Math.hypot(this._renderOff.x,this._renderOff.y)<.2){this._renderOff.x=0;this._renderOff.y=0;}
    if(g.isSpectator){
      const sp=420*dt;
      if(this.keys.KeyW||this.keys.ArrowUp){g.specFollow=null;g.camY-=sp;}if(this.keys.KeyS||this.keys.ArrowDown){g.specFollow=null;g.camY+=sp;}
      if(this.keys.KeyA||this.keys.ArrowLeft){g.specFollow=null;g.camX-=sp;}if(this.keys.KeyD||this.keys.ArrowRight){g.specFollow=null;g.camX+=sp;}
      if(g.specFollow){const t=g.entities.find(x=>x.id===g.specFollow);if(t){g.camX+=(t.x-g.camX)*Math.min(1,dt*10);g.camY+=(t.y-g.camY)*Math.min(1,dt*10);}}
      g.camX=clamp(g.camX,120,g.worldW-120);g.camY=clamp(g.camY,120,g.worldH-120);
      if((this.hudTimer-=dt)<=0){this.hudTimer=.08;this.updateHUD();}return;
    }
    if(g.ended)return;
    if(Store.user){Store.user.dropSecLeft-=dt;if((g.dropSaveAcc+=dt)>=5){g.dropSaveAcc=0;Store.persist();}if(Store.user.dropSecLeft<=0)this.triggerDropNow(null,false);}
    const blocked=g.consoleOpen||!$('dropModal').classList.contains('hidden')||!$('settingsModal').classList.contains('hidden');
    this.canvas.classList.toggle('show-cursor',blocked||this.touch.enabled);
    const me=g.me;
    if(me){
      const mv=blocked?{x:0,y:0}:this._mv(),curW=WEAPONS[me.weapon];
      if(this._localFireCd>0)this._localFireCd-=dt;
      if(me.dashCd>0)me.dashCd-=dt;
      if(me.dashTimer>0)me.dashTimer-=dt;
      if(me.mugCd>0)me.mugCd=Math.max(0,me.mugCd-dt);
      if(me.lemBuff>0)me.lemBuff=Math.max(0,me.lemBuff-dt);
      if(me.lemDebuff>0)me.lemDebuff=Math.max(0,me.lemDebuff-dt);
      if(me.carBuffT>0)me.carBuffT=Math.max(0,me.carBuffT-dt);
      if(me.carDebuffT>0)me.carDebuffT=Math.max(0,me.carDebuffT-dt);
      const tMeta=me.tauntActive?getTaunt(me.tauntActive):null;
      if(me.alive&&!blocked){
        const fr=me.onIce?Math.pow(.02,dt):Math.pow(.0005,dt);
        me.vx=(me.vx||0)*fr;me.vy=(me.vy||0)*fr;
        if(me.dashTimer>0){me.x+=me.dashDirX*me.dashSpd*dt;me.y+=me.dashDirY*me.dashSpd*dt;}
        else if(tMeta&&!tMeta.move){me.x+=me.vx*dt;me.y+=me.vy*dt;}
        else{
          let spd=250*(g.speedMult||1)*(curW?.moveMult||1)*(me.speedBuff>0?1.38:1)*(me.killBoost>0?1.10:1)*(me.cloakTimer>0?1.05:1)*(me.slowed?.58:1)*(me.ads?.68:1)*(me.lemBuff>0?1.15:1)*(me.lemDebuff>0?.90:1)*(me.carBuff==='spd'&&me.carBuffT>0?1.22:1)*(me.carDebuff==='slow'&&me.carDebuffT>0?.80:1)*(tMeta?.move?(tMeta.moveMult||0.55):1);
          if(curW?.spinUp&&me.spinTime>.1)spd*=.88;
          const l=Math.hypot(mv.x,mv.y),mx=l>1?mv.x/l:mv.x,my=l>1?mv.y/l:mv.y;
          if(me.onIce){me.vx+=mx*spd*3.8*dt;me.vy+=my*spd*3.8*dt;me.x+=me.vx*dt;me.y+=me.vy*dt;}
          else{me.x+=(mx*spd+me.vx)*dt;me.y+=(my*spd+me.vy)*dt;}
        }
        this.resolveEntity(me);
        if(this.touch.enabled&&(Math.abs(this.touch.aimX)>.12||Math.abs(this.touch.aimY)>.12))me.angle=Math.atan2(this.touch.aimY,this.touch.aimX);
        else{this.mouse.wx=(this.mouse.x-this.vw/2)/g.zoom+g.camX;this.mouse.wy=(this.mouse.y-this.vh/2)/g.zoom+g.camY;me.angle=Math.atan2(this.mouse.wy-me.y,this.mouse.wx-me.x);}
      }
      me.ads=!!(!blocked&&!me.tauntActive&&curW?.hasAds&&(this.mouse.rdown||this.touch.adsToggle));
      const fire=!blocked&&(this.mouse.down||this.touch.fireBtn||this.touch.aimActive);
      if(fire&&me.alive&&!me.tauntActive&&me.cloakTimer<=0&&me.reloadTimer<=0&&!curW?.bowCharge&&!curW?.chargeMode&&(!curW?.spinUp||me.spinTime>=.65)&&(me.ammo[curW.id]??1)>0&&this._localFireCd<=0){
        this._localFireCd=curW.rate;this.crossSpread=Math.min(14,this.crossSpread+(curW.slot==='shotgun'?7:4));AudioFX.shoot(curW.id);
      }

      this._seq++;
      this._predLog.push({seq:this._seq,x:me.x,y:me.y});
      if(this._predLog.length>45)this._predLog.shift();

      const mvSig=`${mv.x.toFixed(1)},${mv.y.toFixed(1)},${fire?1:0},${me.ads?1:0},${me.weapon}`;
      const mvChanged=mvSig!==this._lastMvSig;
      const angChanged=Math.abs(me.angle-this._lastAngSent)>.05;
      const moving=Math.abs(mv.x)>.05||Math.abs(mv.y)>.05||fire;
      this.inpAcc+=dt;this._angAcc+=dt;this._idleAcc+=dt;

      const shouldSend=this._pDash||this._pRel||this._pMug||this._pTaunt
        ||(mvChanged&&this.inpAcc>=.025)
        ||(angChanged&&this._angAcc>=.07)
        ||(moving&&this._idleAcc>=.16)
        ||this._idleAcc>=.45;

      if(shouldSend){
        this.inpAcc=0;this._angAcc=0;this._idleAcc=0;
        this._lastMvSig=mvSig;this._lastAngSent=me.angle;
        Net.sendClientInput({
          seq:this._seq,ix:+mv.x.toFixed(2),iy:+mv.y.toFixed(2),
          ang:+me.angle.toFixed(2),fire,ads:this.mouse.rdown||this.touch.adsToggle,
          dash:this._pDash,reload:this._pRel,mug:this._pMug,taunt:this._pTaunt,weapon:me.weapon
        });
        this._pDash=false;this._pRel=false;this._pMug=false;this._pTaunt=false;
      }
      const camEnt=(me.alive?me:g.entities.find(x=>x.alive))||me;
      const tz=camEnt.ads?.78:1;g.zoom+=(tz-g.zoom)*Math.min(1,dt*8);
      g.camX+=(camEnt.x+(camEnt.ads?Math.cos(camEnt.angle)*140:0)-g.camX)*Math.min(1,dt*12);
      g.camY+=(camEnt.y+(camEnt.ads?Math.sin(camEnt.angle)*140:0)-g.camY)*Math.min(1,dt*12);
    }
    const pd=Math.pow(.08,dt);for(let i=g.particles.length-1;i>=0;i--){const p=g.particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=pd;p.vy*=pd;if((p.life-=dt)<=0)swapPop(g.particles,i);}
    for(let i=g.texts.length-1;i>=0;i--){g.texts[i].y-=46*dt;if((g.texts[i].life-=dt)<=0)swapPop(g.texts,i);}
    if(g.shake>0)g.shake=Math.max(0,g.shake-dt*36);if(this.hitMarker>0)this.hitMarker=Math.max(0,this.hitMarker-dt);
    if(this.crossSpread>0)this.crossSpread=Math.max(0,this.crossSpread-dt*28);
    if((this.hudTimer-=dt)<=0){this.hudTimer=.05;this.updateHUD();}
  },

  stepHost(dt){
    const g=this.game;if(g.titleTimer>0&&(g.titleTimer-=dt)<=0)$('titleOverlay').classList.add('hidden');
    for(const fl of g.snow){fl.y+=fl.v*dt;fl.x+=Math.sin(fl.y*.02)*14*dt;if(fl.y>g.worldH)fl.y=0;}
    if(g.ended)return;
    if(Store.user){Store.user.dropSecLeft-=dt;if((g.dropSaveAcc+=dt)>=5){g.dropSaveAcc=0;Store.persist();}if(Store.user.dropSecLeft<=0)this.triggerDropNow(null,false);}
    if((g.timeLeft-=dt)<=0){
      g.timeLeft=0;
      if(g.mode==='royale'||g.mode==='juggernaut'){
        const top=g.entities.reduce((a,b)=>(g.mode==='royale'?(b.alive-a.alive||b.kills-a.kills):b.kills-a.kills)>0?b:a,g.entities[0]);
        const r=`Время вышло • Лидер: ${top?.nick||'—'}`;
        Net.broadcastEvent({kind:'finish',winId:top?.id,winTeam:null,reason:r});
        this.finish(top?.id===g.me?.id,r);
      }else{
        const wt=g.scoreA>=g.scoreB?'A':'B',r=`Время вышло • ${Math.floor(g.scoreA)}:${Math.floor(g.scoreB)}`;
        Net.broadcastEvent({kind:'finish',winId:null,winTeam:wt,reason:r});
        this.finish(wt==='A',r);
      }
      return;
    }
    if((g.pickupTimer-=dt)<=0){g.pickupTimer=g.mode==='royale'?5:8;this.spawnPickup();}
    for(let i=g.puddles.length-1;i>=0;i--)if((g.puddles[i].life-=dt)<=0)swapPop(g.puddles,i);

    // --- ЛОГИКА РЕЖИМОВ ---
    if(g.mode==='koth'){
      const cp=g.cp;
      let nA=0,nB=0;
      for(const e of g.entities){
        if(!e.alive)continue;
        if((e.x-cp.x)**2+(e.y-cp.y)**2<=cp.r*cp.r){if(e.team==='A')nA++;else if(e.team==='B')nB++;}
      }
      if(nA>0&&nB===0&&cp.owner!=='A'){
        if(cp.capTeam!=='A'){cp.capTeam='A';cp.capProg=0;}
        cp.capProg+=dt*.48;
        if(cp.capProg>=1){cp.owner='A';cp.capProg=0;this.showTitle('ТОЧКА ЗАХВАЧЕНА: A!',1.5);g.evQueue.push({kind:'title',text:'ТОЧКА ЗАХВАЧЕНА: A!',dur:1.5});}
      }else if(nB>0&&nA===0&&cp.owner!=='B'){
        if(cp.capTeam!=='B'){cp.capTeam='B';cp.capProg=0;}
        cp.capProg+=dt*.48;
        if(cp.capProg>=1){cp.owner='B';cp.capProg=0;this.showTitle('ТОЧКА ЗАХВАЧЕНА: B!',1.5);g.evQueue.push({kind:'title',text:'ТОЧКА ЗАХВАЧЕНА: B!',dur:1.5});}
      }else if(nA===0&&nB===0&&cp.capProg>0){
        cp.capProg=Math.max(0,cp.capProg-dt*.2);
      }
      if(cp.owner==='A')g.scoreA+=dt;
      else if(cp.owner==='B')g.scoreB+=dt;
      this.checkWin();
    }else if(g.mode==='royale'){
      const st=g.storm;
      st.r=Math.max(st.minR,st.r-st.spd*dt);
      if((st.tick-=dt)<=0){
        st.tick=.5;
        for(const e of g.entities){
          if(!e.alive)continue;
          if(Math.hypot(e.x-st.x,e.y-st.y)>st.r)this.damage(e,6,null,true,'ЯД');
        }
      }
    }else if(g.mode==='ctf'){
      for(const fk of['A','B']){
        const fl=g.flags[fk];
        if(fl.carrier){
          const ce=g.entities.find(x=>x.id===fl.carrier&&x.alive);
          if(!ce){fl.carrier=null;fl.dropT=15;}
          else{
            fl.x=ce.x;fl.y=ce.y;
            const myBase=g.flags[ce.team];
            if(ce.team!==fk&&Math.hypot(ce.x-myBase.homeX,ce.y-myBase.homeY)<65&&!myBase.carrier&&Math.hypot(myBase.x-myBase.homeX,myBase.y-myBase.homeY)<20){
              ce.team==='A'?g.scoreA++:g.scoreB++;
              fl.carrier=null;fl.x=fl.homeX;fl.y=fl.homeY;fl.dropT=0;
              const txt=`КОРКА ${ce.team} ПРИНЕСЛА ОЧКО!`;
              this.showTitle(`КОМАНДА ${ce.team} ПРИНЕСЛА КОРКУ!`,2.0);g.evQueue.push({kind:'title',text:`КОМАНДА ${ce.team} ПРИНЕСЛА КОРКУ!`,dur:2.0});
              this.checkWin();
            }
          }
        }else{
          const atHome=Math.hypot(fl.x-fl.homeX,fl.y-fl.homeY)<12;
          if(!atHome&&(fl.dropT-=dt)<=0){fl.x=fl.homeX;fl.y=fl.homeY;}
          for(const e of g.entities){
            if(!e.alive||Math.hypot(e.x-fl.x,e.y-fl.y)>e.radius+26)continue;
            if(e.team===fk&&!atHome){
              fl.x=fl.homeX;fl.y=fl.homeY;fl.dropT=0;
              const txt=`КОРКА ${fk} ВОЗВРАЩЕНА!`;
              this.showTitle(txt,1.3);g.evQueue.push({kind:'title',text:txt,dur:1.3});break;
            }else if(e.team!==fk){
              fl.carrier=e.id;
              const txt=`${e.nick} ВЗЯЛ КОРКУ!`;
              this.showTitle(txt,1.4);g.evQueue.push({kind:'title',text:txt,dur:1.4});break;
            }
          }
        }
      }
    }

    const blocked=g.consoleOpen||!$('dropModal').classList.contains('hidden')||!$('settingsModal').classList.contains('hidden');
    this.canvas.classList.toggle('show-cursor',blocked||this.touch.enabled);
    const cb={onFire:(e,ad,dm)=>this.fireWeapon(e,ad,dm),onCloak:e=>{if(e.isPlayer)AudioFX.pop();}};

    for(const e of g.entities){
      if(!e.alive){
        e._svx=0;e._svy=0;
        if(g.mode==='royale')continue;
        if((e.respawnTimer-=dt)<=0){
          const sp=this.findSpawn(e.team);
          e.x=sp.x;e.y=sp.y;e.vx=0;e.vy=0;
          PlayerSys.syncMaxHp(e);e.hp=e.maxHp;e.shield=0;e.alive=true;
          e.fireCd=0;e.reloadTimer=0;e.dashCd=0;e.dashTimer=0;
          e.cloakTimer=0;e.cloakCd=0;
          e.tauntActive=null;e.tauntTimer=0;e.tauntTime=0;
          e.milkHp=0;e.milkTick=0;e.lemBuff=0;e.lemDebuff=0;
          e.carBuff=null;e.carBuffT=0;e.carDebuff=null;e.carDebuffT=0;e.carPendingDeb=false;
          e.charging=false;e.chargeCount=0;e.burstLeft=0;e.bowCharge=0;e.spinTime=0;
          e.speedBuff=0;e.killBoost=0;e.slowed=false;e.onIce=false;
          for(const wid of e.weapons)if(WEAPONS[wid])e.ammo[wid]=WEAPONS[wid].mag;
        }
        continue;
      }

      const px=e.x,py=e.y;
      if(e.fireCd>0)e.fireCd-=dt;
      if(e.dashCd>0)e.dashCd-=dt;
      if(e.dashTimer>0)e.dashTimer-=dt;
      if(e.cloakTimer>0)e.cloakTimer-=dt;
      if(e.cloakCd>0)e.cloakCd-=dt;
      if(e.speedBuff>0)e.speedBuff-=dt;
      if(e.killBoost>0)e.killBoost-=dt;
      if(e.hitFlash>0)e.hitFlash-=dt;

      // --- НАСМЕШКИ [G] ---
      if(e.tauntActive){
        e.tauntTime=(e.tauntTime||0)+dt;
        const tMeta=getTaunt(e.tauntActive);
        if(!tMeta){e.tauntActive=null;e.tauntTimer=0;e.tauntTime=0;}
        else if(!tMeta.loop&&(e.tauntTimer-=dt)<=0){e.tauntActive=null;e.tauntTimer=0;e.tauntTime=0;}
      }

      // --- КРУЖКИ (3-Й СЛОТ) ---
      if(e.mugCd>0)e.mugCd=Math.max(0,e.mugCd-dt);
      if(e.milkHp>0){
        if((e.milkTick-=dt)<=0){
          e.milkTick+=0.3;
          e.milkHp=Math.max(0,e.milkHp-5);
        }
      }
      if(e.lemBuff>0){
        e.lemBuff-=dt;
        if(e.lemBuff<=0){
          e.lemBuff=0;
          e.lemDebuff=5;
          if(e.isPlayer)this.addText(e.x,e.y-28,'ОТКАТ -10% СКОР.','#f87171');
        }
      }else if(e.lemDebuff>0){
        e.lemDebuff=Math.max(0,e.lemDebuff-dt);
      }
      if(e.carBuffT>0){
        e.carBuffT-=dt;
        if(e.carBuffT<=0){
          e.carBuffT=0;e.carBuff=null;
          if(e.carPendingDeb){
            e.carPendingDeb=false;
            const dbs=['slow','weak','vuln'];
            const db=dbs[(Math.random()*dbs.length)|0];
            e.carDebuff=db;e.carDebuffT=4;
            const dLbl=db==='slow'?'-20% СКОР.':db==='weak'?'-15% УРОН':'+15% ПОЛУЧ. УРОН';
            if(e.isPlayer)this.addText(e.x,e.y-28,`ДЕБАФФ: ${dLbl}`,'#f87171');
          }
        }
      }else if(e.carDebuffT>0){
        e.carDebuffT-=dt;
        if(e.carDebuffT<=0){e.carDebuffT=0;e.carDebuff=null;}
      }

      if(e.reloadTimer>0){
        if((e.reloadTimer-=dt)<=0){
          e.reloadTimer=0;
          e.ammo[e.weapon]=WEAPONS[e.weapon].mag;
        }
      }

      e.onIce=this.inZone(e.x,e.y,'ice');
      e.slowed=g.puddles.some(p=>p.ownerTeam!==e.team&&Math.hypot(e.x-p.x,e.y-p.y)<p.r+e.radius*.4);
      const fr=e.onIce?Math.pow(.02,dt):Math.pow(.0005,dt);
      e.vx*=fr;e.vy*=fr;

      const spd=250*g.speedMult*(e.speedBuff>0?1.38:1);

      if(e.isPlayer){
        const mv=blocked?{x:0,y:0}:this._mv();
        if(!blocked){
          if(this.touch.enabled&&(Math.abs(this.touch.aimX)>.12||Math.abs(this.touch.aimY)>.12)){
            e.angle=Math.atan2(this.touch.aimY,this.touch.aimX);
          }else{
            this.mouse.wx=(this.mouse.x-this.vw/2)/g.zoom+g.camX;
            this.mouse.wy=(this.mouse.y-this.vh/2)/g.zoom+g.camY;
            e.angle=Math.atan2(this.mouse.wy-e.y,this.mouse.wx-e.x);
          }
        }
        const holdFire=!blocked&&(this.mouse.down||this.touch.fireBtn||this.touch.aimActive);
        const wantRmb=!blocked&&(this.mouse.rdown||this.touch.adsToggle);
        const w=WEAPONS[e.weapon];
        PlayerSys.stepControls(e,mv.x,mv.y,holdFire,wantRmb,dt,spd*(w?.hasAds&&wantRmb?.68:1),g.cheats,cb);
      }else if(e.isRemote){
        const inp=g.remoteInputs.get(e.id);
        if(inp){
          if(inp.weapon&&e.weapons.includes(inp.weapon)&&e.weapon!==inp.weapon){
            e.weapon=inp.weapon;e.reloadTimer=0;e.charging=false;e.chargeCount=0;
            e.burstLeft=0;e.bowCharge=0;e.spinTime=0;PlayerSys.syncMaxHp(e);
          }
          if(typeof inp.ang==='number')e.angle=inp.ang;
          if(inp.reload){PlayerSys.startReload(e);inp.reload=false;}
          if(inp.taunt){this.toggleTaunt(e);inp.taunt=false;}
          if(inp.dash){
            if(e.tauntActive)this.toggleTaunt(e);
            else PlayerSys.tryDash(e,inp.ix||0,inp.iy||0);
            inp.dash=false;
          }
          if(inp.mug){this.useMug(e);inp.mug=false;}
          const rw=WEAPONS[e.weapon];
          PlayerSys.stepControls(e,inp.ix||0,inp.iy||0,!!inp.fire,!!inp.ads,dt,spd*(rw?.hasAds&&inp.ads?.68:1),false,cb);
        }
      }else if(e.isBot){
        this.updateBot(e,dt,spd);
      }

      this.resolveEntity(e);

      for(let pi=g.pickups.length-1;pi>=0;pi--){
        const pk=g.pickups[pi];
        if((e.x-pk.x)**2+(e.y-pk.y)**2<(e.radius+16)**2){
          if(pk.type==='medkit'){e.hp=Math.min(e.maxHp,e.hp+45);if(e.isPlayer)this.addText(e.x,e.y-24,'+45 HP','#4ade80');}
          else if(pk.type==='shield'){e.shield=Math.min(e.maxShield,e.shield+50);if(e.isPlayer)this.addText(e.x,e.y-24,'+50 ЩИТ','#38bdf8');}
          else if(pk.type==='speed'){e.speedBuff=5;if(e.isPlayer)this.addText(e.x,e.y-24,'СКОРОСТЬ!','#f5a623');}
          if(e.isPlayer)AudioFX.pickup();
          swapPop(g.pickups,pi);
        }
      }

      e._svx=(e.x-px)/dt;
      e._svy=(e.y-py)/dt;
    }

    const bs=g.bullets;
    for(let i=bs.length-1;i>=0;i--){
      const b=bs[i];b.age+=dt;b.life-=dt;let dead=b.life<=0;
      if(b.boomerang){if(!b.returning&&b.age>=b.returnAt)b.returning=true;if(b.returning){if(!b.owner?.alive)dead=true;else{const dx=b.owner.x-b.x,dy=b.owner.y-b.y,d=Math.hypot(dx,dy);if(d<b.owner.radius+14)dead=true;else{b.vx=dx/d*760;b.vy=dy/d*760;}}}}
      if(!dead){
        const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt,wallX=nx<16||nx>g.worldW-16||this.hitsAny(nx,b.y,b.r),wallY=ny<16||ny>g.worldH-16||this.hitsAny(b.x,ny,b.r);
        if(wallX||wallY){
          if(b.bouncesLeft>0){
            b.bouncesLeft--;
            if(wallX)b.vx=-b.vx;if(wallY)b.vy=-b.vy;
            if(b.bounceDmgMult){b.dmg*=b.bounceDmgMult;b.color='#facc15';b.r=Math.min(7,b.r+.4);}
            this.spawnParticles(b.x,b.y,'#e879f9',4,140);
          }
          else if(b.boomerang&&!b.returning){b.returning=true;this.spawnParticles(b.x,b.y,'#22d3ee',2,100);}
          else{if(b.spitGum&&g.puddles.length<10)g.puddles.push({x:b.x,y:b.y,r:48,life:3,ownerTeam:b.owner?.team});this.spawnParticles(b.x,b.y,b.color,3,110);dead=true;}
        }else{b.x=nx;b.y=ny;}
      }
      if(!dead){
        for(const e of g.entities){
          if(!e.alive||e.id===b.owner?.id||(b.owner&&this.sameTeam(b.owner,e)))continue;
          const ha=b.returning?b.hitsBack:b.hitsOut;if(ha.includes(e.id))continue;
          const cr=e.radius+b.r;
          if((b.x-e.x)**2+(b.y-e.y)**2<cr*cr){
            let dmg=b.dmg;
            if(b.distanceScale)dmg*=1+clamp(b.age*2.1,0,1.9);
            this.damage(e,dmg,b.owner,false,b.wName,Math.atan2(b.vy,b.vx));
            if(b.spitGum&&g.puddles.length<10)g.puddles.push({x:e.x,y:e.y,r:48,life:3,ownerTeam:b.owner?.team});
            ha.push(e.id);
            if(!b.boomerang){dead=true;break;}
          }
        }
      }
      if(dead){swapPop(bs,i);}
    }

    for(let i=g.bombs.length-1;i>=0;i--){const bm=g.bombs[i];if((bm.timer-=dt)<=0){this.explode(bm.x,bm.y,bm.r,145,null,true);swapPop(g.bombs,i);}}
    for(let i=g.pickups.length-1;i>=0;i--){g.pickups[i].bob+=dt*4;if((g.pickups[i].life-=dt)<=0)swapPop(g.pickups,i);}
    const pd=Math.pow(.08,dt);for(let i=g.particles.length-1;i>=0;i--){const p=g.particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=pd;p.vy*=pd;if((p.life-=dt)<=0)swapPop(g.particles,i);}
    for(let i=g.texts.length-1;i>=0;i--){g.texts[i].y-=46*dt;if((g.texts[i].life-=dt)<=0)swapPop(g.texts,i);}

    const camEnt=(g.me?.alive?g.me:g.entities.find(x=>x.alive))||g.me;
    const tz=camEnt?.ads?.78:1;g.zoom+=(tz-g.zoom)*Math.min(1,dt*8);
    if(camEnt){g.camX+=(camEnt.x+(camEnt.ads?Math.cos(camEnt.angle)*140:0)-g.camX)*Math.min(1,dt*9);g.camY+=(camEnt.y+(camEnt.ads?Math.sin(camEnt.angle)*140:0)-g.camY)*Math.min(1,dt*9);}
    if(g.shake>0)g.shake=Math.max(0,g.shake-dt*36);if(this.hitMarker>0)this.hitMarker=Math.max(0,this.hitMarker-dt);if(this.crossSpread>0)this.crossSpread=Math.max(0,this.crossSpread-dt*28);

    if((this.snapAcc+=dt)>=.066){
      this.snapAcc=0;
      if(Net.hostClients.size||Net.hostSpecs.size){
        this._snapMetaAcc+=.066;
        const sendMeta=this._metaDirty||this._snapMetaAcc>=1.5;
        if(sendMeta){this._metaDirty=false;this._snapMetaAcc=0;}

        const ack={};for(const[k,v]of g.clientSeq)ack[k]=v;
        const es=g.entities.map(e=>{
          const o={
            id:e.id,
            x:Math.round(e.x),y:Math.round(e.y),
            vx:Math.round(e._svx||0),vy:Math.round(e._svy||0),
            a:+e.angle.toFixed(2),
            hp:Math.round(e.hp),sh:Math.round(e.shield),
            al:e.alive?1:0,w:e.weapon,ac:e.ammo[e.weapon],
            k:e.kills,d:e.deaths
          };
          if(e.isJugg)o.jg=1;
          if(e.reloadTimer>0)o.rl=+e.reloadTimer.toFixed(2);
          if(e.dashCd>0)o.dc=+e.dashCd.toFixed(2);
          if(e.cloakTimer>0)o.cl=+e.cloakTimer.toFixed(2);
          if(e.cloakCd>0)o.cc2=+e.cloakCd.toFixed(1);
          if(e.tauntActive){o.ta=e.tauntActive;o.tt=+(e.tauntTime||0).toFixed(2);}
          if(e.charging)o.cg=1;
          if(e.chargeCount>0)o.cc=e.chargeCount;
          if(e.burstLeft>0)o.bl=e.burstLeft;
          if(e.bowCharge>0)o.bc=+e.bowCharge.toFixed(2);
          if(e.spinTime>0)o.sp=+e.spinTime.toFixed(2);
          if(e.ads)o.ad=1;
          if(e.speedBuff>0)o.sb=+e.speedBuff.toFixed(1);
          if(e.killBoost>0)o.kb=+e.killBoost.toFixed(1);
          if(e.slowed)o.sl=1;
          if(e.onIce)o.ic=1;
          if(e.hitFlash>0)o.hf=1;
          if(e.mugCd>0)o.mc=+e.mugCd.toFixed(1);
          if(e.mugCdMax&&e.mugCdMax!==20)o.mm=e.mugCdMax;
          if(e.milkHp>0)o.mhp=Math.round(e.milkHp);
          if(e.lemBuff>0)o.lb=+e.lemBuff.toFixed(1);
          if(e.lemDebuff>0)o.ld=+e.lemDebuff.toFixed(1);
          if(e.carBuff&&e.carBuffT>0){o.cb=e.carBuff;o.cbt=+e.carBuffT.toFixed(1);}
          if(e.carDebuff&&e.carDebuffT>0){o.cdb=e.carDebuff;o.cdbt=+e.carDebuffT.toFixed(1);}
          return o;
        });

        const snap={
          sA:+g.scoreA.toFixed(1),sB:+g.scoreB.toFixed(1),tm:+g.timeLeft.toFixed(1),
          ack,es,
          bs:g.bullets.map(b=>b.boomerang||b.returning
            ?[Math.round(b.x),Math.round(b.y),Math.round(b.vx),Math.round(b.vy),b.r,b.color,1,b.returning?1:0]
            :[Math.round(b.x),Math.round(b.y),Math.round(b.vx),Math.round(b.vy),b.r,b.color])
        };
        if(g.mode==='koth')snap.ms={t:'koth',o:g.cp.owner,c:g.cp.capTeam,p:+g.cp.capProg.toFixed(2)};
        else if(g.mode==='royale')snap.ms={t:'royale',r:Math.round(g.storm.r),x:Math.round(g.storm.x),y:Math.round(g.storm.y)};
        else if(g.mode==='juggernaut')snap.ms={t:'jugg',id:g.juggId};
        else if(g.mode==='ctf')snap.ms={t:'ctf',a:[Math.round(g.flags.A.x),Math.round(g.flags.A.y),g.flags.A.carrier||0],b:[Math.round(g.flags.B.x),Math.round(g.flags.B.y),g.flags.B.carrier||0]};
        if(g.cheats)snap.ch=1;
        if(g.evQueue.length)snap.ev=g.evQueue.splice(0,16);
        if(g.puddles.length)snap.pd=g.puddles.map(p=>[Math.round(p.x),Math.round(p.y),p.r,+p.life.toFixed(1)]);
        if(g.pickups.length)snap.ps=g.pickups.map(p=>[p.type,Math.round(p.x),Math.round(p.y),+p.bob.toFixed(2)]);
        if(g.bombs.length)snap.bm=g.bombs.map(m=>[Math.round(m.x),Math.round(m.y),+m.timer.toFixed(2),m.max,m.r]);
        if(sendMeta){
          snap.meta=g.entities.map(e=>({
            id:e.id,n:e.nick,cd:e.code,ct:e.clanTag,wp:e.wp?1:0,
            t:e.team,sk:e.skinId,mg:e.mugId||'milk',tn:e.tauntId||'',b:e.isBot?1:0,ws:e.weapons,
            mh:e.maxHp,dm:e.dashCdMax
          }));
        }
        Net.broadcastSnapshot(snap);
      }else{
        g.evQueue.length=0;
      }
    }
    if((this.hudTimer-=dt)<=0){this.hudTimer=.05;this.updateHUD();}
  },
  updateBot(bot,dt,speed){
    const g=this.game;
    let t=null,bd=Infinity;
    for(const o of g.entities){
      if(!o.alive||o.id===bot.id||this.sameTeam(bot,o)||o.cloakTimer>0)continue;
      const d2=(o.x-bot.x)**2+(o.y-bot.y)**2;if(d2<bd){bd=d2;t=o;}
    }
    if((bot.aiTimer-=dt)<=0){bot.aiTimer=rand(.55,1.25);bot.aiStrafe=Math.random()>.5?1:-1;bot.aiAngle=Math.random()*6.283;}
    if(bot.aiReactCd>0)bot.aiReactCd-=dt;
    let ma=bot.aiAngle,ms=speed*(bot.slowed?.58:.62);
    if(t){
      if(t.id!==bot.aiTargetId){
        bot.aiTargetId=t.id;
        const dur=Math.random()<.5?.5:1.5;
        bot.aiTurnSpd=Math.PI/dur;
        bot.aiReactCd=dur*.45;
      }
      const d=Math.sqrt(bd),ang=Math.atan2(t.y-bot.y,t.x-bot.x);
      let diff=ang-bot.angle;
      while(diff>Math.PI)diff-=Math.PI*2;while(diff<-Math.PI)diff+=Math.PI*2;
      const step=(bot.aiTurnSpd||6)*dt;
      if(Math.abs(diff)<=step)bot.angle=ang;else bot.angle+=Math.sign(diff)*step;

      ma=d<175?ang+Math.PI+bot.aiStrafe*.75:d<360?ang+bot.aiStrafe*1.25:ang;
      ms=speed*(bot.slowed?.58:1);
      if(bot.hp<35&&bot.dashCd<=0)PlayerSys.tryDash(bot,Math.cos(ang+Math.PI),Math.sin(ang+Math.PI));
      if(Math.abs(diff)<.35&&bot.aiReactCd<=0&&d<500&&Math.random()<.72){
        const w=WEAPONS[bot.weapon];
        if(w.bowCharge){bot.bowCharge=Math.min(1,bot.bowCharge+dt*1.5);if(bot.bowCharge>.75){bot.bowCharge=0;this.fireWeapon(bot,false,.9);}}
        else this.fireWeapon(bot,false);
      }
    }else{
      bot.aiTargetId=null;
      if(g.mode==='koth'&&Math.hypot(bot.x-g.cp.x,bot.y-g.cp.y)>g.cp.r*.65){
        ma=Math.atan2(g.cp.y-bot.y,g.cp.x-bot.x);ms=speed*.88;
      }
    }
    if(g.mode==='ctf'){
      const enemyF=g.flags[bot.team==='A'?'B':'A'],myF=g.flags[bot.team];
      if(enemyF?.carrier===bot.id){ma=Math.atan2(myF.homeY-bot.y,myF.homeX-bot.x);ms=speed*(bot.slowed?.58:1);}
      else if(!t&&enemyF&&!enemyF.carrier){ma=Math.atan2(enemyF.y-bot.y,enemyF.x-bot.x);ms=speed*.92;}
    }
    if(g.mode==='royale'&&Math.hypot(bot.x-g.storm.x,bot.y-g.storm.y)>g.storm.r-110){
      ma=Math.atan2(g.storm.y-bot.y,g.storm.x-bot.x);ms=speed*(bot.slowed?.58:1);
    }
    if(this.hitsAny(bot.x+Math.cos(ma)*34,bot.y+Math.sin(ma)*34,bot.radius))ma+=bot.aiStrafe*1.4;
    if(bot.dashTimer>0){bot.x+=bot.dashDirX*bot.dashSpd*dt;bot.y+=bot.dashDirY*bot.dashSpd*dt;}
    else{bot.x+=(Math.cos(ma)*ms+bot.vx)*dt;bot.y+=(Math.sin(ma)*ms+bot.vy)*dt;}
  },

  render(){
    const g=this.game;if(!g)return;const c=this.ctx,vw=this.vw,vh=this.vh,now=performance.now()*.001;
    const sx=g.shake>0?(Math.random()-.5)*g.shake:0,sy=g.shake>0?(Math.random()-.5)*g.shake:0;
    const viewL=g.camX-vw/2/g.zoom-90,viewR=g.camX+vw/2/g.zoom+90,viewT=g.camY-vh/2/g.zoom-90,viewB=g.camY+vh/2/g.zoom+90;
    const inV=(x,y)=>x>=viewL&&x<=viewR&&y>=viewT&&y<=viewB;
    c.fillStyle='#0a0f16';c.fillRect(0,0,vw,vh);
    c.save();c.translate(vw/2+sx,vh/2+sy);c.scale(g.zoom,g.zoom);c.translate(-g.camX,-g.camY);
    c.drawImage(this.terrainCanvas,0,0);c.drawImage(this.decalCanvas,0,0);

    // Отрисовка объектов режимов (KotH / CTF)
    if(g.mode==='koth'){
      const cp=g.cp,col=cp.owner==='A'?'#22c55e':cp.owner==='B'?'#ef4444':'#f5a623';
      c.save();
      c.fillStyle=cp.owner==='A'?'rgba(34,197,94,.18)':cp.owner==='B'?'rgba(239,68,68,.18)':'rgba(245,166,35,.15)';
      c.strokeStyle=col;c.lineWidth=6;c.beginPath();c.arc(cp.x,cp.y,cp.r,0,Math.PI*2);c.fill();c.stroke();
      if(cp.capProg>0){
        c.strokeStyle=cp.capTeam==='A'?'#4ade80':'#f87171';c.lineWidth=10;
        c.beginPath();c.arc(cp.x,cp.y,cp.r-8,-Math.PI/2,-Math.PI/2+Math.PI*2*cp.capProg);c.stroke();
      }
      c.fillStyle='#fff';c.font='900 18px Rubik,sans-serif';c.textAlign='center';c.strokeStyle='#090d14';c.lineWidth=4;
      const lbl=cp.owner?`ТОЧКА ${cp.owner}`:'ТОЧКА';
      c.strokeText(lbl,cp.x,cp.y+6);c.fillText(lbl,cp.x,cp.y+6);
      c.restore();
    }else if(g.mode==='ctf'){
      for(const fk of['A','B']){
        const fl=g.flags[fk],col=fk==='A'?'#22c55e':'#ef4444';
        c.save();
        c.strokeStyle=col;c.lineWidth=4;c.setLineDash([8,6]);
        c.beginPath();c.arc(fl.homeX,fl.homeY,56,0,Math.PI*2);c.stroke();c.setLineDash([]);
        c.translate(fl.x,fl.y-(fl.carrier?34:0)+Math.sin(now*4)*3);
        c.fillStyle=col;c.strokeStyle='#090d14';c.lineWidth=3.5;
        c.beginPath();c.arc(0,0,18,0,Math.PI,false);c.closePath();c.fill();c.stroke();
        c.fillStyle='#fde047';c.beginPath();c.arc(0,0,11,0,Math.PI,false);c.closePath();c.fill();
        c.restore();
      }
    }

    for(const p of g.puddles){if(!inV(p.x,p.y))continue;c.save();c.globalAlpha=Math.min(.64,p.life*.24);c.fillStyle='#f43f5e';c.strokeStyle='#15803d';c.lineWidth=4;c.beginPath();c.arc(p.x,p.y,p.r,0,Math.PI*2);c.fill();c.stroke();c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.arc(p.x+Math.sin(now*3+p.x)*14,p.y+Math.cos(now*2.6+p.y)*12,5+Math.sin(now*5+p.x)*2,0,Math.PI*2);c.fill();c.restore();}
    if(g.lamps?.length)for(const l of g.lamps){if(!inV(l.x,l.y))continue;const gr=c.createRadialGradient(l.x,l.y,8,l.x,l.y,170);gr.addColorStop(0,'rgba(253,224,71,.28)');gr.addColorStop(1,'rgba(253,224,71,0)');c.fillStyle=gr;c.beginPath();c.arc(l.x,l.y,170,0,Math.PI*2);c.fill();c.fillStyle='#fde047';c.strokeStyle='#090d14';c.lineWidth=3;c.beginPath();c.arc(l.x,l.y,9,0,Math.PI*2);c.fill();c.stroke();}
    if(g.me?.alive&&g.me.ads){c.save();c.strokeStyle='rgba(56,189,248,.65)';c.lineWidth=2.5;c.setLineDash([12,8]);c.beginPath();c.moveTo(g.me.x,g.me.y);c.lineTo(g.me.x+Math.cos(g.me.angle)*900,g.me.y+Math.sin(g.me.angle)*900);c.stroke();c.restore();}
    for(const p of g.pickups){if(!inV(p.x,p.y))continue;const by=Math.sin(p.bob)*4;c.fillStyle=p.type==='medkit'?'#ef4444':p.type==='shield'?'#38bdf8':'#f5a623';c.strokeStyle='#090d14';c.lineWidth=3;c.beginPath();c.arc(p.x,p.y+by,14,0,Math.PI*2);c.fill();c.stroke();c.fillStyle='#fff';c.font='900 13px Rubik,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(p.type==='medkit'?'+':p.type==='shield'?'S':'»',p.x,p.y+by);}
    for(const bm of g.bombs){const pr=1-bm.timer/bm.max;c.fillStyle=`rgba(239,68,68,${.15+pr*.25})`;c.strokeStyle='#090d14';c.lineWidth=3;c.beginPath();c.arc(bm.x,bm.y,bm.r,0,Math.PI*2);c.fill();c.stroke();c.strokeStyle='#f5a623';c.beginPath();c.arc(bm.x,bm.y,bm.r*pr,0,Math.PI*2);c.stroke();}
    for(const b of g.bullets){if(!inV(b.x,b.y))continue;c.fillStyle=b.returning?'#e879f9':b.color;c.strokeStyle='#090d14';c.lineWidth=2;c.beginPath();c.arc(b.x,b.y,b.r,0,Math.PI*2);c.fill();c.stroke();}
    c.font='800 12px Rubik,sans-serif';c.textAlign='center';c.textBaseline='alphabetic';
    for(const e of g.entities){
      if(!e.alive||!inV(e.x,e.y))continue;const cloaked=e.cloakTimer>0;
      if(cloaked&&!e.isPlayer&&!g.isSpectator&&!(g.me&&this.sameTeam(e,g.me)))continue;
      const alpha=cloaked?.28:1;
      const tc=e.isJugg?'#facc15':g.mode==='royale'?(e.isPlayer?'#22c55e':'#ef4444'):(e.team==='A'?'#22c55e':'#ef4444');
      if(g.mapData.theme==='death_night'&&!cloaked){c.save();c.translate(e.x,e.y);c.rotate(e.angle);const cg=c.createRadialGradient(20,0,10,120,0,220);cg.addColorStop(0,'rgba(255,244,214,.22)');cg.addColorStop(1,'rgba(255,244,214,0)');c.fillStyle=cg;c.beginPath();c.moveTo(0,0);c.arc(0,0,220,-.42,.42);c.closePath();c.fill();c.restore();}
      const wAnim=WEAPONS[e.weapon]?.bowCharge?(e.bowCharge||0):WEAPONS[e.weapon]?.spinUp?(e.spinTime||0):0;
      c.save();c.globalAlpha=alpha;c.strokeStyle=tc;c.lineWidth=e.isJugg?5:3.5;c.beginPath();c.arc(e.x,e.y,e.radius+4,0,Math.PI*2);c.stroke();c.translate(e.x,e.y);
      if(e.tauntActive){
        const tt=e.tauntTime||now;
        if(e.tauntActive==='evil_laugh'){c.translate(Math.sin(tt*34)*2.5,Math.abs(Math.sin(tt*15))*-4);}
        else if(e.tauntActive==='l_loser'){c.translate(Math.sin(tt*7)*5,0);c.rotate(Math.sin(tt*7)*0.14);}
        else if(e.tauntActive==='sane_refusal'){c.rotate(Math.sin(tt*20)*0.22);}
        else if(e.tauntActive==='sad_melon'){c.scale(1.06,0.86);}
        else if(e.tauntActive==='crit_cringe'){c.translate(Math.sin(tt*42)*2,0);c.scale(0.92,0.92);}
        else if(e.tauntActive==='aerobics'){const j=Math.abs(Math.sin(tt*9));c.translate(0,-j*10);c.scale(1-j*0.08,1+j*0.12);}
        else if(e.tauntActive==='squat_dance'){const sq=Math.sin(tt*10);c.translate(0,sq*3);c.scale(1+sq*0.14,1-sq*0.16);}
        else if(e.tauntActive==='conga'){c.translate(Math.sin(tt*6)*5,-Math.abs(Math.sin(tt*12))*4);c.rotate(Math.sin(tt*6)*0.16);}
      }
      drawMelon(c,e.skinId,e.weapon,e.angle,e.radius,e.hitFlash>0,e.isJugg?'#facc15':(e.wp?'#ffd54f':(!e.isBot&&!e.isPlayer?'#38bdf8':null)),alpha,wAnim);c.restore();
      if(e.tauntActive)drawTauntOverlay(c,e,e.radius,e.tauntTime||now);
      const lbl=`${e.clanTag?`[${e.clanTag}] `:''}${e.nick}`;const ly=e.y-e.radius-19;
      c.strokeStyle='#090d14';c.lineWidth=3.5;c.strokeText(lbl,e.x,ly);c.fillStyle=e.isJugg?'#facc15':(e.isPlayer?'#f5a623':(e.wp?'#ffd54f':'#fff'));c.fillText(lbl,e.x,ly);
      if(e.isJugg){
        c.fillStyle='#facc15';c.strokeStyle='#090d14';c.lineWidth=2.5;
        c.beginPath();c.moveTo(e.x-14,ly-12);c.lineTo(e.x-12,ly-24);c.lineTo(e.x-4,ly-16);c.lineTo(e.x,ly-28);c.lineTo(e.x+4,ly-16);c.lineTo(e.x+12,ly-24);c.lineTo(e.x+14,ly-12);c.closePath();c.fill();c.stroke();
      }
      c.fillStyle='#090d14';c.beginPath();c.roundRect(e.x-24,e.y-e.radius-14,48,8,4);c.fill();
      c.fillStyle=tc;c.beginPath();c.roundRect(e.x-22,e.y-e.radius-12,44*clamp(e.hp/e.maxHp,0,1),4,2);c.fill();
      if(e.milkHp>0){
        c.fillStyle='#f8fafc';
        c.beginPath();c.roundRect(e.x-22,e.y-e.radius-18,44*clamp(e.milkHp/100,0,1),3.5,2);c.fill();
      }
    }
    for(const r of g.obstacles){if(r.kind!=='bush')continue;drawBush(c,r,g.mapData.theme,!!(g.me&&g.me.x>=r.x&&g.me.x<=r.x+r.w&&g.me.y>=r.y&&g.me.y<=r.y+r.h));}
    if(g.snow.length){c.fillStyle='rgba(255,255,255,.72)';for(const fl of g.snow){if(!inV(fl.x,fl.y))continue;c.beginPath();c.arc(fl.x,fl.y,fl.s,0,Math.PI*2);c.fill();}}
    for(const p of g.particles){if(!inV(p.x,p.y))continue;c.globalAlpha=clamp(p.life/p.max,0,1);c.fillStyle=p.color;c.fillRect(p.x-p.r/2,p.y-p.r/2,p.r,p.r);}
    c.globalAlpha=1;c.font='italic 900 15px Rubik,sans-serif';c.textAlign='center';
    for(const t of g.texts){c.globalAlpha=clamp(t.life/t.max,0,1);c.strokeStyle='#090d14';c.lineWidth=3.5;c.strokeText(t.text,t.x,t.y);c.fillStyle=t.color;c.fillText(t.text,t.x,t.y);}
    if(g.mode==='royale'){
      const st=g.storm;
      c.save();c.fillStyle='rgba(126,34,206,.34)';
      c.beginPath();c.rect(-600,-600,g.worldW+1200,g.worldH+1200);c.arc(st.x,st.y,st.r,0,Math.PI*2,true);c.fill('evenodd');
      c.strokeStyle='#d946ef';c.lineWidth=7;c.beginPath();c.arc(st.x,st.y,st.r,0,Math.PI*2);c.stroke();
      c.restore();
    }
    c.globalAlpha=1;c.restore();
    if(horrorMode || g.mapData.theme==='death_night'){
      const darkGrad = c.createRadialGradient(
        vw / 2, vh / 2,
        horrorMode ? 45 : 95,
        vw / 2, vh / 2,
        horrorMode ? Math.min(vw, vh) * 0.42 : Math.max(vw, vh) * 0.68
      );
      darkGrad.addColorStop(0, 'rgba(0,0,0,0)');
      darkGrad.addColorStop(0.65, horrorMode ? 'rgba(3,4,8,0.85)' : 'rgba(5,7,18,0.4)');
      darkGrad.addColorStop(1, horrorMode ? 'rgba(0,0,0,0.98)' : 'rgba(5,7,18,0.58)');
      c.fillStyle = darkGrad;
      c.fillRect(0, 0, vw, vh);
      if (horrorMode) {
        c.fillStyle = 'rgba(185,28,28,0.08)';
        c.fillRect(0, 0, vw, vh);
      }
    }
    if(!this.touch.enabled&&Settings.data.showMinimap)this.drawMinimap(c,vw,vh);
    if(!this.touch.enabled&&!g.isSpectator&&g.me&&!g.consoleOpen&&$('dropModal').classList.contains('hidden')&&$('settingsModal').classList.contains('hidden')&&!g.ended){
      const mx=this.mouse.x,my=this.mouse.y,sz=+Settings.data.crossSize||7,gap=(g.me.ads?3:5)+this.crossSpread;
      c.strokeStyle='#090d14';c.lineWidth=4;c.beginPath();c.moveTo(mx-gap-sz,my);c.lineTo(mx-gap,my);c.moveTo(mx+gap,my);c.lineTo(mx+gap+sz,my);c.moveTo(mx,my-gap-sz);c.lineTo(mx,my-gap);c.moveTo(mx,my+gap);c.lineTo(mx,my+gap+sz);c.stroke();
      c.strokeStyle=this.hitMarker>0?'#f5a623':(g.me.ads?'#38bdf8':Settings.data.crossColor||'#fff');c.lineWidth=2;c.stroke();
    }
  },
  drawMinimap(c,vw,vh){
    const g=this.game,mw=152,mh=106,mx=vw-mw-12,my=vh-mh-12,sx=mw/g.worldW,sy=mh/g.worldH;
    c.fillStyle='rgba(12,18,26,.88)';c.strokeStyle='#090d14';c.lineWidth=3;c.beginPath();c.roundRect(mx,my,mw,mh,10);c.fill();c.stroke();
    for(const z of g.zones){c.fillStyle=z.kind==='ice'?'rgba(125,211,252,.25)':z.kind==='pool'?'rgba(56,189,248,.35)':'rgba(34,197,94,.2)';c.fillRect(mx+z.x*sx,my+z.y*sy,z.w*sx,z.h*sy);}
    c.fillStyle='rgba(255,255,255,.22)';for(const r of g.obstacles)if(r.kind!=='bush')c.fillRect(mx+r.x*sx,my+r.y*sy,r.w*sx,r.h*sy);
    if(g.mode==='royale'){c.strokeStyle='#d946ef';c.lineWidth=1.5;c.beginPath();c.ellipse(mx+g.storm.x*sx,my+g.storm.y*sy,g.storm.r*sx,g.storm.r*sy,0,0,Math.PI*2);c.stroke();}
    if(g.mode==='koth'){c.fillStyle=g.cp.owner==='A'?'#22c55e':g.cp.owner==='B'?'#ef4444':'#f5a623';c.beginPath();c.arc(mx+g.cp.x*sx,my+g.cp.y*sy,5,0,Math.PI*2);c.fill();}
    for(const e of g.entities){if(!e.alive||(e.cloakTimer>0&&!e.isPlayer&&!g.isSpectator&&!(g.me&&this.sameTeam(e,g.me))))continue;c.fillStyle=e.isJugg?'#facc15':e.isPlayer?'#f5a623':(g.me&&this.sameTeam(e,g.me))?'#22c55e':'#ef4444';c.beginPath();c.arc(mx+e.x*sx,my+e.y*sy,e.isJugg?4.5:(e.isPlayer?4:(!e.isBot?3.5:2.5)),0,Math.PI*2);c.fill();}
    if(g.mode==='ctf'){for(const fk of['A','B']){const fl=g.flags[fk];c.fillStyle=fk==='A'?'#4ade80':'#f87171';c.strokeStyle='#090d14';c.lineWidth=1.5;c.fillRect(mx+fl.x*sx-3,my+fl.y*sy-3,6,6);c.strokeRect(mx+fl.x*sx-3,my+fl.y*sy-3,6,6);}}
  },

  renderHotbar(){
    const me=this.game?.me;if(!me)return;
    const mug=getMug(me.mugId);
    const tn=me.tauntId?getTaunt(me.tauntId):null;
    const wHtml=me.weapons.map((id,i)=>{const w=WEAPONS[id];return`<button class="wslot ${me.weapon===id?'active':''}" data-w="${id}" style="border-bottom-color:${RARITY[w.rarity].color};"><canvas width="80" height="48"></canvas><div><div class="wk">${i+1}</div><div class="wn">${esc(w.name)}</div></div></button>`;}).join('');
    const mHtml=`<button class="wslot mug-slot" data-mug="1" id="mugSlotBtn" style="border-bottom-color:${RARITY[mug.rarity].color};"><div class="mug-cd-fill" id="mugCdFill"></div><canvas width="56" height="56" data-mug-cv="${mug.id}"></canvas><div><div class="wk">3 • <span id="mugCdTxt">ГОТОВ</span></div><div class="wn">${esc(mug.name)}</div></div></button>`;
    const tHtml=`<button class="wslot taunt-slot" data-taunt="1" id="tauntSlotBtn" style="border-bottom-color:${tn?RARITY[tn.rarity].color:'#334155'};">${tn?`<canvas width="56" height="56" data-taunt-cv="${tn.id}"></canvas>`:''}<div><div class="wk">G</div><div class="wn">${tn?esc(tn.name):'Нет'}</div></div></button>`;
    $('hudHotbar').innerHTML=wHtml+mHtml+tHtml;
    $('hudHotbar').querySelectorAll('canvas[data-mug-cv]').forEach(cv=>{const cx=cv.getContext('2d');cx.save();cx.translate(28,30);drawMugShape(cx,cv.dataset.mugCv,.76);cx.restore();});
    $('hudHotbar').querySelectorAll('canvas[data-taunt-cv]').forEach(cv=>{const cx=cv.getContext('2d');cx.save();cx.translate(28,28);drawTauntShape(cx,cv.dataset.tauntCv,.9);cx.restore();});
    $('hudHotbar').querySelectorAll('button[data-w] canvas').forEach((cv,i)=>{const cx=cv.getContext('2d');cx.save();cx.translate(40,25);drawWeaponShape(cx,me.weapons[i],.76);cx.restore();});
    const cur=WEAPONS[me.weapon];$('tbAds').classList.toggle('hidden',!(cur?.hasAds||cur?.cloak));
  },
  setC(k,v,fn){if(this.hudCache[k]!==v){this.hudCache[k]=v;fn(v);}},
  updateHUD(){
    const g=this.game;if(!g)return;
    const gGoal=g.mode==='royale'?'Выжить':g.mode==='koth'?`До ${g.goal}с`:`До ${g.goal}`;
    this.setC('gl',gGoal,v=>{$('hudGoalTxt').textContent=v;});
    this.setC('sA',g.mode==='royale'?g.entities.filter(e=>e.alive).length:g.mode==='juggernaut'?(g.me?.kills||0):Math.floor(g.scoreA),v=>{$('hudScoreA').textContent=v;});
    this.setC('sB',g.mode==='royale'?(g.me?.kills||0):g.mode==='juggernaut'?g.entities.reduce((m,e)=>Math.max(m,e.kills),0):Math.floor(g.scoreB),v=>{$('hudScoreB').textContent=v;});
    this.setC('tm',`${String((Math.max(0,g.timeLeft)/60)|0).padStart(2,'0')}:${String(Math.max(0,Math.ceil(g.timeLeft))%60).padStart(2,'0')}`,v=>{$('hudTimer').textContent=v;});
    this.setC('hc',g.entities.filter(e=>!e.isBot).length,v=>{$('hudPlayersCount').textContent=`Игроки: ${v}`;});
    if(g.isSpectator)this.renderSpecBar();
    const me=g.me;if(!me)return;
    this.setC('hp',`${Math.ceil(me.hp)}|${Math.ceil(me.milkHp||0)}`,()=>{
      $('hudHp').innerHTML=me.milkHp>0?`${Math.ceil(me.hp)}<small style="color:#f8fafc;margin-left:3px;">+${Math.ceil(me.milkHp)}</small>`:`${Math.ceil(me.hp)}`;
      $('hudHpFill').style.width=`${clamp(me.hp/me.maxHp*100,0,100)}%`;
    });
    this.setC('sh',Math.ceil(me.shield),v=>{$('hudSh').textContent=v;});
    const mCd=me.mugCd||0,mMax=me.mugCdMax||20;
    this.setC('mcd',mCd>0?mCd.toFixed(1):'OK',()=>{
      const btn=$('mugSlotBtn'),txt=$('mugCdTxt'),fill=$('mugCdFill'),tb=$('tbMug');
      if(txt)txt.textContent=mCd>0?`${mCd.toFixed(1)}с`:'ГОТОВ';
      if(btn)btn.classList.toggle('on-cd',mCd>0);
      if(fill)fill.style.width=mCd>0?`${clamp(mCd/mMax*100,0,100)}%`:'0%';
      if(tb){tb.textContent=mCd>0?Math.ceil(mCd):'3';tb.style.opacity=mCd>0?'0.55':'1';}
    });
    this.setC('ta',me.tauntActive||'',v=>{
      $('tauntSlotBtn')?.classList.toggle('active-taunt',!!v);
    });
    const w=WEAPONS[me.weapon];
    if(w.cloak){this.setC('ab','ИНВИЗ',v=>{$('hudAbilLbl').textContent=v;});this.setC('dt',me.cloakTimer>0?`АКТИВ. ${me.cloakTimer.toFixed(1)}с`:me.cloakCd<=0?'ГОТОВ':`${me.cloakCd.toFixed(1)}с`,v=>{$('hudDashTxt').textContent=v;});this.setC('dp',Math.round(clamp(1-me.cloakCd/(w.cloakCdMax||12),0,1)*100),v=>{$('hudDashFill').style.width=`${v}%`;});}
    else{this.setC('ab','РЫВОК',v=>{$('hudAbilLbl').textContent=v;});this.setC('dt',me.slowed?'БЛОК.':me.dashCd<=0?'ГОТОВ':`${me.dashCd.toFixed(1)}с`,v=>{$('hudDashTxt').textContent=v;});this.setC('dp',me.slowed?0:Math.round(clamp(1-me.dashCd/(me.dashCdMax||2.2),0,1)*100),v=>{$('hudDashFill').style.width=`${v}%`;});}
    this.setC('am',me.reloadTimer>0?`ПЕРЕЗАР. ${me.reloadTimer.toFixed(1)}с`:`${me.ammo[w.id]??w.mag} / ${w.mag}`,v=>{$('hudAmmo').textContent=v;});
    const chgPct=w.bowCharge?me.bowCharge*100:w.spinUp?me.spinTime*100:w.chargeMode?((me.charging?me.chargeCount:me.burstLeft)/w.mag)*100:0;
    this.setC('chg',Math.round(chgPct),v=>{$('chargeWrap').classList.toggle('hidden',v<=1);$('chargeFill').style.width=`${clamp(v,0,100)}%`;});
    this.setC('ch',g.cheats,v=>{$('hudCheat').classList.toggle('hidden',!v);});
    const gumBoost=!!(w.spitGum&&g.entities.some(o=>o.alive&&o.id!==me.id&&!this.sameTeam(me,o)&&o.slowed));
    const cbKey=`${me.carBuff||''}:${me.carBuffT>0?me.carBuffT.toFixed(0):0}|${me.carDebuff||''}:${me.carDebuffT>0?me.carDebuffT.toFixed(0):0}`;
    this.setC('bf',`${me.slowed?1:0}|${me.cloakTimer>0?1:0}|${me.killBoost>0?1:0}|${gumBoost?1:0}|${me.onIce?1:0}|${me.isJugg?1:0}|${Math.ceil(me.milkHp||0)}|${me.lemBuff>0?me.lemBuff.toFixed(0):0}|${me.lemDebuff>0?me.lemDebuff.toFixed(0):0}|${cbKey}|${me.tauntActive||''}`,()=>{
      const b=[];
      if(me.tauntActive){const tm=getTaunt(me.tauntActive);b.push(`<span class="btag" style="background:${tm?.color||'#c084fc'};color:#090d14;">${esc(tm?.name||'ТАНЕЦ')} [G]</span>`);}
      if(me.isJugg)b.push('<span class="btag" style="background:#facc15;color:#090d14;">ДЖАГГЕРНАУТ</span>');
      if(me.milkHp>0)b.push(`<span class="btag" style="background:#f8fafc;color:#090d14;">МОЛОКО +${Math.ceil(me.milkHp)} (-10% УРОН)</span>`);
      if(me.lemBuff>0)b.push(`<span class="btag" style="background:#fde047;color:#090d14;">ЛИМОНАД +15% (${me.lemBuff.toFixed(0)}с)</span>`);
      if(me.lemDebuff>0)b.push(`<span class="btag" style="background:#f87171;color:#fff;">ОТКАТ -10% (${me.lemDebuff.toFixed(0)}с)</span>`);
      if(me.carBuff&&me.carBuffT>0){const l=me.carBuff==='spd'?'+22% СКОР.':me.carBuff==='dmg'?'+20% УРОН':'ЩИТ';b.push(`<span class="btag" style="background:#fb923c;color:#090d14;">КАРАМЕЛЬ: ${l} (${me.carBuffT.toFixed(0)}с)</span>`);}
      if(me.carDebuff&&me.carDebuffT>0){const l=me.carDebuff==='slow'?'-20% СКОР.':me.carDebuff==='weak'?'-15% УРОН':'+15% ПОЛУЧ. УРОН';b.push(`<span class="btag" style="background:#dc2626;color:#fff;">КАРАМЕЛЬ: ${l} (${me.carDebuffT.toFixed(0)}с)</span>`);}
      if(me.slowed)b.push('<span class="btag" style="background:#f43f5e;color:#fff;">ЖВАЧКА</span>');
      if(gumBoost)b.push('<span class="btag" style="background:#4ade80;color:#052e16;">ТЕМП +5%</span>');
      if(me.cloakTimer>0)b.push('<span class="btag" style="background:#64748b;color:#fff;">НЕВИДИМОСТЬ</span>');
      if(me.killBoost>0)b.push('<span class="btag">+10% СКОР.</span>');
      if(me.onIce)b.push('<span class="btag" style="background:#7dd3fc;color:#090d14;">ЛЁД</span>');
      $('hudBuffs').innerHTML=b.join('');
    });
  },
  renderScoreboard(){
    const g=this.game;if(!g)return;$('sbTitle').textContent=g.cfg.name;$('sbGoal').textContent=g.mode==='royale'?'Выжить':g.mode==='koth'?`Цель: ${g.goal}с`:`Цель: ${g.goal}`;
    $('sbBody').innerHTML=[...g.entities].sort((a,b)=>b.kills-a.kills).map(e=>`<tr class="${e.isPlayer?'me':''}"><td><span class="link-nick" data-sb-prof="${esc(e.nick)}">${e.clanTag?`[${esc(e.clanTag)}] `:''}${esc(e.nick)}</span> ${e.wp?'<span class="tag tag-wp">WP</span>':''}</td><td>${e.isPlayer?'<span class="tag tag-me">ВЫ</span>':e.isBot?'<span class="tag tag-bot">БОТ</span>':'<span class="tag tag-live">ИГРОК</span>'}</td><td style="color:${e.isJugg?'#facc15':g.mode==='royale'?'var(--amber)':e.team==='A'?'#4ade80':'#f87171'};">${e.isJugg?'ДЖАГ':g.mode==='royale'?'КБ':e.team}</td><td><b>${e.kills}</b></td><td>${e.deaths}</td><td style="text-align:right;">${!e.isBot&&!e.isPlayer?`<button class="btn btn-slate btn-xs" data-sb-prof="${esc(e.nick)}">Профиль</button>`:''}</td></tr>`).join('');
    $('sbBody').onclick=e=>{const p=e.target.closest('[data-sb-prof]');if(p){this.sbPinned=false;$('scoreboard').classList.add('hidden');UI.openPlayerProfile(p.dataset.sbProf);}};
  },
  loop(ts){
    const dt=Math.min(.05,(ts-this.lastTs)/1000);this.lastTs=ts;this.accum+=dt;
    if(Settings.data.showFps){this.fpsFrames++;this.fpsAcc+=dt;if(this.fpsAcc>=.45){$('hudFps').textContent=`${Math.round(this.fpsFrames/this.fpsAcc)} FPS`;this.fpsFrames=0;this.fpsAcc=0;}}
    let steps=0;while(this.accum>=FIXED_DT&&steps<4){if(this.game?.isClient)this.stepClient(FIXED_DT);else this.stepHost(FIXED_DT);this.accum-=FIXED_DT;steps++;}
    this.render();if(this.game)this.raf=requestAnimationFrame(t=>this.loop(t));
  }
};

/* ==================== CONSOLE (ТОЛЬКО ДЛЯ СВОИХ КОМНАТ) ==================== */
const Console = {
  cmds:['drop','cheat','bots_add','bomb','give','title','speed','help','clear'],
  init(){
    $('closeConBtn').onclick=()=>this.toggle(false);
    $('conQuickBar').onclick=e=>{const b=e.target.closest('.cq');if(b){$('consoleInput').value=b.dataset.cmd;$('consoleInput').focus();}};
    $('consoleInput').addEventListener('keydown',e=>{
      if(e.key==='Enter'){
        e.preventDefault();
        const v=$('consoleInput').value;
        $('consoleInput').value='';
        if(DevConsole.isOpen){DevConsole.exec(v);}
        else if(Engine.game){this.exec(v);}
      }
      else if(e.key==='Tab'){
        e.preventDefault();
        const pool = DevConsole.isOpen ? ['give @a ','give @me ','horror','bots_add ','cheat','help'] : this.cmds;
        const m=pool.find(c=>c.startsWith($('consoleInput').value.trim().toLowerCase()));
        if(m)$('consoleInput').value=m;
      }
      else if(e.key==='Escape'){
        if(DevConsole.isOpen)DevConsole.toggle(false);
        else this.toggle(false);
      }
    });
  },
  toggle(force){const g=Engine.game;if(!g||g.official||!g.isHost)return toast('Консоль недоступна в официальном матчмейкинге','error');const o=typeof force==='boolean'?force:!g.consoleOpen;g.consoleOpen=o;$('devConsole').classList.toggle('hidden',!o);if(o){Engine.mouse.down=false;setTimeout(()=>$('consoleInput').focus(),15);}},
  log(m,cls='info'){const d=document.createElement('div');d.className='clog '+cls;d.textContent=m;$('consoleLog').appendChild(d);$('consoleLog').scrollTop=$('consoleLog').scrollHeight;},
  exec(raw){
    const g=Engine.game,line=raw.trim();if(!g||!line)return;this.log('> '+line,'cmd');const[c0,...args]=line.split(/\s+/),cmd=c0.toLowerCase();
    if(cmd==='help'){this.log('drop [id] | cheat | bots_add [n] | bomb | give @me [weapon/mug/taunt] | title [txt] | speed [x]','ok');this.log('Оружие: '+Object.keys(WEAPONS).join(', '));this.log('Кружки: '+MUG_IDS.join(', '));this.log('Насмешки: '+TAUNT_IDS.join(', '));this.log('Кейсы: '+CASE_IDS.join(', '));return;}
    if(cmd==='clear'){$('consoleLog').innerHTML='';return;}
    if(cmd==='drop'){this.toggle(false);Engine.triggerDropNow(args[0]?.toLowerCase()||null,true);return;}
    if(cmd==='cheat'){g.cheats=!g.cheats;this.log(`Читы ${g.cheats?'ВКЛ':'ВЫКЛ'}`,'ok');return;}
    if(cmd==='bots_add'){for(let i=0;i<clamp(+args[0]||1,1,16);i++)Engine.spawnBot();return;}
    if(cmd==='bomb'){Engine.dropBomb(Engine.mouse.wx||g.me.x,Engine.mouse.wy||g.me.y);return;}
    if(cmd==='give'){
      const wid=(args[1]||args[0]||'').toLowerCase();
      if(MUGS[wid]){g.me.mugId=wid;g.me.mugCd=0;Engine._metaDirty=true;Engine.renderHotbar();this.log(`Выдана кружка: ${MUGS[wid].name}`,'ok');return;}
      if(TAUNTS[wid]){g.me.tauntId=wid;Engine._metaDirty=true;Engine.renderHotbar();this.log(`Выдана насмешка: ${TAUNTS[wid].name} [G]`,'ok');return;}
      if(!WEAPONS[wid])return this.log('Неверный ID оружия, кружки или насмешки','err');
      const s=WEAPONS[wid].slot==='shotgun'?1:0;g.me.weapons[s]=wid;g.me.ammo[wid]=WEAPONS[wid].mag;g.me.weapon=wid;PlayerSys.syncMaxHp(g.me);Engine.renderHotbar();this.log(`Выдано: ${WEAPONS[wid].name}`,'ok');return;
    }
    if(cmd==='title'){Engine.showTitle(args.join(' '),3);return;}
    if(cmd==='speed'){g.speedMult=clamp(parseFloat(args[0])||1,.3,3.5);return;}
    this.log('Неизвестная команда. Введи help.','err');
  }
};

/* ==================== ЗАПУСК ==================== */
(async () => {
  DB.init();
  UI.init();
  Engine.init();
  Net.init();
  if (DB.enabled) {
    const u = await DB.restoreSession();
    if (u) { Store.user = u; UI.enterLobby(); return; }
  }
  const saved = localStorage.getItem(STORE_SES);
  if (saved && Store.all()[saved]) { Store.user = Store.ensureShape(Store.all()[saved]); UI.enterLobby(); }
})();
const DevConsole = {
  isOpen: false,
  log(msg, cls = 'info') {
    const l = $('consoleLog');
    if (!l) return;
    const d = document.createElement('div');
    d.className = 'clog ' + cls;
    d.textContent = msg;
    l.appendChild(d);
    l.scrollTop = l.scrollHeight;
  },

  toggle(force) {
    if (!isCreator()) return;
    this.isOpen = typeof force === 'boolean' ? force : !this.isOpen;
    $('devConsole').classList.toggle('hidden', !this.isOpen);
    if (this.isOpen) {
      $('devConsole').querySelector('.con-head span').textContent = '★ DEV MASTER CONSOLE [ROOT ACCESS] ★';
      $('consoleInput').placeholder = 'give @a [item] | horror | bots_add | title';
      setTimeout(() => $('consoleInput').focus(), 15);
      AudioFX.drop();
      this.log('Авторизован создатель: ' + Store.user.nick, 'ok');
    }
  },

  exec(line) {
    const raw = line.trim();
    if (!raw) return;
    this.log('> ' + raw, 'cmd');
    const [c0, p1, ...rest] = raw.split(/\s+/);
    const cmd = c0.toLowerCase();

    if (cmd === 'give') {
      const target = (p1 || '').toLowerCase();
      const itemId = (rest[0] || '').toLowerCase();

      let itemKind = null;
      if (WEAPONS[itemId]) itemKind = 'weapon';
      else if (MUGS[itemId]) itemKind = 'mug';
      else if (TAUNTS[itemId]) itemKind = 'taunt';
      else if (SKINS.some(s => s.id === itemId)) itemKind = 'skin';
      else if (CASES[itemId]) itemKind = 'case';

      if (!itemKind) {
        this.log(`Неизвестный предмет: "${itemId}".`, 'err');
        return;
      }

      if (target === '@a' || target === 'all') {
        Store.addItem(itemKind, itemId);
        Net.sendLobby({ type: 'dev_gift_all', kind: itemKind, id: itemId, from: Store.user.nick });
        UI.refreshHud();
        if (UI.currentTab === 'inv') UI.renderBackpack();
        this.log(`Предмет [${itemId}] отправлен всем!`, 'ok');
        return;
      }

      if (target === '@me' || target === Store.user.nick.toLowerCase()) {
        const res = Store.addItem(itemKind, itemId);
        if (res.full) this.log('Рюкзак полон (50/50)!', 'err');
        else {
          this.log(`Выдано себе в слот #${res.slot + 1}: ${itemId}`, 'ok');
          UI.refreshHud();
          if (UI.currentTab === 'inv') UI.renderBackpack();
        }
        return;
      }

      Net.sendLobby({ type: 'dev_gift_target', to: target, kind: itemKind, id: itemId, from: Store.user.nick });
      Net.sendRoom({
        kind: 'ev',
        payload: { kind: 'dev_gift_target', to: target, itemKind, itemId, from: Store.user.nick }
      });
      this.log(`Предмет [${itemId}] отправлен игроку ${target}!`, 'ok');
      return;
    }

    if (cmd === 'horror') {
      horrorMode = !horrorMode;
      Net.sendLobby({ type: 'dev_horror_toggle', active: horrorMode });
      if (Engine.game) {
        Net.broadcastEvent({ kind: 'horror_state', active: horrorMode });
        Engine.showTitle(horrorMode ? '☠ ВНИМАНИЕ: ХОРРОР РЕЖИМ ☠' : 'ХОРРОР РЕЖИМ ВЫКЛЮЧЕН', 3);
      }
      AudioFX.boom();
      this.log('Хоррор-режим: ' + (horrorMode ? 'АКТИВИРОВАН' : 'ОТКЛЮЧЕН'), horrorMode ? 'warn' : 'ok');
      return;
    }

    Console.exec(raw);
  }
};
