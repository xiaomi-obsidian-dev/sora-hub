// SPDX-FileCopyrightText: 2026 Taslimul Hasan Toufique
// SPDX-License-Identifier: Apache-2.0
'use strict';

const THEMES = {
  Dusk: { bg: '#100D18', sf: '#1B1726', sf2: '#252033', ln: '#30293F', tx: '#F1EEF8', mu: '#A59DBA', ac: '#B69CFF', on: '#1A0F3A', acs: '#2D2450', act: '#E3D9FF', wm: '#FFB48C', wmb: '#33221B', gd: '#7BD9A6', gdb: '#15281F', sw: '#B69CFF' },
  Sky: { bg: '#0B0F17', sf: '#141A25', sf2: '#1C2433', ln: '#262F41', tx: '#EEF2F8', mu: '#94A0B4', ac: '#6CB8FF', on: '#04121F', acs: '#1F3550', act: '#CFE7FF', wm: '#FFB48C', wmb: '#2E1D14', gd: '#7BD9A6', gdb: '#13261E', sw: '#6CB8FF' },
  AMOLED: { bg: '#000000', sf: '#111111', sf2: '#1B1B1B', ln: '#2A2A2A', tx: '#F2F2F2', mu: '#9C9C9C', ac: '#8FB8FF', on: '#001233', acs: '#18243A', act: '#D6E2FF', wm: '#FFB48C', wmb: '#2A1A12', gd: '#7BD9A6', gdb: '#10221A', sw: '#8FB8FF' },
  Sakura: { bg: '#150E12', sf: '#22171D', sf2: '#2D2027', ln: '#3A2A33', tx: '#F8EEF2', mu: '#B79DA9', ac: '#FF9EC6', on: '#3A0A20', acs: '#45253A', act: '#FFD9E9', wm: '#FFB48C', wmb: '#33201A', gd: '#7BD9A6', gdb: '#16271F', sw: '#FF9EC6' },
  Anime: { bg: '#CFE6FF', sf: '#FFFFFF', sf2: '#FFE6EF', ln: '#F6C9D8', tx: '#14213D', mu: '#3B4866', ac: '#D92B66', on: '#FFFFFF', acs: '#FFD6E5', act: '#7A0F33', wm: '#B4471A', wmb: '#FFE6D6', gd: '#16754A', gdb: '#DDF3E7', sw: '#FF8FB5', hf: '"Mochiy Pop One", "M PLUS Rounded 1c", sans-serif', bf: '"M PLUS Rounded 1c", Inter, sans-serif', cb: '1.5px solid rgba(255,255,255,.9)', cs: '0 10px 28px rgba(30,60,140,.18)', img: 'anime-sky.svg' },
  Daylight: { bg: '#F2F4F8', sf: '#FFFFFF', sf2: '#E9EDF3', ln: '#DCE2EB', tx: '#121722', mu: '#556073', ac: '#1E6AD0', on: '#FFFFFF', acs: '#DCE8FA', act: '#0D3E80', wm: '#A9471A', wmb: '#FBE7DC', gd: '#1B7347', gdb: '#DDF3E7', sw: '#1E6AD0' }
};
const BASE = { hf: 'Sora, sans-serif', bf: 'Inter, sans-serif', cb: '0 solid transparent', cs: 'none', pat: 'none' };

const INFO = {
  bg: ['Custom background', 'Pick any photo or wallpaper. Sora Hub scales it to cover the whole screen on any phone, centred and never stretched. Cards turn see-through so the picture shows behind them.'],
  dim: ['Dim', 'Darkens the picture, or lightens it on light themes, so text stays easy to read.'],
  blur: ['Blur', 'Softens the picture behind the cards, so busy wallpapers do not fight with the text.']
};

const ICON = {
  info: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M12 11v5M12 7.5v.01',
  About: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M12 11v5M12 7.5v.01',
  image: 'M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM9 8a2 2 0 1 1 0 4a2 2 0 1 1 0-4M21 16l-5-5-9 9',
  send: 'M21 4 3 11l6 2 2 6 3-4 5 4z',
  code: 'm8 7-5 5 5 5M16 7l5 5-5 5'
};

