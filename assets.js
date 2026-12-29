/* ==================== ASSETS.JS ====================
 * Единый файл всех визуальных ассетов Watermelon Arena:
 *  - ICONS: набор единых SVG-иконок интерфейса (вместо эмодзи)
 *  - drawWeaponShape: детализированные иллюстрации всех 12 видов оружия
 *  - drawMugShape: 3 кружки (Молоко, Лимонад, Карамельный Арбуз)
 *  - drawTauntShape / drawTauntOverlay: 8 насмешек и их анимации в матче
 *  - drawCaseShape: 7 тематических кейсов с замками, бликами и эмблемами
 *  - drawMelon: проработанный арбуз (текстура кожуры, укус, семечки, глаза, блики, рука)
 *  - drawObstacle / drawZone / drawMapPreview: ассеты окружения
 */
'use strict';

const _svg = (paths, size = 18) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const ICONS = {
  play:      _svg('<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="currentColor"/>'),
  backpack:  _svg('<path d="M9 5a3 3 0 0 1 6 0"/><rect x="5" y="7" width="14" height="14" rx="4"/><path d="M9 12h6M9 16h6"/>'),
  store:     _svg('<path d="M3 9l2-5h14l2 5"/><path d="M4 9v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9"/><path d="M3 9c1.5 2 4.5 2 6 0 1.5 2 4.5 2 6 0 1.5 2 4.5 2 6 0"/>'),
  servers:   _svg('<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><circle cx="7" cy="7" r="1" fill="currentColor"/><circle cx="7" cy="17" r="1" fill="currentColor"/>'),
  community: _svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 13.5a5 5 0 0 1 5.5 5"/>'),
  profile:   _svg('<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>'),
  settings:  _svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
  logout:    _svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>'),
  volOn:     _svg('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>'),
  volOff:    _svg('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>'),
  eye:       _svg('<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff:    _svg('<path d="M17.9 17.9A10.6 10.6 0 0 1 12 19c-7 0-11-7-11-7a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A10 10 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.2 3.2"/><line x1="1" y1="1" x2="23" y2="23"/>'),
  crown:     _svg('<path d="M3 18l1.5-11 5 4.5L12 5l2.5 6.5L19.5 7 21 18H3z" fill="currentColor" fill-opacity=".22"/>', 24),
  weapon:    _svg('<path d="M3 10h16v4H9l-1 6H4l1-6H3v-4z"/><path d="M19 11h2v2h-2"/>', 24),
  caseBox:   _svg('<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 11h18"/><rect x="10" y="9.5" width="4" height="4" rx="1" fill="currentColor"/>', 24),
  skin:      _svg('<circle cx="12" cy="12" r="8"/><path d="M4.5 12h15M8 5.2c1.5 4.5 1.5 9.1 0 13.6M16 5.2c-1.5 4.5-1.5 9.1 0 13.6"/>', 24),
  mug:       _svg('<path d="M5 7h11v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V7z"/><path d="M16 9h2a2.5 2.5 0 0 1 0 5h-2"/>', 18),
  taunt:     _svg('<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 2 6 2 7 0"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/>', 18),
  slice:     `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10a9 9 0 0 0 18 0H3z" fill="#ef4444" stroke="#090d14" stroke-width="2"/><path d="M2.2 10a9.8 9.8 0 0 0 19.6 0" fill="none" stroke="#22c55e" stroke-width="3.2" stroke-linecap="round"/><circle cx="9.5" cy="13.5" r="1" fill="#090d14"/><circle cx="14.5" cy="13.5" r="1" fill="#090d14"/><circle cx="12" cy="15.5" r="1" fill="#090d14"/></svg>`,
  gift:      _svg('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8v13"/>', 18),
  tv:        _svg('<rect x="3" y="6" width="18" height="13" rx="2"/><polyline points="8 3 12 6 16 3"/>', 16),
  clan:      _svg('<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/>', 16),
  heart:     _svg('<path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z" fill="currentColor" fill-opacity=".2"/>', 16),
  megaphone: _svg('<path d="M3 11v2a1 1 0 0 0 1 1h3l8 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M18 9a4 4 0 0 1 0 6"/>', 15),
  edit:      _svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>', 14),
  trash:     _svg('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>', 14),
  copy:      _svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', 14),
  sort:      _svg('<path d="M3 6h18M6 12h12M10 18h4"/>', 15),
  plus:      _svg('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>', 14),
  trophy:    _svg('<path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0V4zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>', 16),
  search:    _svg('<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.5" y2="16.5"/>', 15)
};

/* ==================== КЕЙСЫ ==================== */
function drawCaseShape(c, id, s = 1, t = 0) {
  const cs = CASES[id] || CASES.case_tasty;
  c.save();
  c.scale(s, s);
  c.lineJoin = 'round';
  c.lineCap = 'round';

  const gl = c.createRadialGradient(0, 2, 4, 0, 2, 30);
  gl.addColorStop(0, cs.color + '55');
  gl.addColorStop(1, cs.color + '00');
  c.fillStyle = gl;
  c.beginPath(); c.arc(0, 2, 30, 0, Math.PI * 2); c.fill();

  c.strokeStyle = '#090d14'; c.lineWidth = 5;
  c.beginPath(); c.roundRect(-9, -24, 18, 8, 3); c.stroke();
  c.strokeStyle = '#64748b'; c.lineWidth = 2.2;
  c.beginPath(); c.roundRect(-9, -24, 18, 8, 3); c.stroke();

  const bg = c.createLinearGradient(0, -18, 0, 18);
  bg.addColorStop(0, '#334155');
  bg.addColorStop(0.48, '#1e293b');
  bg.addColorStop(1, '#0f172a');
  c.fillStyle = bg; c.strokeStyle = '#090d14'; c.lineWidth = 2.6;
  c.beginPath(); c.roundRect(-25, -18, 50, 36, 6); c.fill(); c.stroke();

  c.fillStyle = cs.color;
  c.fillRect(-23, -4, 46, 8);
  c.fillStyle = 'rgba(255,255,255,.22)';
  c.fillRect(-22, -15, 44, 5);

  c.fillStyle = '#475569';
  for (const [rx, ry] of [[-21, -14], [19, -14], [-21, 12], [19, 12]]) {
    c.beginPath(); c.arc(rx, ry, 1.8, 0, Math.PI * 2); c.fill();
  }

  c.fillStyle = 'rgba(9,13,20,.38)';
  c.fillRect(-23, -4, 7, 8); c.fillRect(16, -4, 7, 8);

  c.fillStyle = '#0f172a'; c.strokeStyle = '#090d14'; c.lineWidth = 2.2;
  c.beginPath(); c.roundRect(-8, -9, 16, 17, 3); c.fill(); c.stroke();
  c.fillStyle = '#ffd54f';
  c.beginPath(); c.arc(0, -2, 3.2, 0, Math.PI * 2); c.fill();
  c.fillRect(-1.4, 0, 2.8, 4.5);

  const shX = ((t * 28) % 90) - 45;
  c.save();
  c.beginPath(); c.roundRect(-24, -17, 48, 34, 5); c.clip();
  c.fillStyle = 'rgba(255,255,255,.12)';
  c.beginPath(); c.moveTo(shX - 6, -20); c.lineTo(shX + 4, -20); c.lineTo(shX - 10, 20); c.lineTo(shX - 20, 20); c.closePath(); c.fill();
  c.restore();

  c.restore();
}

/* ==================== ОРУЖИЕ (12 ДЕТАЛИЗИРОВАННЫХ МОДЕЛЕЙ) ==================== */
function _metalGrad(c, x, y, h, cTop, cBot) {
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, cTop); g.addColorStop(1, cBot); return g;
}

