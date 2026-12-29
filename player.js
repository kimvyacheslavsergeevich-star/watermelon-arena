/* ==================== PLAYER.JS ====================
 * Хранит:
 *  - общие утилиты, константы редкости/рангов/оружия/кружек/насмешек/скинов/кейсов
 *  - MODE_META для режимов (koth, royale, juggernaut, ctf)
 *  - Settings (громкость, цвет/размер прицела, FPS, миникарта)
 *  - Store (аккаунты, 50-слотовый рюкзак TF2, WP, еженедельный дроп, кланы)
 *  - PlayerSys (создание сущностей, HP, Джаггернаут, кружки, насмешки, рывок, перезарядка, управление и расчёт урона)
 */
'use strict';

const STORE_ACC = 'wa_accounts_v2';
const STORE_SES = 'wa_session_v2';
const STORE_MAPS = 'wa_custom_maps_v2';
const STORE_KNOWN = 'wa_known_players_v3';
const STORE_CLANS = 'wa_clans_v1';
const STORE_SET = 'wa_settings_v1';
const BACKPACK_SLOTS = 50;

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rand = (a, b) => a + Math.random() * (b - a);
const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
const swapPop = (arr, i) => { arr[i] = arr[arr.length - 1]; arr.pop(); };
const uid = () => 'i_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const makeCode = n => { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < n; i++) s += c[(Math.random() * c.length) | 0]; return s; };
const weekKey = () => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()+4-(d.getDay()||7)); const y = new Date(d.getFullYear(),0,1); return `${d.getFullYear()}-W${Math.ceil((((d-y)/864e5)+1)/7)}`; };
const angleDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return Math.abs(d); };

const RARITY = {
  common:     { label:'Базовый',       order:0, color:'#94a3b8' },
  milspec:    { label:'Армейский',     order:1, color:'#4b69ff' },
  restricted: { label:'Запрещённый',   order:2, color:'#8847ff' },
  classified: { label:'Засекреченный', order:3, color:'#d32ce6' },
  covert:     { label:'Тайный',        order:4, color:'#eb4b4b' }
};