const store = {
  get() { try { return JSON.parse(localStorage.getItem('sorahub') || '{}'); } catch (e) { return {}; } },
  set(p) { try { localStorage.setItem('sorahub', JSON.stringify(p)); return true; } catch (e) { return false; } }
};

const S = Object.assign({ tab: 0, theme: 'Dusk', dim: 30, blur: 0, bgData: null, seen: {} }, store.get());
S.tab = 0;
const TABS = [];
const ACT = {};
const SLIDE = {};

const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const svg = (d, n) => '<svg width="' + (n || 20) + '" height="' + (n || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"></path></svg>';
const pct = (v, a, z) => Math.round((v - a) / (z - a) * 100) + '%';

function save() {
  const { tab, ...keep } = S;
  if (!store.set(keep) && keep.bgData) {
    toast('Picture too large to keep');
    S.bgData = null;
    store.set(Object.assign(keep, { bgData: null }));
  }
}

function toast(m) { if (window.ksu && ksu.toast) ksu.toast(m); }

function infoBtn(k, label) {
  return '<button class="ib" data-act="info" data-k="' + esc(k) + '" aria-label="About ' + esc(label) + '">' + svg(ICON.info) + '</button>';
}

function toggleRow(k, label, sub, on, disabled) {
  return '<div class="row"><span class="rl" id="t-' + esc(k) + '">' + esc(label) + '<span class="rs">' + esc(sub) + '</span></span>' + infoBtn(k, label) +
    '<button class="sw" role="switch" aria-checked="' + !!on + '" aria-labelledby="t-' + esc(k) + '" data-act="flip" data-k="' + esc(k) + '"' + (disabled ? ' disabled' : '') + '><i></i></button></div>';
}

function sliderRow(k, label, min, max, step, v, fmt) {
  SLIDE[k] = { fmt, min, max };
  return '<div><div class="sh"><label for="s-' + esc(k) + '">' + esc(label) + '</label>' + infoBtn(k, label) + '<b id="sv-' + esc(k) + '">' + esc(fmt(v)) + '</b></div>' +
    '<input id="s-' + esc(k) + '" class="sl" type="range" data-sl="' + esc(k) + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + v + '" style="--v: ' + pct(v, min, max) + '"></div>';
}

function choiceGroup(k, title, opts, cur) {
  const sel = opts.find((o) => o[0] === cur) || opts[0];
  const cols = opts.length >= 4 ? 2 : opts.length;
  return '<div><div class="sh"><span>' + esc(title) + '</span>' + infoBtn(k, title) + '</div>' +
    '<div class="opts" role="group" aria-label="' + esc(title) + '" style="grid-template-columns: repeat(' + cols + ', minmax(0, 1fr))">' +
    opts.map((o) => '<button class="opt" data-act="pick" data-k="' + esc(k) + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (o[0] === cur) + '">' + esc(o[0]) + '</button>').join('') +
    '</div>' + (sel && sel[1] ? '<div class="desc"><div>' + esc(sel[1]) + '</div>' + (sel[2] ? '<div class="good">Good for: ' + esc(sel[2]) + '</div>' : '') + '</div>' : '') + '</div>';
}

function rgba(h, a) {
  return 'rgba(' + parseInt(h.slice(1, 3), 16) + ', ' + parseInt(h.slice(3, 5), 16) + ', ' + parseInt(h.slice(5, 7), 16) + ', ' + a + ')';
}

function applyTheme() {
  const T = Object.assign({}, BASE, THEMES[S.theme] || THEMES.Dusk);
  const src = S.bgData || T.img || null;
  const vars = Object.assign({}, T, { sfs: T.sf, bd: 'none' });
  if (src) Object.assign(vars, { sf: rgba(T.sf, S.bgData ? 0.72 : 0.8), sf2: rgba(T.sf2, 0.8), bd: 'blur(14px) saturate(1.2)' });
  const root = document.documentElement.style;
  ['bg', 'sf', 'sf2', 'sfs', 'ln', 'tx', 'mu', 'ac', 'on', 'acs', 'act', 'wm', 'wmb', 'gd', 'gdb', 'hf', 'bf', 'cb', 'cs', 'pat', 'bd'].forEach((k) => root.setProperty('--' + k, vars[k]));
  const img = document.getElementById('bg-img'), dim = document.getElementById('bg-dim');
  img.hidden = dim.hidden = !src;
  if (src) {
    if (img.getAttribute('src') !== src) img.src = src;
    const b = S.bgData ? S.blur : 0;
    img.style.filter = b ? 'blur(' + b + 'px)' : '';
    img.style.transform = b ? 'scale(1.08)' : '';
    dim.style.background = rgba(T.bg, (S.bgData ? S.dim : Math.min(S.dim, 60) / 2) / 100);
  }
}

function fitImage(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const W = Math.round(window.innerWidth * dpr), H = Math.round(window.innerHeight * dpr);
      const s = Math.max(W / im.width, H / im.height);
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      c.getContext('2d').drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.82));
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); };
    im.src = url;
  });
}