function drawWeaponShape(c, id, s = 1, anim = 0) {
  c.save();
  c.scale(s, s);
  c.lineWidth = 2.4;
  c.strokeStyle = '#090d14';
  c.lineJoin = 'round';
  c.lineCap = 'round';

  if (id === 'pistol') {
    c.fillStyle = _metalGrad(c, 0, 4, 18, '#334155', '#0f172a');
    c.beginPath(); c.roundRect(-20, 3, 13, 18, 3); c.fill(); c.stroke();
    c.fillStyle = _metalGrad(c, 0, -10, 14, '#94a3b8', '#475569');
    c.beginPath(); c.roundRect(-24, -10, 48, 14, 4); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.32)'; c.fillRect(-20, -8, 40, 3);
    c.fillStyle = '#090d14'; c.fillRect(10, -7, 8, 3);
    c.fillStyle = '#e2e8f0'; c.fillRect(-21, -12, 4, 3); c.fillRect(17, -12, 4, 3);
  }
  else if (id === 'quick_pistol') {
    c.fillStyle = _metalGrad(c, 0, 4, 18, '#1e293b', '#0f172a');
    c.beginPath(); c.roundRect(-22, 3, 12, 18, 3); c.fill(); c.stroke();
    c.fillStyle = _metalGrad(c, 0, -9, 13, '#38bdf8', '#0369a1');
    c.beginPath(); c.roundRect(-27, -9, 51, 13, 4); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-22, -7, 41, 3);
    c.fillStyle = '#f5a623'; c.beginPath(); c.roundRect(21, -8, 10, 10, 2); c.fill(); c.stroke();
    c.fillStyle = '#e0f2fe'; c.fillRect(-16, -2, 24, 2.5);
  }
  else if (id === 'sniper_pistol') {
    c.fillStyle = _metalGrad(c, 0, 4, 18, '#1e293b', '#0f172a');
    c.beginPath(); c.roundRect(-24, 3, 12, 18, 3); c.fill(); c.stroke();
    c.fillStyle = _metalGrad(c, 0, -8, 12, '#64748b', '#1e293b');
    c.beginPath(); c.roundRect(-34, -8, 68, 11, 3); c.fill(); c.stroke();
    c.fillStyle = '#1e293b'; c.fillRect(-10, -11, 5, 4); c.fillRect(6, -11, 5, 4);
    c.fillStyle = _metalGrad(c, 0, -18, 9, '#ffd54f', '#b45309');
    c.beginPath(); c.roundRect(-16, -18, 32, 9, 3); c.fill(); c.stroke();
    c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(14, -13.5, 3, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-30, -6, 60, 2.5);
  }
  else if (id === 'crossbow') {
    c.fillStyle = _metalGrad(c, 0, -5, 10, '#b45309', '#451a03');
    c.beginPath(); c.roundRect(-30, -5, 58, 10, 4); c.fill(); c.stroke();
    c.fillStyle = '#475569'; c.fillRect(-8, -3, 30, 6);
    c.strokeStyle = '#090d14'; c.lineWidth = 7.5;
    c.beginPath(); c.arc(12, 0, 23, -1.08, 1.08); c.stroke();
    c.strokeStyle = '#fde68a'; c.lineWidth = 3.6;
    c.beginPath(); c.arc(12, 0, 23, -1.08, 1.08); c.stroke();
    const pull = clamp(anim, 0, 1) * 14;
    c.strokeStyle = '#f8fafc'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(22, -20); c.lineTo(-10 - pull, 0); c.lineTo(22, 20); c.stroke();
    c.strokeStyle = '#090d14'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-9 - pull, 0); c.lineTo(32 - pull * 0.3, 0); c.stroke();
    c.strokeStyle = anim > 0.7 ? '#facc15' : '#cbd5e1'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(-9 - pull, 0); c.lineTo(32 - pull * 0.3, 0); c.stroke();
    c.fillStyle = anim > 0.7 ? '#fde047' : '#e2e8f0';
    c.beginPath(); c.moveTo(36 - pull * 0.3, 0); c.lineTo(27 - pull * 0.3, -4); c.lineTo(27 - pull * 0.3, 4); c.closePath(); c.fill();
  }
  else if (id === 'minigun') {
    c.fillStyle = _metalGrad(c, 0, -12, 24, '#334155', '#0f172a');
    c.beginPath(); c.roundRect(-30, -12, 30, 24, 5); c.fill(); c.stroke();
    c.fillStyle = '#f97316'; c.beginPath(); c.roundRect(-24, -17, 18, 7, 2); c.fill(); c.stroke();
    c.fillStyle = '#facc15'; c.fillRect(-20, 4, 10, 4);
    const spin = anim > 0 ? Math.sin(performance.now() * 0.045) * 1.8 * anim : 0;
    c.fillStyle = _metalGrad(c, 0, -11, 22, '#94a3b8', '#334155');
    c.fillRect(0, -10 + spin, 34, 5.5); c.fillRect(0, -2.5 - spin, 34, 5.5); c.fillRect(0, 5 + spin, 34, 5.5);
    c.strokeRect(0, -10, 34, 20.5);
    c.fillStyle = '#1e293b'; c.fillRect(10, -11, 4, 22.5); c.fillRect(26, -11, 4, 22.5);
    if (anim >= 0.65) {
      c.fillStyle = 'rgba(251,146,60,.6)';
      c.beginPath(); c.arc(36, 0, 5.5, 0, Math.PI * 2); c.fill();
    }
  }
  else if (id === 'melon_spit') {
    c.fillStyle = _metalGrad(c, 0, 4, 17, '#166534', '#052e16');
    c.beginPath(); c.roundRect(-20, 3, 12, 17, 3); c.fill(); c.stroke();
    c.fillStyle = _metalGrad(c, 0, -10, 14, '#4ade80', '#15803d');
    c.beginPath(); c.roundRect(-25, -10, 48, 14, 6); c.fill(); c.stroke();
    c.fillStyle = '#052e16'; c.fillRect(-16, -9, 3, 12); c.fillRect(-6, -9, 3, 12);
    c.fillStyle = '#fb7185'; c.beginPath(); c.roundRect(7, -16, 15, 11, 5); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(12, -12, 2.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f43f5e'; c.beginPath(); c.arc(24, -3, 4.2, 0, Math.PI * 2); c.fill(); c.stroke();
  }
  else if (id === 'ricochet') {
    c.fillStyle = _metalGrad(c, 0, 4, 17, '#312e81', '#0f172a');
    c.beginPath(); c.roundRect(-20, 3, 12, 17, 3); c.fill(); c.stroke();
    c.fillStyle = _metalGrad(c, 0, -10, 14, '#a855f7', '#581c87');
    c.beginPath(); c.roundRect(-24, -10, 48, 14, 4); c.fill(); c.stroke();
    c.fillStyle = '#e879f9'; c.fillRect(-18, -6, 32, 4);
    c.fillStyle = '#38bdf8';
    c.beginPath(); c.moveTo(22, -9); c.lineTo(30, -3); c.lineTo(22, 3); c.closePath(); c.fill(); c.stroke();
  }
  else if (id === 'panic_attack') {
    c.fillStyle = _metalGrad(c, 0, -5, 16, '#c2410c', '#431407');
    c.beginPath(); c.roundRect(-36, -5, 20, 16, 4); c.fill(); c.stroke();
    c.fillStyle = _metalGrad(c, 0, -10, 16, '#475569', '#1e293b');
    c.beginPath(); c.roundRect(-18, -10, 52, 16, 4); c.fill(); c.stroke();
    c.fillStyle = _metalGrad(c, 0, 1, 14, '#fb923c', '#9a3412');
    c.beginPath(); c.roundRect(0, 1, 24, 14, 5); c.fill(); c.stroke();
    c.fillStyle = '#facc15'; c.fillRect(-10, -7, 14, 4);
  }
  else if (id === 'paradox_shotgun') {
    c.fillStyle = '#1e293b'; c.beginPath(); c.roundRect(-36, -4, 20, 14, 4); c.fill(); c.stroke();
    c.fillStyle = _metalGrad(c, 0, -10, 16, '#475569', '#0f172a');
    c.beginPath(); c.roundRect(-18, -10, 54, 16, 4); c.fill(); c.stroke();
    const pr = 7.5 + Math.sin(performance.now() * 0.008) * 1.1;
    c.fillStyle = '#22d3ee'; c.beginPath(); c.arc(8, -2, pr, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#e0f2fe'; c.beginPath(); c.arc(6, -4, 2.6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#a855f7'; c.beginPath(); c.roundRect(28, -11, 9, 18, 3); c.fill(); c.stroke();
  }
  else if (id === 'silencer') {
    c.fillStyle = '#0f172a'; c.beginPath(); c.roundRect(-36, -5, 21, 14, 4); c.fill(); c.stroke();
    c.fillStyle = _metalGrad(c, 0, -9, 14, '#64748b', '#1e293b');
    c.beginPath(); c.roundRect(-17, -9, 38, 14, 4); c.fill(); c.stroke();
    c.fillStyle = _metalGrad(c, 0, -6, 9, '#94a3b8', '#334155');
    c.beginPath(); c.roundRect(19, -6.5, 21, 9, 3.5); c.fill(); c.stroke();
    c.fillStyle = '#38bdf8'; c.fillRect(-10, -6, 12, 3);
  }
  else if (id === 'rapid_shotgun') {
    c.fillStyle = _metalGrad(c, 0, -5, 16, '#d97706', '#78350f');
    c.beginPath(); c.roundRect(-36, -5, 20, 14, 4); c.fill(); c.stroke();
    c.fillStyle = _metalGrad(c, 0, -10, 15, '#475569', '#1e293b');
    c.beginPath(); c.roundRect(-18, -10, 50, 15, 4); c.fill(); c.stroke();
    c.fillStyle = '#facc15'; c.fillRect(-2, -7, 26, 7); c.strokeRect(-2, -7, 26, 7);
    c.fillStyle = '#ef4444'; c.fillRect(10, -5.5, 4, 4); c.fillRect(16, -5.5, 4, 4);
  }
  else {
    c.fillStyle = _metalGrad(c, 0, -4, 15, '#a16207', '#451a03');
    c.beginPath(); c.roundRect(-36, -4, 22, 14, 4); c.fill(); c.stroke();
    c.fillStyle = _metalGrad(c, 0, -9, 14, '#64748b', '#1e293b');
    c.beginPath(); c.roundRect(-16, -9, 50, 14, 4); c.fill(); c.stroke();
    c.fillStyle = _metalGrad(c, 0, 1, 9, '#f59e0b', '#92400e');
    c.beginPath(); c.roundRect(4, 1, 18, 9, 3); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-12, -7, 42, 3);
  }
  c.restore();
}