const WEAPONS = {
  pistol:          { id:'pistol', slot:'pistol', name:'Пистолет', short:'П', rarity:'common', starter:true, dmg:20, rate:.24, speed:740, spread:.04, pellets:1, mag:12, reload:.9, r:4.5, color:'#e2e8f0', desc:'Надёжный стартовый пистолет.', specs:[['Урон','20','neu'],['Магазин','12','neu']] },
  quick_pistol:    { id:'quick_pistol', slot:'pistol', name:'Окрылённый', short:'П', rarity:'restricted', dmg:16, rate:.228, speed:814, spread:.055, pellets:1, mag:12, reload:.85, r:4.5, color:'#38bdf8', dashCdMult:.5, dashDistMult:1.15, vulnMult:1.1, desc:'Быстрые рывки и лёгкие пули.', specs:[['КД рывка','-50%','pos'],['Дальн. рывка','+15%','pos'],['Скорость стрельбы','+5%','pos'],['Скор. пуль','+10%','pos'],['Урон','-20%','neg'],['Получ. урон','+10%','neg']] },
  sniper_pistol:   { id:'sniper_pistol', slot:'pistol', name:'Снайпистолет', short:'П', rarity:'classified', dmg:20, rate:.42, speed:920, spread:.012, pellets:1, mag:1, reload:1.15, r:5, color:'#f5a623', hasAds:true, distanceScale:true, hipfireMult:.85, desc:'ПКМ включает зум с лазером. 1 патрон — чем дольше полёт, тем сильнее удар.', specs:[['Прицел','ПКМ + лазер','pos'],['Урон от дальности','до ×2.9','pos'],['Магазин','1 (-7)','neg'],['Без прицела','-15%','neg']] },
  crossbow:        { id:'crossbow', slot:'pistol', name:'Арбалет', short:'П', rarity:'classified', dmg:58, rate:.35, speed:814, spread:.01, pellets:1, mag:6, reload:1.05, r:5.2, color:'#fde68a', bowCharge:true, killSpeedBoost:true, desc:'Зажми ЛКМ для натяжения (фулл заряд — 58 урона). После убийства +10% скорости на 3 сек.', specs:[['Зарядка','до 58 урона','neu'],['После фрага','+10% скор. (3с)','pos'],['Скорость патрона','+10%','pos']] },
  minigun:         { id:'minigun', slot:'pistol', name:'Миниган', short:'П', rarity:'covert', dmg:15.3, rate:.133, speed:1110, spread:.12, pellets:1, mag:45, reload:1.9, r:4.2, color:'#fb923c', spinUp:true, moveMult:.8, desc:'Перед стрельбой раскручивает стволы. Огромный темп, но медленное движение.', specs:[['Скорость стрельбы','+80%','pos'],['Скорость снарядов','+50%','pos'],['Раскрутка','Перед огнём','neu'],['Урон','-23%','neg'],['Скорость игрока','-20%','neg']] },
  melon_spit:      { id:'melon_spit', slot:'pistol', name:'Арбузный Плевок', short:'П', rarity:'restricted', dmg:19, rate:.267, speed:700, spread:.05, pellets:1, mag:12, reload:.95, r:5, color:'#4ade80', spitGum:true, moveMult:1.05, author:'Сделано Vibeux', desc:'Стреляет арбузной жвачкой (лужа 3с, макс. 10) — враги замедляются, но получают +5% сопротивления урону.', specs:[['Сделано','Vibeux','pos'],['Жвачка','Замедление, 3с (макс. 10)','pos'],['Скорость игрока','+5%','pos'],['Темп (враг в плевке)','+5%','pos'],['Базовая стрельба','-10%','neg'],['Сопрот. врага в луже','+5%','neg']] },
  ricochet:        { id:'ricochet', slot:'pistol', name:'Рикошет', short:'П', rarity:'restricted', dmg:20, rate:.218, speed:760, spread:.042, pellets:1, mag:10, reload:.95, r:4.8, color:'#c084fc', bounces:3, bounceDmgMult:1.25, maxHpMult:.85, desc:'Снаряды отскакивают до 3 раз и после каждого отскока усиливаются на +25%.', specs:[['Рикошеты','до 3 (+25% урона/отскок)','pos'],['Скорость стрельбы','+10%','pos'],['Точность','-5%','neg'],['Макс. HP','-15% (85)','neg']] },
  shotgun:         { id:'shotgun', slot:'shotgun', name:'Дробовик', short:'Д', rarity:'common', starter:true, dmg:13, rate:.68, speed:620, spread:.34, pellets:6, mag:8, reload:1.25, r:4.2, color:'#fbbf24', desc:'Стартовый дробовик для ближнего боя.', specs:[['Урон','13 × 6','neu'],['Магазин','8','neu']] },
  panic_attack:    { id:'panic_attack', slot:'shotgun', name:'Паническая Атака', short:'Д', rarity:'restricted', dmg:11.7, rate:.09, speed:650, spread:.40, pellets:6, mag:9, reload:1.25, r:4.2, color:'#fb923c', chargeMode:true, desc:'Зажми для зарядки залпа, отпусти — очередь вылетит разом!', specs:[['Магазин','+15% (9)','pos'],['Механика','Зажми → залп','pos'],['Урон','-10%','neg']] },
  paradox_shotgun: { id:'paradox_shotgun', slot:'shotgun', name:'Временной Парадокс', short:'Д', rarity:'covert', dmg:10.5, rate:.72, speed:640, spread:.30, pellets:6, mag:8, reload:1.3, r:4.6, color:'#22d3ee', boomerang:true, returnAt:.54, desc:'Пули летят на полную дальность дробовика и возвращаются как бумеранг.', specs:[['Возврат пуль','Бумеранг','pos'],['Дальность','Как у дробовиков','pos'],['Урон','-20%','neg']] },
  silencer:        { id:'silencer', slot:'shotgun', name:'Усмиритель', short:'Д', rarity:'classified', dmg:13, rate:.72, speed:630, spread:.32, pellets:6, mag:8, reload:1.2, r:4.2, color:'#94a3b8', cloak:true, cloakCdMax:12, frontMult:.75, desc:'ПКМ включает/выключает невидимость (3с, КД 12с). В спину убивает с одного удара!', specs:[['ПКМ Инвиз (вкл/выкл)','3с • КД 12с','pos'],['Удар в спину','Ваншот','pos'],['Урон в лицо','-25%','neg']] },
  rapid_shotgun:   { id:'rapid_shotgun', slot:'shotgun', name:'Скорострел', short:'Д', rarity:'restricted', dmg:13, rate:.648, speed:630, spread:.38, pellets:7, mag:8, reload:1.2, r:4.2, color:'#facc15', moveMult:1.1, vulnMult:1.15, desc:'Повышенная плотность дроби и скорость бега ценой уязвимости.', specs:[['Снаряды','+15% (7 шт.)','pos'],['Скорость стрельбы','+5%','pos'],['Скорость игрока','+10%','pos'],['Получ. урон','+15%','neg']] }
};

const SKINS = [
  { id:'rind',          name:'Кожура арбуза',       short:'С', rarity:'common',     starter:true,     rind:'#26b057', stripe:'#0e5a28', flesh:'#e13a5a' },
  { id:'golden_rind',   name:'Позолоченная Кожура', short:'С', rarity:'covert',     wpExclusive:true, rind:'#f5b700', stripe:'#9a6500', flesh:'#fff3b0' },
  { id:'bluish_blue',   name:'Синевато-Синий',      short:'С', rarity:'milspec',    rind:'#2f6fe4', stripe:'#12337d', flesh:'#38bdf8' },
  { id:'orange',        name:'Апельсинный',         short:'С', rarity:'milspec',    rind:'#f97316', stripe:'#9a3412', flesh:'#fde047' },
  { id:'frost_ice',     name:'Морозный Лёд',        short:'С', rarity:'restricted', rind:'#7dd3fc', stripe:'#0284c7', flesh:'#e0f2fe' },
  { id:'british_grey',  name:'Британский-Серый',    short:'С', rarity:'restricted', rind:'#64748b', stripe:'#1e293b', flesh:'#cbd5e1' },
  { id:'bright_white',  name:'Светло-Белый',        short:'С', rarity:'restricted', rind:'#f1f5f9', stripe:'#94a3b8', flesh:'#ef4444' },
  { id:'aqua_splash',   name:'Аквавсплеск',         short:'С', rarity:'classified', rind:'#06b6d4', stripe:'#0e7490', flesh:'#fde047' },
  { id:'aurora_purple', name:'Фиолетово-авроровый', short:'С', rarity:'classified', rind:'#8b4dff', stripe:'#2e1065', flesh:'#2dd4bf' },
  { id:'blood_red',     name:'Кроваво-красный',     short:'С', rarity:'covert',     rind:'#b91c1c', stripe:'#450a0a', flesh:'#fb7185' },
  { id:'dark_black',    name:'Тёмно-Чёрный',        short:'С', rarity:'covert',     rind:'#1e242c', stripe:'#090b0f', flesh:'#f5a623' },
  { id:'wmtv_neon',     name:'WMTV Киберспорт',     short:'С', rarity:'covert',     rind:'#1e1b4b', stripe:'#6366f1', flesh:'#22d3ee' }
];