function openSheet(k, first) {
  const i = INFO[k];
  if (!i) return;
  document.getElementById('sheet-root').innerHTML = '<div class="scrim" data-act="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-t"><div class="grab"></div>' +
    (first ? '<div class="first">You just turned this on</div>' : '') + '<h2 id="sheet-t">' + esc(i[0]) + '</h2><p>' + esc(i[1]) + '</p><button class="btn" data-act="close">Got it</button></div>';
  document.querySelector('.sheet .btn').focus();
}

function firstUse(k, on) {
  if (on && !S.seen[k]) { S.seen[k] = true; save(); openSheet(k, true); }
}

function renderNav() {
  const n = TABS.length;
  document.getElementById('pill').innerHTML = '<i style="width: calc((100% - 12px) / ' + n + '); transform: translateX(' + S.tab * 100 + '%)"></i>' +
    TABS.map((t, i) => '<button data-act="tab" data-i="' + i + '"' + (i === S.tab ? ' aria-current="page"' : '') + '>' + svg(t.icon, 22) + esc(t.name) + '</button>').join('');
}

function render() {
  const t = TABS[S.tab];
  document.getElementById('title').innerHTML = t.title || esc(t.name);
  document.getElementById('view').innerHTML = t.view();
  if (document.querySelectorAll('#pill button').length !== TABS.length) renderNav();
  if (t.after) t.after();
}