/* ==================== КРУЖКИ (3-Й СЛОТ) ==================== */
function drawMugShape(c, id, s = 1) {
  c.save();
  c.scale(s, s);
  c.lineWidth = 2.6;
  c.strokeStyle = '#090d14';
  c.lineJoin = 'round';
  c.lineCap = 'round';

  // Ручка справа
  c.beginPath();
  c.arc(14, 1, 9, -Math.PI * 0.45, Math.PI * 0.45);
  c.lineWidth = 7; c.strokeStyle = '#090d14'; c.stroke();
  c.lineWidth = 3.2; c.strokeStyle = id === 'milk' ? '#e2e8f0' : id === 'lemonade' ? '#facc15' : '#f97316'; c.stroke();

  c.lineWidth = 2.6; c.strokeStyle = '#090d14';
  if (id === 'milk') {
    c.fillStyle = _metalGrad(c, 0, -16, 36, '#ffffff', '#cbd5e1');
    c.beginPath(); c.roundRect(-16, -15, 32, 34, 6); c.fill(); c.stroke();
    c.fillStyle = '#38bdf8'; c.fillRect(-14, 0, 28, 8);
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -15, 15, 5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-7, -14, 2.5, 0, Math.PI * 2); c.fill();
  } else if (id === 'lemonade') {
    c.fillStyle = _metalGrad(c, 0, -16, 36, '#fef08a', '#eab308');
    c.beginPath(); c.roundRect(-15, -15, 30, 34, 6); c.fill(); c.stroke();
    c.strokeStyle = '#090d14'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(4, -14); c.lineTo(10, -25); c.stroke();
    c.strokeStyle = '#ef4444'; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = '#facc15'; c.strokeStyle = '#090d14'; c.lineWidth = 2;
    c.beginPath(); c.arc(-11, -15, 7, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.beginPath(); c.arc(-4, 2, 2.2, 0, Math.PI * 2); c.arc(5, -5, 1.8, 0, Math.PI * 2); c.arc(2, 9, 2.6, 0, Math.PI * 2); c.fill();
  } else {
    c.fillStyle = _metalGrad(c, 0, -16, 36, '#22c55e', '#15803d');
    c.beginPath(); c.roundRect(-15, -15, 30, 34, 6); c.fill(); c.stroke();
    c.fillStyle = '#fb923c'; c.strokeStyle = '#090d14'; c.lineWidth = 2.2;
    c.beginPath(); c.roundRect(-16, -16, 32, 11, 5); c.fill(); c.stroke();
    c.beginPath(); c.arc(-7, -5, 4, 0, Math.PI, false); c.arc(6, -6, 3.5, 0, Math.PI, false); c.fill();
    c.fillStyle = '#fef08a'; c.font = '900 13px Rubik,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('?', 0, 7);
  }
  c.restore();
}