const MUGS = {
  milk: {
    id:'milk', name:'Молоко', short:'К', rarity:'milspec', starter:true, color:'#f8fafc', cd:20,
    desc:'Даёт +100 врем. HP (убывают по -5 каждые 0.3с), но ваш урон -10% на время действия. КД 20с.',
    specs:[['Бонус HP','+100 (по -5 / 0.3с)','pos'],['Урон во время баффа','-10%','neg'],['Перезарядка','20с','neu']]
  },
  lemonade: {
    id:'lemonade', name:'Лимонад', short:'К', rarity:'restricted', color:'#fde047', cd:15,
    desc:'Ускоряет на +15% на 6с, затем замедляет на -10% на 5с. КД 15с.',
    specs:[['Скорость (6с)','+15%','pos'],['Откат после (5с)','-10% скор.','neg'],['Перезарядка','15с','neu']]
  },
  caramel_melon: {
    id:'caramel_melon', name:'Карамельный Арбуз', short:'К', rarity:'classified', color:'#fb923c', cdMin:10, cdMax:20,
    desc:'Даёт случайный бафф на 5с, а после него — случайный дебафф на 4с. КД 10–20с.',
    specs:[['Эффект (5с)','Случ. бафф','pos'],['Откат (4с)','Случ. дебафф','neg'],['Перезарядка','10–20с','neu']]
  }
};

const TAUNTS = {
  evil_laugh: {
    id:'evil_laugh', name:'Злобный смешок', short:'Н', rarity:'restricted', color:'#f87171',
    dur:2.6, loop:false, move:false,
    desc:'Указывает вперёд и заливается злобным хохотом.',
    specs:[['Тип','Обычная (2.6с)','neu'],['Движение','Нет','neg'],['Источник','Пушки и Кружки #1','pos']]
  },
  l_loser: {
    id:'l_loser', name:'Л-узер', short:'Н', rarity:'restricted', color:'#a855f7',
    dur:2.8, loop:false, move:false,
    desc:'Легендарный жест буквой L над головой.',
    specs:[['Тип','Обычная (2.8с)','neu'],['Движение','Нет','neg'],['Источник','Пушки и Кружки #2','pos']]
  },
  sane_refusal: {
    id:'sane_refusal', name:'Здравый Отказ', short:'Н', rarity:'milspec', color:'#94a3b8',
    dur:2.4, loop:false, move:false,
    desc:'Уверенно качает головой и показывает «нет».',
    specs:[['Тип','Обычная (2.4с)','neu'],['Движение','Нет','neg'],['Источник','Кейс «Насмешки»','pos']]
  },
  sad_melon: {
    id:'sad_melon', name:'Печальный Арбуз', short:'Н', rarity:'milspec', color:'#38bdf8',
    dur:3.0, loop:false, move:false,
    desc:'Тяжело вздыхает под маленькой дождевой тучкой.',
    specs:[['Тип','Обычная (3.0с)','neu'],['Движение','Нет','neg'],['Источник','Кейс «Насмешки»','pos']]
  },
  crit_cringe: {
    id:'crit_cringe', name:'Критический Кринж', short:'Н', rarity:'classified', color:'#facc15',
    dur:2.6, loop:false, move:false,
    desc:'Неловкий фейспалм критического уровня!',
    specs:[['Тип','Обычная (2.6с)','neu'],['Движение','Нет','neg'],['Источник','Кейс «Насмешки»','pos']]
  },
  aerobics: {
    id:'aerobics', name:'Аеробика', short:'Н', rarity:'classified', color:'#4ade80',
    dur:0, loop:true, move:false,
    desc:'Бесконечная разминка. Нажми G или Пробел, чтобы остановиться.',
    specs:[['Тип','Бесконечная','pos'],['Движение','Нет','neg'],['Источник','Кейс «Насмешки»','pos']]
  },
  squat_dance: {
    id:'squat_dance', name:'Вприсядку', short:'Н', rarity:'covert', color:'#fb923c',
    dur:0, loop:true, move:true, moveMult:0.55,
    desc:'Задорный танец вприсядку! Можно медленно ходить.',
    specs:[['Тип','Бесконечная','pos'],['Движение','Да (55%)','pos'],['Источник','Кейс «Насмешки»','pos']]
  },
  conga: {
    id:'conga', name:'Конга', short:'Н', rarity:'covert', color:'#22d3ee',
    dur:0, loop:true, move:true, moveMult:0.55,
    desc:'Ритмичная конга с конфетти и нотами! Можно двигаться.',
    specs:[['Тип','Бесконечная','pos'],['Движение','Да (55%)','pos'],['Источник','Кейс «Насмешки»','pos']]
  }
};