function goTab(i) {
  if (i === S.tab) return;
  S.tab = i;
  const pill = document.querySelector('#pill i');
  if (pill) pill.style.transform = 'translateX(' + i * 100 + '%)';
  document.querySelectorAll('#pill button').forEach((b, j) => { if (j === i) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  const t = TABS[i];
  document.getElementById('title').innerHTML = t.title || esc(t.name);
  document.getElementById('view').innerHTML = t.view();
  window.scrollTo(0, 0);
  if (t.after) t.after();
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const a = el.dataset.act;
  if (a === 'tab') goTab(+el.dataset.i);
  else if (a === 'info') openSheet(el.dataset.k, false);
  else if (a === 'close') document.getElementById('sheet-root').innerHTML = '';
  else if (ACT[a]) ACT[a](el);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') document.getElementById('sheet-root').innerHTML = '';
});

document.addEventListener('input', (e) => {
  const k = e.target.dataset.sl;
  if (!k || !SLIDE[k]) return;
  const v = +e.target.value, s = SLIDE[k];
  e.target.style.setProperty('--v', pct(v, s.min, s.max));
  document.getElementById('sv-' + k).textContent = s.fmt(v);
  if (s.live) s.live(v);
});

document.addEventListener('change', (e) => {
  const k = e.target.dataset.sl;
  if (k && SLIDE[k] && SLIDE[k].done) SLIDE[k].done(+e.target.value);
  if (e.target.id === 'bg-file' && e.target.files[0]) {
    fitImage(e.target.files[0]).then((d) => { S.bgData = d; save(); applyTheme(); render(); }).catch(() => toast('Could not open that picture'));
  }
});

ACT.theme = (el) => { S.theme = el.dataset.v; save(); applyTheme(); render(); };
ACT.clearbg = () => { S.bgData = null; save(); applyTheme(); render(); };

function aboutView() {
  const hasBg = !!(S.bgData || THEMES[S.theme].img);
  delete SLIDE.dim; delete SLIDE.blur;
  const bgSliders = hasBg ? sliderRow('dim', 'Dim', 0, 80, 5, S.dim, (x) => x + '%') + (S.bgData ? sliderRow('blur', 'Blur', 0, 20, 1, S.blur, (x) => x + ' px') : '') : '';
  return '<div class="logo"><svg width="64" height="64" viewBox="0 0 72 72" aria-hidden="true"><rect width="72" height="72" rx="22" style="fill: var(--acs)"></rect><circle cx="36" cy="30" r="9" style="fill: var(--wm)"></circle><path d="M14 50c7-9 14-13 22-13s15 4 22 13" fill="none" stroke-width="5" stroke-linecap="round" style="stroke: var(--ac)"></path></svg>' +
    '<div class="mu sm" id="mod-ver">Companion for the Sora kernel · by Ripp3r</div></div>' +
    '<section class="cd"><h2 class="h2">Theme</h2><div class="themes">' +
    Object.keys(THEMES).map((n) => '<button class="th" data-act="theme" data-v="' + n + '" aria-pressed="' + (n === S.theme) + '"><span style="background: ' + THEMES[n].bg + '"><i style="background: ' + THEMES[n].sw + '"></i></span>' + n + '</button>').join('') +
    '</div></section>' +
    '<section class="cd stack"><div class="hrow"><h2 class="h2">Background</h2>' + infoBtn('bg', 'custom background') + '</div>' +
    '<div class="mu sm" style="margin-top: -6px">Any picture, fitted to your screen automatically</div><div class="btns">' +
    '<label class="btn fb">' + svg(ICON.image, 18) + (S.bgData ? 'Change image' : 'Choose image') + '<input id="bg-file" type="file" accept="image/*" aria-label="Choose background image"></label>' +
    (S.bgData ? '<button class="btn ghost" data-act="clearbg" style="flex: none; width: 112px">Remove</button>' : '') + '</div>' + bgSliders + '</section>' +
    '<div class="grid2 links"><a href="https://t.me/RedmiNote14Pro4GUpdates" data-ext>' + svg(ICON.send, 18) + 'Telegram</a><a href="https://github.com/xiaomi-obsidian-dev" data-ext>' + svg(ICON.code, 18) + 'GitHub</a></div>' +
    '<section class="cd"><h2 class="h2" style="margin-bottom: 6px">Credits</h2>' +
    '<div class="cr"><span>KernelSU</span><span>weishu and contributors</span></div><div class="cr"><span>SUSFS</span><span>simonpunk</span></div>' +
    '<div class="cr"><span>Droidspaces</span><span>Ravindu Deshan</span></div><div class="cr"><span>Kernel patches</span><span>Sultan Alsawaf, Wild Kernels</span></div></section>' +
    '<footer class="foot"><svg width="42" height="21" viewBox="0 0 42 21" role="img" aria-label="Flag of Palestine" style="border-radius: 3px"><rect width="42" height="7" fill="#000000"></rect><rect y="7" width="42" height="7" fill="#FFFFFF"></rect><rect y="14" width="42" height="7" fill="#149954"></rect><path d="M0 0 L15 10.5 L0 21 Z" fill="#E4312B"></path></svg>' +
    '<b>Free Palestine</b><p>Free and open source, always. We stand with the people of Palestine.</p></footer>';
}

function aboutAfter() {
  if (SLIDE.dim) Object.assign(SLIDE.dim, { live: (v) => { S.dim = v; applyTheme(); }, done: save });
  if (SLIDE.blur) Object.assign(SLIDE.blur, { live: (v) => { S.blur = v; applyTheme(); }, done: save });
  document.querySelectorAll('[data-ext]').forEach((a) => a.addEventListener('click', (e) => {
    if (window.ksu && ksu.openExternal) { e.preventDefault(); ksu.openExternal(a.href); }
  }));
  if (window.ksu && ksu.moduleInfo) {
    try { const m = JSON.parse(ksu.moduleInfo()); if (m.version) document.getElementById('mod-ver').textContent = m.version + ' · companion for the Sora kernel · by Ripp3r'; } catch (e) {}
  }
}

TABS.push({ name: 'About', icon: ICON.About, view: aboutView, after: aboutAfter });

function boot() {
  const chip = document.getElementById('root-chip');
  if (!window.ksu) { chip.textContent = 'Open in KernelSU'; chip.className = 'chip warn'; }
  if (!THEMES[S.theme]) S.theme = 'Dusk';
  applyTheme();
  render();
}

boot();