/* ==================== НАСМЕШКИ (8) ==================== */
function drawTauntShape(c, id, s = 1, t = 0) {
  const tm = getTaunt(id) || { color:'#facc15' };
  c.save();
  c.scale(s, s);
  c.lineJoin = 'round';
  c.lineCap = 'round';

  const gl = c.createRadialGradient(0, 0, 3, 0, 0, 26);
  gl.addColorStop(0, tm.color + '55');
  gl.addColorStop(1, tm.color + '00');
  c.fillStyle = gl;
  c.beginPath(); c.arc(0, 0, 26, 0, Math.PI * 2); c.fill();

  c.fillStyle = '#1e293b';
  c.strokeStyle = '#090d14';
  c.lineWidth = 2.6;
  c.beginPath(); c.arc(0, 0, 19, 0, Math.PI * 2); c.fill(); c.stroke();
  c.strokeStyle = tm.color;
  c.lineWidth = 2;
  c.beginPath(); c.arc(0, 0, 15.5, 0, Math.PI * 2); c.stroke();

  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = tm.color;
  c.strokeStyle = '#090d14';
  c.lineWidth = 3;

  if (id === 'evil_laugh') {
    c.font = 'italic 900 11px Rubik,sans-serif';
    c.strokeText('ХА!', 0, -4); c.fillText('ХА!', 0, -4);
    c.fillStyle = '#fecaca';
    c.beginPath(); c.arc(0, 7, 6, 0, Math.PI, false); c.fill(); c.stroke();
  } else if (id === 'l_loser') {
    c.font = '900 22px Rubik,sans-serif';
    c.strokeText('L', 0, 1); c.fillText('L', 0, 1);
  } else if (id === 'sane_refusal') {
    c.strokeStyle = '#f87171'; c.lineWidth = 4.2;
    c.beginPath(); c.moveTo(-8, -8); c.lineTo(8, 8); c.moveTo(8, -8); c.lineTo(-8, 8); c.stroke();
  } else if (id === 'sad_melon') {
    c.strokeStyle = '#93c5fd'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(0, 9, 7, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    c.fillStyle = '#38bdf8';
    c.beginPath(); c.ellipse(-6, 1, 2.5, 4, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(6, 1, 2.5, 4, 0, 0, Math.PI * 2); c.fill();
  } else if (id === 'crit_cringe') {
    c.font = '900 18px Rubik,sans-serif';
    c.strokeText('!', -5, 1); c.fillText('!', -5, 1);
    c.strokeText('?', 5, 1); c.fillText('?', 5, 1);
  } else if (id === 'aerobics') {
    const b = Math.sin(t * 7) * 2;
    c.strokeStyle = tm.color; c.lineWidth = 2.8;
    c.beginPath(); c.arc(0, -8 + b, 3.5, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(0, -4 + b); c.lineTo(0, 5 + b);
    c.moveTo(-10, -7 - b); c.lineTo(0, -1 + b); c.lineTo(10, -7 - b);
    c.moveTo(-6, 12); c.lineTo(0, 5 + b); c.lineTo(6, 12); c.stroke();
  } else if (id === 'squat_dance') {
    const sq = Math.sin(t * 8) * 2;
    c.strokeStyle = tm.color; c.lineWidth = 2.8;
    c.beginPath(); c.arc(0, -7 + sq, 3.5, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(0, -3 + sq); c.lineTo(0, 5 + sq);
    c.moveTo(-8, 1 + sq); c.lineTo(8, 1 + sq);
    c.moveTo(0, 5 + sq); c.lineTo(-9, 9); c.lineTo(-4, 13);
    c.moveTo(0, 5 + sq); c.lineTo(9, 9); c.lineTo(4, 13); c.stroke();
  } else if (id === 'conga') {
    c.font = '900 20px Rubik,sans-serif';
    c.strokeText('♪', -3, 1); c.fillText('♪', -3, 1);
    c.font = '900 13px Rubik,sans-serif';
    c.strokeText('♫', 8, -7); c.fillText('♫', 8, -7);
  }
  c.restore();
}

function drawTauntOverlay(c, ent, r, t) {
  const id = ent.tauntActive;
  if (!id) return;
  c.save();
  c.translate(ent.x, ent.y - r - 30);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.strokeStyle = '#090d14';

  if (id === 'evil_laugh') {
    for (let i = 0; i < 3; i++) {
      const p = (t * 1.9 + i * 0.33) % 1;
      c.save();
      c.globalAlpha = 1 - p;
      c.translate((i - 1) * 19 + Math.sin(t * 14 + i) * 4, -p * 34);
      c.rotate(Math.sin(t * 10 + i) * 0.25);
      c.font = 'italic 900 14px Rubik,sans-serif';
      c.lineWidth = 4;
      c.strokeText('ХА!', 0, 0);
      c.fillStyle = i === 1 ? '#facc15' : '#f87171';
      c.fillText('ХА!', 0, 0);
      c.restore();
    }
  } else if (id === 'l_loser') {
    const bob = Math.sin(t * 9) * 5;
    c.translate(Math.sin(t * 6) * 8, bob - 8);
    c.rotate(Math.sin(t * 8) * 0.22);
    c.font = '900 30px Rubik,sans-serif';
    c.lineWidth = 6;
    c.strokeText('L', 0, 0);
    c.fillStyle = '#c084fc';
    c.fillText('L', 0, 0);
  } else if (id === 'sane_refusal') {
    const s = 1 + Math.sin(t * 14) * 0.12;
    c.translate(Math.sin(t * 18) * 5, -6);
    c.scale(s, s);
    c.font = '900 26px Rubik,sans-serif';
    c.lineWidth = 5;
    c.strokeText('✖', 0, 0);
    c.fillStyle = '#ef4444';
    c.fillText('✖', 0, 0);
  } else if (id === 'sad_melon') {
    c.fillStyle = '#475569';
    c.strokeStyle = '#090d14';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(-12, -16, 9, 0, Math.PI * 2);
    c.arc(0, -21, 11, 0, Math.PI * 2);
    c.arc(12, -16, 9, 0, Math.PI * 2);
    c.fill(); c.stroke();
    c.fillStyle = '#38bdf8';
    for (let i = 0; i < 4; i++) {
      const p = (t * 2.2 + i * 0.25) % 1;
      c.beginPath();
      c.ellipse(-12 + i * 8, -8 + p * 34, 2.2, 4.5, 0, 0, Math.PI * 2);
      c.fill();
    }
  } else if (id === 'crit_cringe') {
    c.translate(Math.sin(t * 28) * 3, -8 + Math.sin(t * 12) * 3);
    c.font = 'italic 900 15px Rubik,sans-serif';
    c.lineWidth = 4.5;
    c.strokeText('КРИНЖ!', 0, 0);
    c.fillStyle = '#facc15';
    c.fillText('КРИНЖ!', 0, 0);
  } else if (id === 'aerobics') {
    c.strokeStyle = '#4ade80';
    c.lineWidth = 3;
    const rr = 14 + ((t * 28) % 18);
    c.globalAlpha = 1 - ((rr - 14) / 18);
    c.beginPath(); c.arc(0, r + 30, r + rr, 0, Math.PI * 2); c.stroke();
    c.globalAlpha = 1;
    c.font = '900 16px Rubik,sans-serif';
    c.strokeStyle = '#090d14'; c.lineWidth = 4;
    c.strokeText('⚡', Math.sin(t * 8) * 18, -6);
    c.fillStyle = '#4ade80';
    c.fillText('⚡', Math.sin(t * 8) * 18, -6);
  } else if (id === 'squat_dance') {
    c.fillStyle = '#fb923c';
    c.font = 'italic 900 13px Rubik,sans-serif';
    c.lineWidth = 4;
    const y = Math.abs(Math.sin(t * 9)) * -7;
    c.strokeText('ОП! ОП!', 0, y - 4);
    c.fillText('ОП! ОП!', 0, y - 4);
  } else if (id === 'conga') {
    const notes = ['♪', '♫', '♪'];
    for (let i = 0; i < 3; i++) {
      const p = (t * 1.4 + i * 0.33) % 1;
      c.globalAlpha = 1 - p;
      c.fillStyle = ['#22d3ee', '#facc15', '#f472b6'][i];
      c.font = '900 17px Rubik,sans-serif';
      c.lineWidth = 4;
      const nx = (i - 1) * 18 + Math.sin(t * 7 + i * 2) * 8;
      const ny = -p * 32;
      c.strokeText(notes[i], nx, ny);
      c.fillText(notes[i], nx, ny);
    }
  }
  c.restore();
}

function drawItemThumb(c, it, cx, cy, wScale = 1.2, mScale = 26, cScale = 1.1) {
  c.save(); c.translate(cx, cy);
  if (it.kind === 'weapon') drawWeaponShape(c, it.id, wScale);
  else if (it.kind === 'mug') drawMugShape(c, it.id, wScale * 0.92);
  else if (it.kind === 'taunt') drawTauntShape(c, it.id, wScale * 0.92, performance.now() * 0.001);
  else if (it.kind === 'case') drawCaseShape(c, it.id, cScale);
  else drawMelon(c, it.id, 'pistol', -0.15, mScale, false);
  c.restore();
}

/* ==================== УЛУЧШЕННЫЙ ПЕРСОНАЖ-АРБУЗ ==================== */
function drawMelon(c, skinId, weaponId, angle, r = 22, hitFlash = false, aura = null, alpha = 1, wAnim = 0) {
  const s = getSkin(skinId), rx = r * 1.08, ry = r * 0.96, lw = Math.max(2.2, Math.min(4.2, r * 0.095));
  c.save(); c.globalAlpha = alpha;

  if (!hitFlash && r >= 18) {
    c.fillStyle = 'rgba(0,0,0,.28)';
    c.beginPath(); c.ellipse(2, r * 0.72, rx * 0.85, r * 0.34, 0, 0, Math.PI * 2); c.fill();
  }
  if (aura) {
    c.strokeStyle = aura; c.lineWidth = lw * 1.25;
    c.beginPath(); c.ellipse(0, 0, rx + r * 0.27, ry + r * 0.27, angle, 0, Math.PI * 2); c.stroke();
  }
  c.rotate(angle); c.lineCap = 'round'; c.lineJoin = 'round';

  c.fillStyle = '#22c55e'; c.strokeStyle = '#090d14'; c.lineWidth = lw * 0.82;
  c.beginPath(); c.ellipse(-rx * 1.04, ry * 0.22, r * 0.25, r * 0.13, -0.7, 0, Math.PI * 2); c.fill(); c.stroke();
  c.strokeStyle = '#090d14'; c.lineWidth = lw * 1.9;
  c.beginPath(); c.moveTo(-rx * 0.88, 0); c.bezierCurveTo(-rx * 1.24, -ry * 0.1, -rx * 1.28, -ry * 0.44, -rx * 1.04, -ry * 0.4); c.stroke();
  c.strokeStyle = '#65a30d'; c.lineWidth = lw * 0.9; c.stroke();

  const body = () => { c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); };
  c.fillStyle = hitFlash ? '#fff' : s.rind; body(); c.fill();

  if (!hitFlash) {
    c.save(); body(); c.clip();
    c.fillStyle = s.stripe;
    for (const k of [-0.72, -0.36, 0, 0.36, 0.72]) {
      c.beginPath();
      for (let i = 0; i <= 8; i++) { const t = i / 8, x = -rx * 1.05 + t * rx * 2.1, b = Math.sin(t * Math.PI), y = k * ry * (0.28 + b * 0.85) - r * (0.06 + b * 0.06); i === 0 ? c.moveTo(x, y) : c.lineTo(x, y); }
      for (let i = 8; i >= 0; i--) { const t = i / 8, x = -rx * 1.05 + t * rx * 2.1, b = Math.sin(t * Math.PI), y = k * ry * (0.28 + b * 0.85) + r * (0.06 + b * 0.06); c.lineTo(x, y); }
      c.closePath(); c.fill();
    }
    const sh = c.createRadialGradient(-rx * 0.28, -ry * 0.32, r * 0.1, 0, 0, rx * 1.18);
    sh.addColorStop(0, 'rgba(255,255,255,.26)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.38)');
    c.fillStyle = sh; c.fillRect(-rx * 1.2, -ry * 1.2, rx * 2.4, ry * 2.4);

    const bx = -rx * 0.18, by = -ry * 0.92;
    c.fillStyle = '#e5f5d6'; c.strokeStyle = '#090d14'; c.lineWidth = lw * 0.82;
    c.beginPath(); c.arc(bx, by, r * 0.43, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = s.flesh; c.beginPath(); c.arc(bx, by - r * 0.04, r * 0.34, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#090d14';
    for (const [sx, sy] of [[-0.13, 0.14], [0.02, 0.19], [0.15, 0.12]]) {
      c.beginPath(); c.ellipse(bx + r * sx, by + r * sy, r * 0.04, r * 0.065, 0, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,.34)';
    c.beginPath(); c.ellipse(-rx * 0.35, ry * 0.38, r * 0.25, r * 0.11, 0.45, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  c.strokeStyle = '#090d14'; c.lineWidth = lw; body(); c.stroke();

  for (const ey of [-r * 0.27, r * 0.27]) {
    c.fillStyle = '#fff'; c.strokeStyle = '#090d14'; c.lineWidth = lw * 0.7;
    c.beginPath(); c.ellipse(r * 0.42, ey, r * 0.21, r * 0.2, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#090d14'; c.beginPath(); c.arc(r * 0.49, ey, r * 0.105, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(r * 0.46, ey - r * 0.055, r * 0.045, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = '#090d14'; c.lineWidth = lw;
  c.beginPath(); c.moveTo(r * 0.22, -r * 0.48); c.lineTo(r * 0.59, -r * 0.35); c.moveTo(r * 0.22, r * 0.48); c.lineTo(r * 0.59, r * 0.35); c.stroke();

  c.save();
  c.translate(r * 0.42, r * 0.72);
  drawWeaponShape(c, weaponId || 'pistol', r / 54, wAnim);
  c.fillStyle = '#1e293b'; c.strokeStyle = '#090d14'; c.lineWidth = lw * 0.78;
  c.beginPath(); c.arc(-r * 0.06, r * 0.06, r * 0.15, 0, Math.PI * 2); c.fill(); c.stroke();
  c.restore();

  c.restore();
}

/* ==================== ОКРУЖЕНИЕ КАРТ ==================== */
function drawZone(c, z, theme) {
  c.save();
  if (z.kind === 'ice') {
    const g = c.createLinearGradient(z.x, z.y, z.x + z.w, z.y + z.h);
    g.addColorStop(0, 'rgba(224,242,254,.78)'); g.addColorStop(1, 'rgba(125,211,252,.55)');
    c.fillStyle = g; c.strokeStyle = '#38bdf8'; c.lineWidth = 4;
    c.beginPath(); c.roundRect(z.x, z.y, z.w, z.h, 24); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.72)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(z.x + 28, z.y + 42); c.lineTo(z.x + 115, z.y + 14);
    c.moveTo(z.x + 42, z.y + 68); c.lineTo(z.x + 95, z.y + 48);
    c.moveTo(z.x + z.w - 110, z.y + z.h - 14); c.lineTo(z.x + z.w - 28, z.y + z.h - 52); c.stroke();
  } else if (z.kind === 'pool') {
    c.fillStyle = '#0284c7'; c.strokeStyle = '#fef08a'; c.lineWidth = 7;
    c.beginPath(); c.roundRect(z.x, z.y, z.w, z.h, 28); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.32)'; c.lineWidth = 3;
    for (let ry = z.y + 44; ry < z.y + z.h - 24; ry += 50) {
      c.beginPath(); c.moveTo(z.x + 24, ry); c.bezierCurveTo(z.x + z.w * 0.35, ry - 10, z.x + z.w * 0.65, ry + 10, z.x + z.w - 24, ry); c.stroke();
    }
    c.strokeStyle = '#ef4444'; c.lineWidth = 8;
    c.beginPath(); c.arc(z.x + z.w * 0.25, z.y + z.h * 0.25, 16, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.setLineDash([8, 8]);
    c.beginPath(); c.arc(z.x + z.w * 0.25, z.y + z.h * 0.25, 16, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
  } else if (z.kind === 'swamp') {
    c.fillStyle = 'rgba(22,101,52,.62)'; c.strokeStyle = '#365314'; c.lineWidth = 5;
    c.beginPath(); c.roundRect(z.x, z.y, z.w, z.h, 42); c.fill(); c.stroke();
    c.fillStyle = '#4ade80'; c.strokeStyle = '#14532d'; c.lineWidth = 2.5;
    for (const [lx, ly] of [[0.3, 0.3], [0.7, 0.62], [0.45, 0.78]]) {
      c.beginPath(); c.arc(z.x + z.w * lx, z.y + z.h * ly, 15, 0.3, Math.PI * 2 - 0.3); c.lineTo(z.x + z.w * lx, z.y + z.h * ly); c.closePath(); c.fill(); c.stroke();
    }
  } else if (z.kind === 'neon') {
    c.fillStyle = 'rgba(34,211,238,.08)'; c.fillRect(z.x, z.y, z.w, z.h);
    c.strokeStyle = 'rgba(34,211,238,.62)'; c.lineWidth = 4;
    c.strokeRect(z.x, z.y, z.w, z.h);
    c.strokeStyle = 'rgba(245,166,35,.45)'; c.lineWidth = 2;
    c.strokeRect(z.x + 18, z.y + 18, z.w - 36, z.h - 36);
  }
  c.restore();
}

function drawObstacle(c, r, theme) {
  if (r.kind === 'bush') return;
  c.save();
  c.fillStyle = 'rgba(9,13,20,.34)';
  c.beginPath(); c.roundRect(r.x + 8, r.y + 10, r.w, r.h, 10); c.fill();
  c.lineWidth = 3.5; c.strokeStyle = '#090d14';

  if (r.kind === 'crate') {
    const col = theme === 'freezer' ? ['#7dd3fc', '#0284c7'] : theme === 'waterpark' ? ['#fde047', '#ca8a04'] : theme === 'soktok' ? ['#22d3ee', '#0e7490'] : ['#e0964d', '#a15a1c'];
    c.fillStyle = _metalGrad(c, r.x, r.y, r.h, col[0], col[1]);
    c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 8); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(r.x + 6, r.y + 6, Math.max(0, r.w - 12), 8);
    c.strokeStyle = 'rgba(9,13,20,.32)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(r.x + 12, r.y + 12); c.lineTo(r.x + r.w - 12, r.y + r.h - 12); c.moveTo(r.x + r.w - 12, r.y + 12); c.lineTo(r.x + 12, r.y + r.h - 12); c.stroke();
    c.fillStyle = '#090d14';
    for (const [nx, ny] of [[r.x + 10, r.y + 10], [r.x + r.w - 10, r.y + 10], [r.x + 10, r.y + r.h - 10], [r.x + r.w - 10, r.y + r.h - 10]]) {
      c.beginPath(); c.arc(nx, ny, 2.3, 0, Math.PI * 2); c.fill();
    }
  } else {
    const col = theme === 'soktok' ? ['#475569', '#1e293b'] : theme === 'death_night' ? ['#334155', '#0f172a'] : ['#94a3b8', '#475569'];
    c.fillStyle = _metalGrad(c, r.x, r.y, r.h, col[0], col[1]);
    c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 9); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.16)';
    c.beginPath(); c.roundRect(r.x + 5, r.y + 5, Math.max(0, r.w - 14), Math.max(0, r.h * 0.28), 5); c.fill();
    if (theme === 'soktok') { c.strokeStyle = '#22d3ee'; c.lineWidth = 2.5; c.strokeRect(r.x + 10, r.y + 10, r.w - 20, r.h - 20); }
    if (theme === 'kvarabas') { c.fillStyle = 'rgba(74,222,128,.22)'; c.beginPath(); c.arc(r.x + 22, r.y + 20, 14, 0, Math.PI * 2); c.fill(); }
  }
  c.restore();
}

function drawBush(c, r, theme, inside) {
  c.save();
  c.globalAlpha = inside ? 0.42 : 0.9;
  const col = theme === 'freezer' ? ['#38bdf8', '#0369a1'] : theme === 'death_night' ? ['#312e81', '#1e1b4b'] : ['#2da85b', '#14532d'];
  c.fillStyle = col[1]; c.strokeStyle = '#090d14'; c.lineWidth = 3.5;
  c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, Math.min(r.w, r.h) * 0.42); c.fill(); c.stroke();
  c.fillStyle = col[0];
  c.beginPath(); c.roundRect(r.x + 9, r.y + 7, Math.max(10, r.w - 24), Math.max(10, r.h * 0.4), 14); c.fill();
  c.fillStyle = theme === 'freezer' ? '#e0f2fe' : theme === 'death_night' ? '#a78bfa' : '#fb7185';
  c.beginPath(); c.arc(r.x + r.w * 0.3, r.y + r.h * 0.65, 4, 0, Math.PI * 2); c.arc(r.x + r.w * 0.72, r.y + r.h * 0.35, 3.5, 0, Math.PI * 2); c.fill();
  c.restore();
}

function drawMapPreview(c, m, w, h, themes) {
  const pal = themes[m.theme] || themes.freezer, sx = w / (m.width || 2000), sy = h / (m.height || 1400);
  c.fillStyle = pal.g1; c.fillRect(0, 0, w, h);
  for (const z of m.zones || []) { c.fillStyle = z.kind === 'ice' ? '#bae6fd' : z.kind === 'pool' ? '#0284c7' : '#166534'; c.fillRect(z.x * sx, z.y * sy, z.w * sx, z.h * sy); }
  for (const r of m.obstacles || []) { c.fillStyle = r.kind === 'bush' ? '#16a34a' : r.kind === 'crate' ? '#f59e0b' : '#475569'; c.fillRect(r.x * sx, r.y * sy, Math.max(2, r.w * sx), Math.max(2, r.h * sy)); }
  c.strokeStyle = pal.fence; c.lineWidth = 3; c.strokeRect(1.5, 1.5, w - 3, h - 3);
}