const CASES = {
  case_freezer:     { id:'case_freezer',     name:'Кейс «Морозилка»',         short:'К', rarity:'restricted', color:'#38bdf8', pool:[['skin','frost_ice'],['skin','bright_white'],['weapon','crossbow'],['weapon','silencer'],['skin','bluish_blue']] },
  case_wmtv:        { id:'case_wmtv',        name:'Кейс «WMTV»',              short:'К', rarity:'classified', color:'#a855f7', pool:[['skin','wmtv_neon'],['skin','aurora_purple'],['weapon','ricochet'],['weapon','paradox_shotgun'],['weapon','minigun']] },
  case_tasty:       { id:'case_tasty',       name:'Кейс «Вкусный Арбуз»',     short:'К', rarity:'milspec',    color:'#4ade80', pool:[['weapon','melon_spit'],['skin','orange'],['weapon','panic_attack'],['weapon','rapid_shotgun'],['skin','blood_red']] },
  case_waterpark:   { id:'case_waterpark',   name:'Кейс «Аквапарк»',          short:'К', rarity:'restricted', color:'#22d3ee', pool:[['skin','aqua_splash'],['weapon','quick_pistol'],['weapon','sniper_pistol'],['skin','bluish_blue'],['skin','dark_black']] },
  case_guns_mugs_1: { id:'case_guns_mugs_1', name:'Кейс «Пушки и Кружки #1»', short:'К', rarity:'restricted', color:'#f97316', pool:[['taunt','evil_laugh'],['weapon','quick_pistol'],['weapon','melon_spit'],['mug','lemonade'],['weapon','rapid_shotgun']] },
  case_guns_mugs_2: { id:'case_guns_mugs_2', name:'Кейс «Пушки и Кружки #2»', short:'К', rarity:'classified', color:'#ec4899', pool:[['taunt','l_loser'],['weapon','sniper_pistol'],['weapon','crossbow'],['mug','caramel_melon'],['weapon','ricochet']] },
  case_taunts:      { id:'case_taunts',      name:'Кейс «Насмешки»',          short:'К', rarity:'classified', color:'#facc15', pool:[['taunt','sane_refusal'],['taunt','sad_melon'],['taunt','crit_cringe'],['taunt','aerobics'],['taunt','squat_dance'],['taunt','conga']] }
};

const CASE_IDS = Object.keys(CASES);
const MUG_IDS = Object.keys(MUGS);
const TAUNT_IDS = Object.keys(TAUNTS);
const DROP_MUGS = MUG_IDS.filter(id => !MUGS[id].starter);
const DROP_WEAPONS = Object.keys(WEAPONS).filter(id => !WEAPONS[id].starter);
const DROP_SKINS = SKINS.filter(s => !s.starter && !s.wpExclusive).map(s => s.id);
const SALVAGE_VAL = { common:0, milspec:80, restricted:150, classified:320, covert:600 };

const RANKS = [
  { name:'Бронза',  min:0,    color:'#d99a62' },
  { name:'Серебро', min:950,  color:'#cbd5e1' },
  { name:'Золото',  min:1150, color:'#facc15' },
  { name:'Платина', min:1400, color:'#38bdf8' },
  { name:'Алмаз',   min:1700, color:'#a78bfa' },
  { name:'Элита',   min:2050, color:'#ef4444' }
];
const MODE_META = {
  koth:       { name:'Царь горы',         desc:'5v5 • Удерживай точку в центре',      cls:'tag-comp',   badge:'KOTH' },
  royale:     { name:'Королевская битва', desc:'FFA • Ядовитая зона, 1 жизнь',        cls:'tag-dm',     badge:'КБ' },
  juggernaut: { name:'Джаггернаут',       desc:'1 vs Все • Одолей супер-арбуз',       cls:'tag-casual', badge:'ДЖАГ' },
  ctf:        { name:'Захват Корок',      desc:'5v5 • Режим дня: тащи корку на базу', cls:'tag-live',   badge:'CTF' }
};

const getSkin = id => SKINS.find(s => s.id === id) || SKINS[0];
const getMug = id => MUGS[id] || MUGS.milk;
const getTaunt = id => TAUNTS[id] || null;
const getItemMeta = it => !it ? null
  : it.kind === 'weapon' ? WEAPONS[it.id]
  : it.kind === 'mug' ? MUGS[it.id]
  : it.kind === 'taunt' ? TAUNTS[it.id]
  : it.kind === 'case' ? CASES[it.id]
  : getSkin(it.id);
const getRank = elo => { let r = RANKS[0]; for (const k of RANKS) if (elo >= k.min) r = k; return r; };
const getNextRank = elo => { for (const k of RANKS) if (elo < k.min) return k; return null; };
const isWpActive = u => !!(u && u.wpUntil > Date.now());
const rollDropSec = u => isWpActive(u) ? Math.round(rand(900, 1500)) : Math.round(rand(600, 1800));

/* ==================== SETTINGS ==================== */
const Settings = {
  data: { muted:false, crossColor:'#ffffff', crossSize:7, showFps:false, showMinimap:true },
  load() {
    try { const s = JSON.parse(localStorage.getItem(STORE_SET) || '{}'); this.data = { ...this.data, ...s }; } catch {}
    return this.data;
  },
  save(patch = {}) {
    this.data = { ...this.data, ...patch };
    localStorage.setItem(STORE_SET, JSON.stringify(this.data));
  }
};
Settings.load();

/* ==================== STORE ==================== */
const Store = {
  user: null,
  all() { try { return JSON.parse(localStorage.getItem(STORE_ACC) || '{}'); } catch { return {}; } },
  save(m) { localStorage.setItem(STORE_ACC, JSON.stringify(m)); },
  known() { try { return JSON.parse(localStorage.getItem(STORE_KNOWN) || '{}'); } catch { return {}; } },
  clans() { try { return JSON.parse(localStorage.getItem(STORE_CLANS) || '{}'); } catch { return {}; } },
  saveClans(c) { localStorage.setItem(STORE_CLANS, JSON.stringify(c)); },
  recordKnown(p) {
    if (!p?.nick) return;
    const k = this.known(), key = p.nick.toLowerCase();
    k[key] = { nick:p.nick, elo:p.elo??k[key]?.elo??1000, wins:p.wins??k[key]?.wins??0, losses:p.losses??k[key]?.losses??0, kills:p.kills??k[key]?.kills??0, deaths:p.deaths??k[key]?.deaths??0, matches:p.matches??k[key]?.matches??0, skin:p.skin||k[key]?.skin||'rind', code:p.code||k[key]?.code||'', bio:p.bio??k[key]?.bio??'', clanTag:p.clanTag??k[key]?.clanTag??'', wp:!!(p.wp??k[key]?.wp), history:p.history||k[key]?.history||[] };
    localStorage.setItem(STORE_KNOWN, JSON.stringify(k));
  },
  hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); },
  emptyBP() { return Array(BACKPACK_SLOTS).fill(null); },
  makeWeekly() { return { week:weekKey(), goal:Math.floor(rand(3, 7)), progress:0, claimed:false }; },
  make(nick, pass) {
    const bp = this.emptyBP(), pU = uid(), sU = uid(), skU = uid(), mU = uid();
    bp[0] = { uid:pU, kind:'weapon', id:'pistol' };
    bp[1] = { uid:sU, kind:'weapon', id:'shotgun' };
    bp[2] = { uid:skU, kind:'skin', id:'rind' };
    bp[3] = { uid:mU, kind:'mug', id:'milk' };
    return { nick, passHash:this.hash(pass), code:'#'+Math.floor(1000+Math.random()*9000), bio:'', clanId:null, elo:1000, slices:0, wpUntil:0, usedCodes:[], creatorCode:'', backpackMax:BACKPACK_SLOTS, backpack:bp, equipped:{pistol:pU,shotgun:sU,skin:skU,mug:mU,taunt:null}, friends:[], pendingIn:[], pendingOut:[], weekly:this.makeWeekly(), dropSecLeft:1200, unseenDrops:0, stats:{kills:0,deaths:0,wins:0,losses:0,matches:0}, history:[] };
  },
  ensureShape(u) {
    u.code ||= '#' + Math.floor(1000 + Math.random() * 9000);
    u.bio ||= ''; u.clanId = u.clanId || null;
    if (typeof u.slices !== 'number') u.slices = u.coins || 0;
    u.wpUntil ||= 0; u.usedCodes ||= []; u.creatorCode ||= '';
    u.friends ||= []; u.pendingIn ||= []; u.pendingOut ||= [];
    if (!u.weekly || u.weekly.week !== weekKey()) u.weekly = this.makeWeekly();
    u.unseenDrops ||= 0; u.stats ||= { kills:0, deaths:0, wins:0, losses:0, matches:0 }; u.history ||= [];
    if (typeof u.dropSecLeft !== 'number' || isNaN(u.dropSecLeft)) u.dropSecLeft = rollDropSec(u);
    if (!Array.isArray(u.backpack)) {
      const bp = this.emptyBP(); let idx = 0;
      const eq = { pistol:null, shotgun:null, skin:null, mug:null, taunt:null };
      for (const [wid, qty] of Object.entries(u.inv?.weapons || { pistol:1, shotgun:1 })) {
        if (!WEAPONS[wid]) continue;
        for (let i = 0; i < qty && idx < BACKPACK_SLOTS; i++) { const id = uid(); bp[idx++] = { uid:id, kind:'weapon', id:wid }; if ((u.loadout||{})[WEAPONS[wid].slot] === wid && !eq[WEAPONS[wid].slot]) eq[WEAPONS[wid].slot] = id; }
      }
      for (const [sid, qty] of Object.entries(u.inv?.skins || { rind:1 })) {
        if (!SKINS.some(s => s.id === sid)) continue;
        for (let i = 0; i < qty && idx < BACKPACK_SLOTS; i++) { const id = uid(); bp[idx++] = { uid:id, kind:'skin', id:sid }; if ((u.loadout||{}).skin === sid && !eq.skin) eq.skin = id; }
      }
      u.backpack = bp; u.equipped = eq;
    }
    while (u.backpack.length < BACKPACK_SLOTS) u.backpack.push(null);
    u.backpack = u.backpack.slice(0, BACKPACK_SLOTS);
    u.equipped ||= { pistol:null, shotgun:null, skin:null, mug:null, taunt:null };
    if (u.equipped.taunt && !u.backpack.some(it => it && it.uid === u.equipped.taunt && it.kind === 'taunt')) u.equipped.taunt = null;
    const ens = (kind, fb, k) => {
      if (u.equipped[k] && u.backpack.some(it => it && it.uid === u.equipped[k])) return;
      const ex = u.backpack.find(it => it && it.kind === kind && (kind === 'skin' || kind === 'mug' || WEAPONS[it.id]?.slot === k));
      if (ex) { u.equipped[k] = ex.uid; return; }
      const emp = u.backpack.indexOf(null); if (emp >= 0) { const id = uid(); u.backpack[emp] = { uid:id, kind, id:fb }; u.equipped[k] = id; }
    };
    ens('weapon', 'pistol', 'pistol'); ens('weapon', 'shotgun', 'shotgun'); ens('skin', 'rind', 'skin'); ens('mug', 'milk', 'mug');
    return u;
  },
  getClanTag(u = this.user) { return u?.clanId ? (this.clans()[u.clanId]?.tag || '') : ''; },
  getEquippedIds(u = this.user) {
    if (!u) return { pistol:'pistol', shotgun:'shotgun', skin:'rind', mug:'milk', taunt:null };
    const f = k => u.backpack.find(it => it && it.uid === u.equipped[k]);
    return { pistol:f('pistol')?.id||'pistol', shotgun:f('shotgun')?.id||'shotgun', skin:f('skin')?.id||'rind', mug:f('mug')?.id||'milk', taunt:f('taunt')?.id||null };
  },
  isEquippedUid(id, u = this.user) { return !!(u && (u.equipped.pistol===id || u.equipped.shotgun===id || u.equipped.skin===id || u.equipped.mug===id || u.equipped.taunt===id)); },
  equipByUid(id) {
    const u = this.user, it = u.backpack.find(x => x && x.uid === id);
    if (!it || it.kind === 'case') return false;
    if (it.kind === 'weapon') u.equipped[WEAPONS[it.id].slot] = it.uid;
    else if (it.kind === 'mug') u.equipped.mug = it.uid;
    else if (it.kind === 'taunt') u.equipped.taunt = it.uid;
    else u.equipped.skin = it.uid;
    this.persist(); return true;
  },
  bpCount(u = this.user) { return u ? u.backpack.reduce((n, x) => n + (x ? 1 : 0), 0) : 0; },
  addItem(kind, id) {
    const u = this.user, emp = u.backpack.indexOf(null); if (emp < 0) return { full:true };
    const item = { uid:uid(), kind, id }; u.backpack[emp] = item; u.unseenDrops++; this.persist();
    return { full:false, item, slot:emp };
  },
  grantWp(days) {
    const u = this.user, now = Date.now(), base = Math.max(now, u.wpUntil || 0), was = isWpActive(u);
    u.wpUntil = base + days * 864e5;
    if (days >= 28 && !was) {
      u.slices += 15000;
      if (!u.backpack.some(it => it && it.kind === 'skin' && it.id === 'golden_rind')) this.addItem('skin', 'golden_rind');
      this.addItem('weapon', DROP_WEAPONS[(Math.random() * DROP_WEAPONS.length) | 0]);
    }
    u.dropSecLeft = Math.min(u.dropSecLeft, rollDropSec(u)); this.persist();
  },
  rollDrop(forcedId) {
    let pick;
    if (forcedId) {
      if (WEAPONS[forcedId]) pick = { kind:'weapon', id:forcedId };
      else if (MUGS[forcedId]) pick = { kind:'mug', id:forcedId };
      else if (TAUNTS[forcedId]) pick = { kind:'taunt', id:forcedId };
      else if (CASES[forcedId]) pick = { kind:'case', id:forcedId };
      else if (SKINS.some(s => s.id === forcedId)) pick = { kind:'skin', id:forcedId };
    }
    if (!pick) {
      const r = Math.random();
      if (r < 0.52) pick = { kind:'weapon', id:DROP_WEAPONS[(Math.random()*DROP_WEAPONS.length)|0] };
      else if (r < 0.67 && DROP_MUGS.length) pick = { kind:'mug', id:DROP_MUGS[(Math.random()*DROP_MUGS.length)|0] };
      else pick = { kind:'skin', id:DROP_SKINS[(Math.random()*DROP_SKINS.length)|0] };
    }
    this.user.dropSecLeft = rollDropSec(this.user);
    const res = this.addItem(pick.kind, pick.id);
    return res.full ? { ...pick, full:true } : { ...pick, uid:res.item.uid, slot:res.slot };
  },
  persist() {
    if (!this.user) return;
    const m = this.all(); m[this.user.nick.toLowerCase()] = this.user; this.save(m);
    localStorage.setItem(STORE_SES, this.user.nick.toLowerCase());
    this.recordKnown({ nick:this.user.nick, elo:this.user.elo, wins:this.user.stats.wins, losses:this.user.stats.losses, kills:this.user.stats.kills, deaths:this.user.stats.deaths, matches:this.user.stats.matches, skin:this.getEquippedIds().skin, code:this.user.code, bio:this.user.bio, clanTag:this.getClanTag(), wp:isWpActive(this.user), history:this.user.history });
    if (typeof DB !== 'undefined' && DB.enabled) DB.scheduleSave(this.user);
  }
};

/* ==================== PLAYER GAMEPLAY LOGIC ==================== */
const PlayerSys = {
  syncMaxHp(ent) {
    if (ent.isJugg) { ent.maxHp = ent.juggMaxHp || 650; ent.radius = 31; return; }
    const w = WEAPONS[ent.weapon];
    ent.radius = 22;
    ent.maxHp = Math.round(100 * (w?.maxHpMult || 1));
    if (ent.hp > ent.maxHp) ent.hp = ent.maxHp;
  },
  createEntity({ id, nick, code='', clanTag='', wp=false, isPlayer=false, isBot=true, isRemote=false, team='A', skinId, mugId='milk', tauntId=null, weapons=['pistol','shotgun'], spawn={x:400,y:400} }) {
    const ammo = {}; for (const w of Object.values(WEAPONS)) ammo[w.id] = w.mag;
    const e = { id:id||'e_'+Math.random().toString(36).slice(2,9), nick, code, clanTag, wp, isPlayer, isBot, isRemote, isJugg:false, juggMaxHp:0, team, skinId:skinId||SKINS[(Math.random()*SKINS.length)|0].id, mugId:mugId||'milk', mugCd:0, mugCdMax:20, milkHp:0, milkTick:0, lemBuff:0, lemDebuff:0, carBuff:null, carBuffT:0, carDebuff:null, carDebuffT:0, carPendingDeb:false, tauntId:tauntId||null, tauntActive:null, tauntTimer:0, tauntTime:0, x:spawn.x, y:spawn.y, vx:0, vy:0, angle:team==='B'?Math.PI:0, radius:22, hp:100, maxHp:100, shield:0, maxShield:100, alive:true, respawnTimer:0, weapons:[...weapons], weapon:weapons[0], ammo, fireCd:0, reloadTimer:0, dashCd:0, dashCdMax:2.2, dashTimer:0, dashDirX:0, dashDirY:0, dashSpd:700, charging:false, chargeCount:0, chargeTimer:0, burstLeft:0, bowCharge:0, spinTime:0, cloakTimer:0, cloakCd:0, _prevRmb:false, ads:false, speedBuff:0, killBoost:0, slowed:false, onIce:false, kills:0, deaths:0, hitFlash:0, aiTimer:rand(.1,.6), aiAngle:0, aiStrafe:Math.random()>.5?1:-1 };
    this.syncMaxHp(e); e.hp = e.maxHp; return e;
  },
  startReload(e) {
    const w = WEAPONS[e.weapon];
    if (e.reloadTimer <= 0 && e.ammo[w.id] < w.mag) { e.reloadTimer = w.reload; e.charging = false; e.chargeCount = 0; e.burstLeft = 0; e.bowCharge = 0; e.spinTime = 0; }
  },
  tryDash(e, dx, dy) {
    if (e.dashCd > 0 || e.slowed) return false;
    const w = WEAPONS[e.weapon], l = Math.hypot(dx, dy);
    e.dashDirX = l > 0.08 ? dx / l : Math.cos(e.angle); e.dashDirY = l > 0.08 ? dy / l : Math.sin(e.angle);
    e.dashTimer = 0.16; e.dashSpd = 700 * (w.dashDistMult || 1); e.dashCdMax = 2.2 * (w.dashCdMult || 1); e.dashCd = e.dashCdMax; return true;
  },
  computeHitDamage(victim, baseDmg, attacker, shotAngle) {
    const vw = WEAPONS[victim.weapon], aw = attacker ? WEAPONS[attacker.weapon] : null;
    let dmg = baseDmg, tag = '', color = '';
    if (vw?.vulnMult) dmg *= vw.vulnMult;
    if (attacker?.isJugg) dmg *= 1.25;
    if (attacker?.milkHp > 0) dmg *= 0.90;
    if (attacker?.carBuff === 'dmg' && attacker.carBuffT > 0) dmg *= 1.20;
    if (attacker?.carDebuff === 'weak' && attacker.carDebuffT > 0) dmg *= 0.85;
    if (victim.carDebuff === 'vuln' && victim.carDebuffT > 0) dmg *= 1.15;
    if (victim.slowed) dmg *= 0.95; // +5% сопротивления урону в луже жвачки
    if (aw?.cloak && shotAngle !== null) {
      const fromAng = shotAngle + Math.PI, diff = angleDiff(fromAng, victim.angle);
      if (diff < Math.PI * 0.45) { dmg *= aw.frontMult; tag = 'В ЛИЦО -25%'; color = '#94a3b8'; }
      else if (diff > Math.PI * 0.55) {
        if (victim.isJugg) { dmg = Math.max(dmg, 200); tag = 'В СПИНУ! 200'; }
        else { dmg = Math.max(dmg, victim.hp + victim.shield + (victim.milkHp || 0)); tag = 'В СПИНУ!'; }
        color = '#facc15';
      }
    }
    return { dmg, tag, color };
  },
  stepControls(e, ix, iy, holdFire, wantRmb, dt, baseSpd, cheats, cb) {
    if (e.tauntActive) {
      const tm = getTaunt(e.tauntActive);
      e.ads = false; e.charging = false; e.bowCharge = 0; e.spinTime = 0;
      if (tm?.move) {
        const l = Math.hypot(ix, iy);
        if (l > 1) { ix /= l; iy /= l; }
        const spd = baseSpd * (tm.moveMult || 0.55) * (e.slowed ? 0.58 : 1);
        e.x += (ix * spd + e.vx) * dt; e.y += (iy * spd + e.vy) * dt;
      } else {
        e.x += e.vx * dt; e.y += e.vy * dt;
      }
      return;
    }
    const w = WEAPONS[e.weapon], l = Math.hypot(ix, iy);
    if (l > 1) { ix /= l; iy /= l; }
    if (w.moveMult) baseSpd *= w.moveMult;
    if (e.killBoost > 0) baseSpd *= 1.10;
    if (e.cloakTimer > 0) baseSpd *= 1.05;
    if (e.slowed) baseSpd *= 0.58;
    if (e.lemBuff > 0) baseSpd *= 1.15;
    if (e.lemDebuff > 0) baseSpd *= 0.90;
    if (e.carBuff === 'spd' && e.carBuffT > 0) baseSpd *= 1.22;
    if (e.carDebuff === 'slow' && e.carDebuffT > 0) baseSpd *= 0.80;
    if (w.spinUp && e.spinTime > 0.1) baseSpd *= 0.88;
    if (e.dashTimer > 0) { e.x += e.dashDirX * e.dashSpd * dt; e.y += e.dashDirY * e.dashSpd * dt; }
    else if (e.onIce) { e.vx += ix * baseSpd * 3.8 * dt; e.vy += iy * baseSpd * 3.8 * dt; e.x += e.vx * dt; e.y += e.vy * dt; }
    else { e.x += (ix * baseSpd + e.vx) * dt; e.y += (iy * baseSpd + e.vy) * dt; }
    const rmbJustPressed = wantRmb && !e._prevRmb;
    e._prevRmb = wantRmb;
    if (w.cloak && rmbJustPressed) {
      if (e.cloakTimer > 0) {
        e.cloakTimer = 0; // Выход из невидимости по желанию
        cb.onCloak?.(e);
      } else if (e.cloakCd <= 0) {
        e.cloakTimer = 3;
        e.cloakCd = w.cloakCdMax || 12;
        cb.onCloak?.(e);
      }
    }
    e.ads = !!(w.hasAds && wantRmb);
    if (e.cloakTimer > 0) { e.charging = false; e.bowCharge = 0; e.spinTime = 0; return; }
    const inf = e.isPlayer && cheats;
    if (w.bowCharge) {
      if (holdFire && e.reloadTimer <= 0 && (e.ammo[w.id] > 0 || inf)) e.bowCharge = Math.min(1, e.bowCharge + dt * 1.45);
      else if (e.bowCharge > 0) { const power = 0.28 + e.bowCharge * 0.72; e.bowCharge = 0; cb.onFire(e, null, power); }
    } else if (w.spinUp) {
      if (holdFire && e.reloadTimer <= 0 && (e.ammo[w.id] > 0 || inf)) { e.spinTime = Math.min(1, e.spinTime + dt * 1.9); if (e.spinTime >= 0.65) cb.onFire(e, null, 1); }
      else e.spinTime = Math.max(0, e.spinTime - dt * 2.4);
    } else if (w.chargeMode) {
      if (e.burstLeft > 0) {
        if (e.fireCd <= 0 && cb.onFire(e, null, 1)) e.burstLeft--;
        if (e.ammo[w.id] <= 0 && !inf) { e.burstLeft = 0; this.startReload(e); }
      } else if (holdFire && e.reloadTimer <= 0 && (e.ammo[w.id] > 0 || inf)) {
        if (!e.charging) { e.charging = true; e.chargeCount = 1; e.chargeTimer = 0.15; }
        else if (e.chargeCount < (inf ? w.mag : e.ammo[w.id]) && (e.chargeTimer -= dt) <= 0) { e.chargeCount++; e.chargeTimer = 0.15; }
      } else if (e.charging && !holdFire) {
        e.charging = false; e.burstLeft = e.chargeCount; e.chargeCount = 0; e.fireCd = 0;
        if (e.burstLeft > 0 && cb.onFire(e, null, 1)) e.burstLeft--;
      }
    } else {
      e.charging = false; e.bowCharge = 0; e.spinTime = 0;
      if (holdFire) cb.onFire(e, null, 1);
    }
  }
};
