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
  profile: ['Profiles', 'Sets the CPU limits in one tap. Battery caps the top speeds to save power and heat. Balanced restores the full range. Speed also raises the lowest speed so the phone never ramps down too far.'],
  io: ['I/O scheduler', 'Decides the order of storage reads and writes. mq-deadline is the default and a safe choice. kyber can stay smoother under heavy load. none skips scheduling and is for testing.'],
  ra: ['Read-ahead', 'How much extra data is read from storage ahead of time. Bigger helps loading big files and games; smaller saves memory.'],
  zalg: ['zRAM compression', 'zRAM keeps idle app memory compressed in RAM instead of closing the app. This picks how it is squeezed. Changing it or the size briefly empties zRAM, so it can take a few seconds.'],
  zs: ['zRAM size', 'The most memory zRAM may hold before compressing. Bigger keeps more apps in the background. Applying it briefly empties zRAM.'],
  swap: ['Swappiness', 'How eagerly Android moves idle app memory into compressed zRAM. Higher keeps more apps open in the background. Lower can feel snappier but apps reload more often.'],
  tcp: ['TCP congestion control', 'Decides how fast data is sent over the network and how it reacts when the connection gets busy.'],
  keep: ['Keep after reboot', 'Android resets these settings every time the phone restarts. With this on, Sora Hub applies your last choices again about ten seconds after boot. If a setting ever causes trouble, disable Sora Hub in KernelSU and restart.'],
  chgstop: ['Stop charging at', 'Charging stops at this level and starts again 5% lower, so the battery does not sit at 100% for hours. Set it to Off to charge fully. Saved and applied at every boot.'],
  fcc: ['Max charge current', 'Caps how much current goes into the battery. Lower is cooler and gentler but charges slower. Saved and applied at every boot.'],
  pause: ['Pause charging', 'Stops charging while the charger stays plugged in, so the phone runs from the charger. Handy while gaming plugged in. Turns itself off after a restart.'],
  care: ['Battery care', 'Charges to a slightly lower full voltage (about 0.1 V less). The battery shows a little less at 100% but ages more slowly.'],
  night: ['Overnight charging', 'Holds the battery at 80% overnight and charges the rest before you usually wake up, the same as Xiaomi\u2019s night charging.'],
  gov: ['CPU governor', 'Decides how fast the CPU runs from moment to moment. Tap each option to read what it does. Applied to every core.'],
  cpumax: ['Highest speed', 'The fastest this group of cores may run. Lower saves battery and heat, but heavy apps and games get slower.'],
  bg: ['Custom background', 'Pick any photo or wallpaper. Sora Hub scales it to cover the whole screen on any phone, centred and never stretched. Cards turn see-through so the picture shows behind them.'],
  dim: ['Dim', 'Darkens the picture, or lightens it on light themes, so text stays easy to read.'],
  blur: ['Blur', 'Softens the picture behind the cards, so busy wallpapers do not fight with the text.']
};

const ICON = {
  Battery: 'M7 5h8a2 2 0 0 1 2 2v1h1.5v8H17v1a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM8 9v6M11 9v6',
  Tune: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5M9 14.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5',
  Modules: 'M4 7.5 12 3l8 4.5v9L12 21l-8-4.5zM4 7.5l8 4.5 8-4.5M12 12v9',
  Root: 'M12 3 4 6v5c0 5 3.4 8.6 8 10c4.6-1.4 8-5 8-10V6zM9 12l2 2 4-4',
  Home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  info: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M12 11v5M12 7.5v.01',
  About: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M12 11v5M12 7.5v.01',
  image: 'M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM9 8a2 2 0 1 1 0 4a2 2 0 1 1 0-4M21 16l-5-5-9 9',
  send: 'M21 4 3 11l6 2 2 6 3-4 5 4z',
  code: 'm8 7-5 5 5 5M16 7l5 5-5 5',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14'
};

const MOD = (() => {
  try { const d = JSON.parse(window.ksu.moduleInfo()).moduleDir; if (/^\/[A-Za-z0-9_./-]+$/.test(d)) return d; } catch (e) { }
  return '/data/adb/modules/sora_hub';
})();
let seq = 0;
function sh(cmd) {
  return new Promise((res) => {
    if (!window.ksu) { res({ errno: -1, stdout: '', stderr: 'no ksu' }); return; }
    const n = 'sorahub_cb_' + Date.now() + '_' + seq++;
    window[n] = (errno, stdout, stderr) => { delete window[n]; res({ errno, stdout: stdout || '', stderr: stderr || '' }); };
    try { ksu.exec(cmd, '{}', n); } catch (e) { delete window[n]; res({ errno: -1, stdout: '', stderr: String(e) }); }
  });
}
function hub(args) { return sh('sh ' + MOD + '/sorahub.sh ' + args); }
function parseKV(t) {
  const o = {};
  t.split('\n').forEach((l) => { const i = l.indexOf('='); if (i > 0) o[l.slice(0, i)] = l.slice(i + 1).trim(); });
  return o;
}

const store = {
  get() { try { return JSON.parse(localStorage.getItem('sorahub') || '{}'); } catch (e) { return {}; } },
  set(p) { try { localStorage.setItem('sorahub', JSON.stringify(p)); return true; } catch (e) { return false; } }
};

const S = Object.assign({ tab: 0, theme: 'Dusk', glass: 'Frosted', dim: 30, blur: 0, bgData: null, seen: {} }, store.get());
const GLASS = {
  Solid: 'Opaque cards, no blur.',
  Frosted: 'Soft frosted cards that blur what is behind them.',
  Liquid: 'Clear glass with bright edges and a light blur.'
};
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
  if (!GLASS[S.glass]) S.glass = 'Frosted';
  if (S.glass === 'Frosted' && src) Object.assign(vars, { sf: rgba(T.sf, S.bgData ? 0.72 : 0.8), sf2: rgba(T.sf2, 0.8), bd: 'blur(14px) saturate(1.2)' });
  if (S.glass === 'Liquid') Object.assign(vars, { sf: rgba(T.sf, src ? 0.16 : 0.5), sf2: rgba(T.sf2, src ? 0.3 : 0.6), bd: 'blur(5px) saturate(1.7) brightness(1.05)' });
  document.documentElement.dataset.glass = S.glass.toLowerCase();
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
  if (TABS[S.tab].leave) TABS[S.tab].leave();
  S.tab = i;
  const pill = document.querySelector('#pill i');
  if (pill) pill.style.transform = 'translateX(' + i * 100 + '%)';
  document.querySelectorAll('#pill button').forEach((b, j) => { if (j === i) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  const t = TABS[i];
  document.getElementById('title').innerHTML = t.title || esc(t.name);
  const v = document.getElementById('view');
  v.innerHTML = t.view();
  v.classList.remove('in');
  void v.offsetWidth;
  v.classList.add('in');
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
ACT.glass = (el) => { if (!GLASS[el.dataset.v]) return; S.glass = el.dataset.v; save(); applyTheme(); render(); };
ACT.clearbg = () => { S.bgData = null; save(); applyTheme(); render(); };

const GOV = {
  sugov_ext: ['MediaTek\u2019s extended schedutil. Follows the load like schedutil and adds MediaTek\u2019s own power and boost hooks.', 'Default on this phone. Best balance.'],
  schedutil: ['Follows the real load of each task using the scheduler\u2019s own numbers.', 'A clean, standard balance of speed and battery.'],
  performance: ['Always runs at the highest allowed speed.', 'Benchmarks and short gaming sessions. Runs hot and drains fast.'],
  powersave: ['Always runs at the lowest allowed speed.', 'Saving every bit of battery. Feels slow.'],
  conservative: ['Raises speed slowly and drops it quickly.', 'Light use where battery matters more than snappiness.'],
  ondemand: ['Jumps to full speed under load, then steps down.', 'Older behaviour; mostly for comparison.']
};
const IOS = {
  'mq-deadline': ['Keeps requests mostly in order, but gives each a deadline so none waits too long. Reads get priority.', 'Default. Safe all-rounder.'],
  kyber: ['Lightweight. Sets time targets for reads and writes and throttles whichever is causing delays.', 'Staying smooth while a big download or install runs in the background.'],
  bfq: ['Shares storage time fairly between apps, like a queue with turns. Most work per request.', 'Keeping the UI responsive during heavy writes. Uses a bit more CPU.'],
  none: ['No sorting; requests go straight to the storage chip, which has its own queue.', 'Benchmarks and testing.']
};
const RA = [128, 256, 512, 1024, 2048];
const TCPS = {
  bbr: ['Measures the real speed of the connection and paces data to match, instead of waiting for packets to get lost.', 'Mobile data and busy Wi-Fi.'],
  cubic: ['The classic Linux method: speeds up until packets get lost, then backs off.', 'Comparing against stock behaviour.'],
  reno: ['The oldest method. Grows slowly and halves its speed on every loss.', 'Testing only.']
};
const ZALGS = {
  lz4: ['Fastest to compress and decompress, but saves a little less memory.', 'Quick app switching.'],
  'lzo-rle': ['Slightly better compression than lz4 and a little slower.', 'A safe all-rounder.'],
  lzo: ['The older form of lzo-rle. Same compression, slightly slower.', 'Comparing against older kernels.'],
  zstd: ['Squeezes the most into zRAM but uses more CPU.', 'Keeping many apps open.']
};
const TUNE = { cfg: null, busy: false };

function firstDev(c, pre) {
  return Object.keys(c).filter((k) => k.startsWith(pre)).sort()[0];
}

function ioState(c) {
  const k = firstDev(c, 'io.');
  if (!k) return null;
  const raw = c[k], m = raw.match(/\[([^\]]+)\]/);
  return { cur: m ? m[1] : raw.trim(), list: raw.replace(/[[\]]/g, '').split(/\s+/).filter(Boolean), ra: +c['ra.' + k.slice(3)] };
}
const SAFE = /^[A-Za-z0-9_.-]+$/;

function policies(c) {
  return Object.keys(c).filter((k) => /^gov\.\d+$/.test(k)).map((k) => +k.slice(4)).sort((a, b) => a - b);
}

function freqsOf(c, n) {
  return (c['freqs.' + n] || '').split(/\s+/).filter(Boolean).map(Number).sort((a, b) => a - b);
}

function setHub(pairs) {
  const args = [];
  for (const [k, v] of pairs) {
    if (!SAFE.test(k) || !SAFE.test(String(v))) return Promise.resolve(false);
    args.push(k, String(v));
  }
  return hub('set ' + args.join(' ')).then((r) => {
    if (r.errno !== 0) toast('Some settings could not be applied');
    return r.errno === 0;
  });
}

function tuneLoad() {
  return hub('get').then((r) => { TUNE.cfg = r.errno === 0 ? parseKV(r.stdout) : {}; });
}

function profileOf(c) {
  const ps = policies(c);
  if (!ps.length) return null;
  const st = ps.map((n) => { const f = freqsOf(c, n); return { max: +c['max.' + n] === f[f.length - 1], min: +c['min.' + n] === f[0], half: +c['min.' + n] > f[0] }; });
  if (st.every((x) => x.max && x.min)) return 'Balanced';
  if (st.every((x) => x.max && x.half)) return 'Speed';
  if (st.every((x) => !x.max && x.min)) return 'Battery';
  return null;
}

function nearest(f, target) {
  return f.reduce((a, b) => Math.abs(b - target) < Math.abs(a - target) ? b : a, f[0]);
}

function zState(c) {
  if (!c.zalg) return null;
  const m = c.zalg.match(/\[([^\]]+)\]/);
  return { cur: m ? m[1] : c.zalg.trim(), list: c.zalg.replace(/[[\]]/g, '').split(/\s+/).filter(Boolean), gb: Math.round((num(c.zsize) || 0) / 1073741824), maxGb: Math.max(1, Math.floor((num(c.memkb) || 0) / 1048576)) };
}

function zramApply(alg, gb) {
  toast('Rebuilding zRAM\u2026');
  return setHub([['zram', alg + '.' + gb]]).then(() => tuneLoad()).then(render);
}

function tuneView() {
  const c = TUNE.cfg;
  if (!c) return '<section class="cd"><div class="mu">Reading current settings\u2026</div></section>';
  const ps = policies(c);
  if (!ps.length) return '<section class="cd"><h2 class="h2">CPU</h2><p class="mu sm">Sora Hub could not read the CPU settings. It needs root through KernelSU.</p></section>';
  const prof = profileOf(c);
  const pnames = ['Battery', 'Balanced', 'Speed'];
  const govList = (c['govs.' + ps[0]] || '').split(/\s+/).filter(Boolean);
  const govOpts = govList.map((g) => [g].concat(GOV[g] || ['', '']));
  let out = '<section class="cd"><div class="hrow"><h2 class="h2">Profile</h2>' + infoBtn('profile', 'profiles') + '</div>' +
    '<div class="opts" role="group" aria-label="Profile" style="grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 6px">' +
    pnames.map((n) => '<button class="opt" data-act="profile" data-v="' + n + '" aria-pressed="' + (n === prof) + '">' + n + '</button>').join('') + '</div>' +
    (prof ? '' : '<div class="mu xs" style="margin-top: 8px">Custom settings</div>') + '</section>';
  out += '<section class="cd stack"><h2 class="h2">CPU</h2>' + choiceGroup('gov', 'CPU governor', govOpts, c['gov.' + ps[0]]);
  ps.forEach((n, i) => {
    const f = freqsOf(c, n), cur = f.indexOf(+c['max.' + n]);
    const label = (ps.length > 1 ? (i === ps.length - 1 ? 'Big' : (i === 0 ? 'Little' : 'Mid')) + ' cores' : 'Cores') + ' highest speed';
    out += sliderRow('cpumax' + n, label, 0, f.length - 1, 1, cur < 0 ? f.length - 1 : cur, (x) => (f[x] / 1e6).toFixed(2) + ' GHz');
    INFO['cpumax' + n] = INFO.cpumax;
  });
  out += '</section>';
  const io = ioState(c);
  if (io) {
    const ri = RA.indexOf(io.ra);
    out += '<section class="cd stack"><h2 class="h2">Storage</h2>' + choiceGroup('io', 'I/O scheduler', io.list.map((g) => [g].concat(IOS[g] || ['', ''])), io.cur) +
      sliderRow('ra', 'Read-ahead', 0, RA.length - 1, 1, ri < 0 ? 0 : ri, (x) => RA[x] + ' KB') + '</section>';
  }
  const z = zState(c), sw = num(c.swap);
  if (z || sw !== null) {
    out += '<section class="cd stack"><h2 class="h2">Memory</h2>';
    if (z) out += choiceGroup('zalg', 'zRAM compression', z.list.map((g) => [g].concat(ZALGS[g] || ['', ''])), z.cur) +
      sliderRow('zs', 'zRAM size', 1, z.maxGb, 1, Math.min(z.maxGb, Math.max(1, z.gb)), (x) => x + ' GB');
    if (sw !== null) out += sliderRow('swap', 'Swappiness', 0, 200, 10, sw, String);
    out += '</section>';
  }
  if (c.tcps) out += '<section class="cd stack"><h2 class="h2">Network</h2>' + choiceGroup('tcp', 'TCP congestion control', c.tcps.split(/\s+/).filter(Boolean).map((g) => [g].concat(TCPS[g] || ['', ''])), c.tcp) + '</section>';
  out += '<section class="cd">' + toggleRow('keep', 'Keep after reboot', 'Apply these settings again at boot', c.keep === '1') + '</section>';
  return out;
}

function tuneAfter() {
  const c = TUNE.cfg;
  if (!c) { tuneLoad().then(() => { if (TABS[S.tab].name === 'Tune') render(); }); return; }
  policies(c).forEach((n) => {
    const f = freqsOf(c, n), sl = SLIDE['cpumax' + n];
    if (sl) sl.done = (x) => setHub([['max.' + n, f[x]]]).then(() => tuneLoad()).then(render);
  });
  if (SLIDE.zs) SLIDE.zs.done = (x) => zramApply(zState(c).cur, x);
  if (SLIDE.swap) SLIDE.swap.done = (x) => setHub([['swap', x]]).then(() => tuneLoad()).then(render);
  if (SLIDE.ra) SLIDE.ra.done = (x) => setHub([['ra', RA[x]]]).then(() => tuneLoad()).then(render);
}

ACT.pick = (el) => {
  const k = el.dataset.k, v = el.dataset.v, c = TUNE.cfg;
  if (!c) return;
  if (k === 'gov') setHub(policies(c).map((n) => ['gov.' + n, v])).then(() => tuneLoad()).then(render);
  if (k === 'zalg') { const z = zState(c); if (z && v !== z.cur) zramApply(v, Math.min(z.maxGb, Math.max(1, z.gb))); }
  if (k === 'tcp') setHub([['tcp', v]]).then(() => tuneLoad()).then(render);
  if (k === 'io') setHub([['io', v]]).then(() => tuneLoad()).then(render);
};

ACT.flip = (el) => {
  const k = el.dataset.k, on = el.getAttribute('aria-checked') !== 'true';
  if (!['keep', 'pause', 'care', 'night'].includes(k)) return;
  el.setAttribute('aria-checked', String(on));
  firstUse(k, on);
  setHub([[k, on ? 1 : 0]]).then(() => k === 'keep' ? tuneLoad() : battLoad()).then(render);
};

ACT.profile = (el) => {
  const c = TUNE.cfg, v = el.dataset.v;
  if (!c) return;
  const pairs = [];
  policies(c).forEach((n) => {
    const f = freqsOf(c, n), top = f[f.length - 1];
    pairs.push(['min.' + n, f[0]]);
    pairs.push(['max.' + n, v === 'Battery' ? nearest(f, top * 0.75) : top]);
    if (v === 'Speed') pairs.push(['min.' + n, nearest(f, top * 0.5)]);
  });
  setHub(pairs).then(() => tuneLoad()).then(render);
};

TABS.push({ order: 1, name: 'Tune', icon: ICON.Tune, view: tuneView, after: tuneAfter, leave: () => { TUNE.cfg = null; } });

const ROOT = { info: null, apps: null, allow: null, q: '', sys: false };

function bridge(fn, args) {
  return new Promise((res) => {
    const n = 'sorahub_cb_' + Date.now() + '_' + seq++;
    window[n] = (...r) => { delete window[n]; res(r); };
    try { fn(...args, n); } catch (e) { delete window[n]; res([-1, '']); }
  });
}
function ctl(args) { return bridge((...a) => sora.ctl(...a), [args]); }

function rootLoad() {
  return ctl('info').then(([code, out]) => {
    ROOT.info = code === 0 ? parseKV(out.replace(/ /g, '=')) : {};
    if (!(num(ROOT.info.flags) & 2)) return;
    return Promise.all([ctl('list'), ROOT.apps ? [ROOT.apps] : bridge((...a) => sora.apps(...a), [])]).then(([[lc, lo], [apps]]) => {
      ROOT.allow = new Set(lc === 0 ? lo.split('\n').filter(Boolean).map(Number) : []);
      ROOT.apps = (apps || []).filter((a) => a.pkg !== 'com.ripp3r.sorahub').sort((a, b) => a.label.localeCompare(b.label));
    });
  });
}

function rootRow(a) {
  const id = 'su-' + a.uid + '-' + esc(a.pkg).replace(/\./g, '_');
  return '<div class="row" data-q="' + esc((a.label + ' ' + a.pkg).toLowerCase()) + '"' + (a.system ? ' data-sys="1"' : '') + '><span class="rl" id="' + id + '">' + esc(a.label) +
    '<span class="rs">' + esc(a.pkg) + '</span></span><button class="sw" role="switch" aria-checked="' + ROOT.allow.has(a.uid) + '" aria-labelledby="' + id +
    '" data-act="su" data-uid="' + a.uid + '" data-pkg="' + esc(a.pkg) + '"><i></i></button></div>';
}

function rootView() {
  const i = ROOT.info;
  if (!i) return '<section class="cd"><div class="mu">Looking for KernelSU\u2026</div></section>';
  if (i.version === undefined) return '<section class="cd"><h2 class="h2">KernelSU not found</h2><p class="mu sm">This kernel has no KernelSU, so apps cannot be given superuser.</p></section>';
  const mgr = (num(i.flags) & 2) !== 0;
  let out = '<section class="cd"><div class="hrow"><h2 class="h2">KernelSU</h2><span class="chip' + (mgr ? '' : ' warn') + '">' + (mgr ? 'Manager' : 'Not manager') + '</span></div>' +
    '<div class="mu sm" style="margin-top: 6px">Version ' + esc(i.version) + '</div></section>';
  if (!mgr) return out + '<section class="cd"><p class="mu sm">KernelSU found, but this kernel does not trust Sora Hub as its manager. Install a Sora kernel, or uninstall the KernelSU app so the kernel picks Sora Hub.</p></section>';
  if (!ROOT.apps) return out + '<section class="cd"><div class="mu">Reading apps\u2026</div></section>';
  return out + '<section class="cd stack"><h2 class="h2">Superuser</h2><input id="su-q" class="q" type="search" placeholder="Search apps" aria-label="Search apps" value="' + esc(ROOT.q) + '">' +
    '<div class="row"><span class="rl" id="t-susys">Show system apps</span><button class="sw" role="switch" aria-checked="' + ROOT.sys + '" aria-labelledby="t-susys" data-act="susys"><i></i></button></div>' +
    '<div id="su-list">' + ROOT.apps.map(rootRow).join('') + '</div></section>';
}

function rootFilter() {
  const q = ROOT.q.trim().toLowerCase();
  document.querySelectorAll('#su-list .row').forEach((r) => {
    r.hidden = (!!r.dataset.sys && !ROOT.sys) || (!!q && !r.dataset.q.includes(q));
  });
}

function rootAfter() {
  if (!ROOT.info) { rootLoad().then(() => { if (TABS[S.tab].name === 'Root') render(); }); return; }
  const q = document.getElementById('su-q');
  if (q) { q.addEventListener('input', () => { ROOT.q = q.value; rootFilter(); }); rootFilter(); }
}

ACT.susys = (el) => { ROOT.sys = !ROOT.sys; el.setAttribute('aria-checked', String(ROOT.sys)); rootFilter(); };
ACT.su = (el) => {
  const on = el.getAttribute('aria-checked') !== 'true', uid = +el.dataset.uid;
  el.disabled = true;
  ctl('set ' + uid + ' ' + el.dataset.pkg + ' ' + (on ? 1 : 0)).then(([code]) => {
    el.disabled = false;
    if (code !== 0) { toast('KernelSU refused the change'); return; }
    if (on) ROOT.allow.add(uid); else ROOT.allow.delete(uid);
    document.querySelectorAll('[data-act="su"][data-uid="' + uid + '"]').forEach((b) => b.setAttribute('aria-checked', String(on)));
  });
};

if (window.sora) TABS.push({ order: 2, name: 'Root', icon: ICON.Root, view: rootView, after: rootAfter, leave: () => { ROOT.info = null; } });

const KSUD = '/data/adb/ksud';
const MODID = /^[a-zA-Z][a-zA-Z0-9._-]+$/;
const MODS = { list: null, log: null, title: '', busy: false, reboot: false };

function modsLoad() {
  return sh(KSUD + ' module list').then((r) => {
    let l = false;
    if (r.errno === 0) { try { l = JSON.parse(r.stdout); } catch (e) { l = false; } }
    MODS.list = Array.isArray(l) ? l.filter((m) => MODID.test(m.id || '')) : false;
    if (MODS.list && MODS.list.some((m) => m.update === 'true' || m.remove === 'true')) MODS.reboot = true;
  });
}

function modRow(m) {
  const on = m.enabled === 'true', gone = m.remove === 'true', id = 'm-' + esc(m.id).replace(/\./g, '_');
  const sub = [m.version, m.author ? 'by ' + m.author : ''].filter(Boolean).join(' \u00B7 ');
  return '<div class="mod"><div class="row"><span class="rl" id="' + id + '">' + esc(m.name || m.id) + '<span class="rs">' + esc(sub) + '</span></span>' +
    '<button class="sw" role="switch" aria-checked="' + on + '" aria-labelledby="' + id + '" data-act="modsw" data-id="' + esc(m.id) + '"' + (gone ? ' disabled' : '') + '><i></i></button></div>' +
    (m.description ? '<p class="mu sm">' + esc(m.description) + '</p>' : '') +
    '<div class="mrow">' + (m.action === 'true' && window.sora && !gone ? '<button class="btn ghost sm" data-act="modact" data-id="' + esc(m.id) + '"' + (MODS.busy ? ' disabled' : '') + '>Action</button>' : '') + (m.update === 'true' ? '<span class="chip">Updated, reboot to apply</span>' : '') + (gone ? '<span class="chip warn">Removed after reboot</span>' : '') +
    '<button class="btn ghost sm" data-act="modrm" data-id="' + esc(m.id) + '" data-undo="' + gone + '">' + (gone ? 'Keep' : 'Remove') + '</button></div></div>';
}

function modsView() {
  const kc = window.sora ? kernModCard() : '';
  if (MODS.list === null) return kc + '<section class="cd"><div class="mu">Reading modules\u2026</div></section>';
  if (MODS.list === false) return kc + '<section class="cd"><h2 class="h2">Modules</h2><p class="mu sm">KernelSU\u2019s ksud was not found, or Sora Hub has no root.</p></section>';
  let out = kc;
  if (window.sora) {
    out += '<section class="cd stack"><h2 class="h2">Install module</h2><button class="btn" data-act="flash"' + (MODS.busy ? ' disabled' : '') + '>' + (MODS.busy ? 'Installing\u2026' : 'Install from file') + '</button>' +
      (MODS.log ? (MODS.title ? '<div class="mu sm">' + esc(MODS.title) + '</div>' : '') + '<pre id="m-log" class="term" aria-live="polite">' + esc(MODS.log.join('\n')) + '</pre>' : '') + '</section>';
  }
  if (MODS.reboot && !MODS.busy) out += '<section class="cd"><div class="hrow"><span class="mu sm">Reboot to apply module changes.</span><button class="btn sm" data-act="reboot" style="flex: none">Reboot</button></div></section>';
  out += '<section class="cd stack"><h2 class="h2">Installed</h2>' + (MODS.list.length ? MODS.list.map(modRow).join('') : '<p class="mu sm">No modules installed.</p>') + '</section>';
  return out;
}

function modsAfter() {
  if (MODS.list === null) { modsLoad().then(() => { if (TABS[S.tab].name === 'Modules') render(); }); return; }
  const pre = document.getElementById('m-log');
  if (pre) pre.scrollTop = pre.scrollHeight;
}

function modStream(title, start) {
  if (MODS.busy || !window.sora) return;
  MODS.busy = true; MODS.log = []; MODS.title = title; render();
  window.scrollTo(0, 0);
  const n = 'sorahub_stream_' + Date.now() + '_' + seq++;
  window[n] = (kind, v) => {
    if (kind === 'line') {
      MODS.log.push(v);
      const pre = document.getElementById('m-log');
      if (pre) { pre.textContent += (pre.textContent ? '\n' : '') + v; pre.scrollTop = pre.scrollHeight; }
      return;
    }
    delete window[n];
    MODS.busy = false;
    if (v === -2) MODS.log = null;
    else { MODS.log.push(v === 0 ? '- Done' : '! Failed with code ' + v); if (v === 0 && title === 'Install') MODS.reboot = true; }
    modsLoad().then(() => { if (TABS[S.tab].name === 'Modules') render(); });
  };
  start(n);
}
ACT.flash = () => modStream('Install', (n) => sora.flash(n));
ACT.modact = (el) => { const id = el.dataset.id; if (MODID.test(id)) modStream('Action: ' + id, (n) => sora.action(id, n)); };
ACT.modsw = (el) => {
  const id = el.dataset.id, on = el.getAttribute('aria-checked') !== 'true';
  if (!MODID.test(id)) return;
  el.disabled = true;
  sh(KSUD + ' module ' + (on ? 'enable ' : 'disable ') + id).then((r) => {
    if (r.errno !== 0) toast('Could not change ' + id);
    else MODS.reboot = true;
    return modsLoad();
  }).then(render);
};
ACT.modrm = (el) => {
  const id = el.dataset.id;
  if (!MODID.test(id)) return;
  sh(KSUD + ' module ' + (el.dataset.undo === 'true' ? 'undo-uninstall ' : 'uninstall ') + id).then((r) => {
    if (r.errno !== 0) toast('Could not change ' + id);
    return modsLoad();
  }).then(render);
};
ACT.reboot = () => { sh('/system/bin/svc power reboot || /system/bin/reboot'); };

TABS.push({ order: 4, name: 'Modules', icon: ICON.Modules, view: modsView, after: modsAfter, leave: () => { if (!MODS.busy) MODS.list = null; } });

const FCC = [500, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 0];
const BATT = { cfg: null, live: null };

function battLoad() {
  return Promise.all([hub('get'), hub('stats')]).then(([g, st]) => {
    BATT.cfg = g.errno === 0 ? parseKV(g.stdout) : {};
    BATT.live = st.errno === 0 ? parseKV(st.stdout) : {};
  });
}

function battView() {
  const c = BATT.cfg, d = BATT.live || {};
  if (!c) return '<section class="cd"><div class="mu">Reading charging settings\u2026</div></section>';
  const has = (k) => c[k] !== undefined;
  if (!['chgstop', 'fcc', 'pause', 'care', 'night'].some(has)) return '<section class="cd"><h2 class="h2">Charging</h2><p class="mu sm">This kernel does not offer charging controls, or Sora Hub has no root.</p></section>';
  const tl = num(d.tlevel), tm = num(d.tmax), cap = num(d.cap);
  let out = '<section class="cd"><div class="hrow"><h2 class="h2">Battery</h2><span class="chip">' + (cap === null ? dash : cap + '%') + '</span></div>' +
    '<div class="mu sm" style="margin-top: 6px">' + esc(d.status || dash) + (tl > 0 ? ' \u00B7 limited by heat, level ' + tl + (tm ? ' of ' + tm : '') : '') + '</div></section>';
  out += '<section class="cd stack"><h2 class="h2">Charging</h2>';
  if (has('chgstop')) out += sliderRow('chgstop', 'Stop charging at', 50, 100, 5, num(c.chgstop) || 100, (x) => x >= 100 ? 'Off' : x + '%');
  if (has('fcc')) {
    const fi = FCC.indexOf(num(c.fcc) || 0);
    out += sliderRow('fcc', 'Max charge current', 0, FCC.length - 1, 1, fi < 0 ? FCC.length - 1 : fi, (x) => FCC[x] ? (FCC[x] / 1000).toFixed(1) + ' A' : 'No limit');
  }
  if (has('pause')) out += toggleRow('pause', 'Pause charging', 'Run from the charger only', c.pause === '1');
  if (has('care')) out += toggleRow('care', 'Battery care', 'Slightly lower full charge', c.care === '1');
  if (has('night')) out += toggleRow('night', 'Overnight charging', 'Hold at 80% overnight', c.night === '1');
  return out + '</section>';
}

function battAfter() {
  if (!BATT.cfg) { battLoad().then(() => { if (TABS[S.tab].name === 'Battery') render(); }); return; }
  if (SLIDE.chgstop) SLIDE.chgstop.done = (x) => setHub([['chgstop', x]]).then(battLoad).then(render);
  if (SLIDE.fcc) SLIDE.fcc.done = (x) => setHub([['fcc', FCC[x]]]).then(battLoad).then(render);
}

TABS.push({ order: 3, name: 'Battery', icon: ICON.Battery, view: battView, after: battAfter, leave: () => { BATT.cfg = null; } });

function aboutView() {
  const hasBg = !!(S.bgData || THEMES[S.theme].img);
  delete SLIDE.dim; delete SLIDE.blur;
  const bgSliders = hasBg ? sliderRow('dim', 'Dim', 0, 80, 5, S.dim, (x) => x + '%') + (S.bgData ? sliderRow('blur', 'Blur', 0, 20, 1, S.blur, (x) => x + ' px') : '') : '';
  return '<div class="logo"><svg width="64" height="64" viewBox="0 0 108 108" aria-hidden="true" style="border-radius: 22px"><defs><linearGradient id="logo-bg" gradientUnits="userSpaceOnUse" x1="54" y1="0" x2="54" y2="108"><stop offset="0" stop-color="#43286A"></stop><stop offset="1" stop-color="#160F26"></stop></linearGradient><radialGradient id="logo-pet" gradientUnits="userSpaceOnUse" cx="54" cy="56" r="28"><stop offset="0" stop-color="#FFF0F6"></stop><stop offset="0.45" stop-color="#FFB3D2"></stop><stop offset="1" stop-color="#FF86B6"></stop></radialGradient></defs><path d="M0 0H108V108H0Z" fill="url(#logo-bg)"></path><path d="M54 51C46 47 44 36 48.5 29L54 32.5L59.5 29C64 36 62 47 54 51ZM58.76 54.45C60.09 45.61 69.93 40.31 77.98 42.43L76.35 48.74L81.38 52.89C76.11 59.33 65.03 60.83 58.76 54.45ZM56.94 60.05C65.76 58.58 73.85 66.3 74.32 74.61L67.81 75.01L65.42 81.08C57.67 78.06 52.82 67.98 56.94 60.05ZM51.06 60.05C55.18 67.98 50.33 78.06 42.58 81.08L40.19 75.01L33.68 74.61C34.15 66.3 42.24 58.58 51.06 60.05ZM49.24 54.45C42.97 60.83 31.89 59.33 26.62 52.89L31.65 48.74L30.02 42.43C38.07 40.31 47.91 45.61 49.24 54.45Z" fill="url(#logo-pet)"></path><path d="M50.4 56A3.6 3.6 0 1 0 57.6 56A3.6 3.6 0 1 0 50.4 56Z" fill="#FFB48C"></path></svg>' +
    '<div class="mu sm" id="mod-ver">Companion for the Sora kernel · by Ripp3r</div></div>' +
    '<section class="cd"><h2 class="h2">Theme</h2><div class="themes">' +
    Object.keys(THEMES).map((n) => '<button class="th" data-act="theme" data-v="' + n + '" aria-pressed="' + (n === S.theme) + '"><span style="background: ' + THEMES[n].bg + '"><i style="background: ' + THEMES[n].sw + '"></i></span>' + n + '</button>').join('') +
    '</div></section>' +
    '<section class="cd stack"><h2 class="h2">Card style</h2><div class="opts" role="group" aria-label="Card style" style="grid-template-columns: repeat(3, minmax(0, 1fr))">' +
    Object.keys(GLASS).map((n) => '<button class="opt" data-act="glass" data-v="' + n + '" aria-pressed="' + (n === S.glass) + '">' + (n === 'Liquid' ? 'Liquid glass' : n === 'Frosted' ? 'Frosted glass' : n) + '</button>').join('') +
    '</div><div class="mu sm">' + esc(GLASS[S.glass]) + '</div></section>' +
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


const HOME = { hist: [], timer: null, last: null, kver: null };
const num = (v) => (v === undefined || v === '' || isNaN(+v)) ? null : +v;
const dash = '\u2014';

const UPD = { info: null };

function updCard() {
  const u = UPD.info;
  if (!u) return '';
  const notes = String(u.notes || '').split('\n').map((l) => l.replace(/^- /, '').trim()).filter(Boolean).slice(0, 4);
  return '<section class="cd hl stack" id="upd"><div class="hrow"><h2 class="h2">Update available</h2><span class="chip">' + esc(u.name) + '</span></div>' +
    (notes.length ? '<div class="mu sm">' + notes.map(esc).join('<br>') + '</div>' : '') +
    '<button class="btn" data-act="upd">' + svg(ICON.download, 18) + 'Download update</button></section>';
}

ACT.upd = () => { if (UPD.info && window.ksu && ksu.openExternal) ksu.openExternal(UPD.info.apk); };

function checkUpdate() {
  if (!window.sora || !sora.update) return;
  bridge((cb) => sora.update(cb), []).then(([u]) => {
    if (!u || !u.apk) return;
    UPD.info = u;
    if (TABS[S.tab].name === 'Home' && !document.getElementById('upd')) document.getElementById('view').insertAdjacentHTML('afterbegin', updCard());
  });
}

const KERN = { info: null, dl: null, err: '', saved: '', log: null, busy: false, done: null };

function kLog() {
  if (!KERN.log) return '';
  let out = '<pre id="k-log" class="term" aria-live="polite">' + esc(KERN.log.join('\n')) + '</pre>';
  if (!KERN.busy && KERN.done === 0) out += '<div class="hrow"><span class="mu sm">Kernel installed. Reboot to start it.</span><button class="btn sm" data-act="reboot" style="flex: none">Reboot</button></div>';
  return out;
}

function kernCard() {
  const k = KERN.info;
  if (!k) return '';
  const notes = String(k.notes || '').split('\n').map((l) => l.replace(/^- /, '').trim()).filter(Boolean).slice(0, 4);
  let body = '';
  if (typeof KERN.dl === 'number') {
    body = '<div class="mu sm">Downloading\u2026 ' + KERN.dl + '%</div><div style="height: 8px; border-radius: 4px; background: var(--ln)"><div style="width: ' + KERN.dl + '%; height: 100%; border-radius: 4px; background: var(--ac)"></div></div>';
  } else if (KERN.dl === 'ok') {
    if (!KERN.log) body = '<div class="mu sm">Downloaded and checked against the release. Install it now, or save the zip to flash it yourself.</div>' +
      '<div class="btns"><button class="btn" data-act="kinst"' + (KERN.busy ? ' disabled' : '') + '>Install with Sora Hub</button><button class="btn ghost" data-act="ksave">Save to Downloads</button></div>';
  } else {
    body = '<button class="btn" data-act="kdl">' + svg(ICON.download, 18) + 'Download (' + (k.size / 1048576).toFixed(1) + ' MB)</button>';
  }
  return '<section class="cd hl stack" id="kern"><div class="hrow"><h2 class="h2">Kernel update</h2><span class="chip">' + esc(k.name) + '</span></div>' +
    '<div class="mu sm">Running ' + esc(k.running) + '</div>' +
    (notes.length ? '<div class="mu sm">' + notes.map(esc).join('<br>') + '</div>' : '') + body +
    (KERN.err ? '<div class="sm" style="color: var(--wm)">' + esc(KERN.err) + '</div>' : '') +
    (KERN.saved ? '<div class="mu sm">' + esc(KERN.saved) + '</div>' : '') + kLog() + '</section>';
}

function kernModCard() {
  return '<section class="cd stack" id="kcard"><h2 class="h2">Kernel</h2><div class="mu sm">Flash an AnyKernel3 zip. Sora Hub first backs up boot and system_dlkm to Download/SoraHub/backup.</div>' +
    '<button class="btn" data-act="kflash"' + (KERN.busy ? ' disabled' : '') + '>' + (KERN.busy ? 'Flashing\u2026' : 'Flash kernel zip') + '</button>' + kLog() + '</section>';
}

function kRefresh() {
  const a = document.getElementById('kern'), b = document.getElementById('kcard');
  if (a) a.outerHTML = kernCard();
  if (b) b.outerHTML = kernModCard();
  const pre = document.getElementById('k-log');
  if (pre) pre.scrollTop = pre.scrollHeight;
}

function kStream(start) {
  if (KERN.busy || !window.sora) return;
  KERN.busy = true; KERN.log = []; KERN.done = null; kRefresh();
  const n = 'sorahub_kern_' + Date.now() + '_' + seq++;
  window[n] = (kind, v) => {
    if (kind === 'line') {
      KERN.log.push(v);
      const pre = document.getElementById('k-log');
      if (pre) { pre.textContent += (pre.textContent ? '\n' : '') + v; pre.scrollTop = pre.scrollHeight; }
      return;
    }
    delete window[n];
    KERN.busy = false; KERN.done = v;
    if (v === -2) KERN.log = null;
    else KERN.log.push(v === 0 ? '- Done' : '! Failed with code ' + v);
    kRefresh();
  };
  start(n);
}

ACT.kdl = () => {
  if (!window.sora || typeof KERN.dl === 'number' || KERN.dl === 'ok') return;
  KERN.dl = 0; KERN.err = ''; kRefresh();
  const n = 'sorahub_kdl_' + Date.now() + '_' + seq++;
  window[n] = (kind, v) => {
    if (kind === 'progress') { KERN.dl = v; kRefresh(); return; }
    delete window[n];
    if (kind === 'done') KERN.dl = 'ok';
    else { KERN.dl = null; KERN.err = 'Download failed: ' + v; }
    kRefresh();
  };
  sora.kernelDownload(n);
};
ACT.kinst = () => kStream((n) => sora.kernelInstall(n));
ACT.kflash = () => kStream((n) => sora.kernelFlash(n));
ACT.ksave = () => bridge((cb) => sora.kernelSave(cb), []).then(([c, p]) => { KERN.saved = c === 0 ? 'Saved to ' + p : 'Saving to Downloads failed.'; kRefresh(); });

function checkKernel() {
  if (!window.sora || !sora.kernelUpdate) return;
  bridge((cb) => sora.kernelUpdate(cb), []).then(([k]) => {
    if (!k || !k.name) return;
    KERN.info = k;
    if (TABS[S.tab].name === 'Home' && !document.getElementById('kern')) document.getElementById('view').insertAdjacentHTML('afterbegin', kernCard());
  });
}

function kver(v) {
  const m = /^Linux version (\S+) \(([^)]*)\)/.exec(v || '');
  if (!m) return null;
  const b = / #(\d+) /.exec(v), d = /(\w{3} \w{3} +\d+ [\d:]+ \w+ \d{4})\s*$/.exec(v);
  return { rel: m[1], by: m[2], build: b ? b[1] : null, date: d ? d[1] : null };
}

function kverFill() {
  const k = HOME.kver;
  if (!k) return;
  setText('h-krel', k.rel);
  setText('h-kinfo', [k.by === 'sora@sora-ci' ? 'Sora CI' : k.by, k.date].filter(Boolean).join(' \u00B7 '));
  const c = document.getElementById('h-kbuild');
  if (c && k.build) { c.textContent = 'Build ' + k.build; c.hidden = false; }
}

function homeView() {
  return kernCard() + updCard() + '<section class="cd"><div class="hrow"><h2 class="h2">Kernel</h2><span class="chip" id="h-kbuild" hidden></span></div>' +
    '<div class="mid" id="h-krel" style="margin-top: 6px; overflow-wrap: anywhere">' + dash + '</div><div class="mu xs" id="h-kinfo" style="margin-top: 4px"></div></section>' +
    '<section class="cd"><div style="display: flex; align-items: center; gap: 18px">' +
    '<svg width="120" height="120" viewBox="0 0 124 124" role="img" aria-labelledby="h-cap"><circle cx="62" cy="62" r="52" fill="none" stroke-width="12" style="stroke: var(--ln)"></circle>' +
    '<circle id="h-ring" cx="62" cy="62" r="52" fill="none" stroke-width="12" stroke-linecap="round" stroke-dasharray="0 326.7" stroke-opacity="0" transform="rotate(-90 62 62)" style="stroke: var(--ac); transition: stroke-dasharray .6s"></circle>' +
    '<text id="h-cap" x="62" y="62" text-anchor="middle" font-size="28" font-weight="600" style="fill: var(--tx); font-family: var(--hf)">' + dash + '</text>' +
    '<text id="h-st" x="62" y="82" text-anchor="middle" font-size="12" style="fill: var(--mu); font-family: var(--bf)"></text></svg>' +
    '<div style="display: flex; flex-direction: column; gap: 6px; min-width: 0"><span class="mu xs" id="h-plabel">Battery power</span>' +
    '<span class="big"><span id="h-w">' + dash + '</span><span class="mu" style="font-size: 20px"> W</span></span>' +
    '<span class="mu sm" id="h-va">' + dash + '</span><span class="chip warn" id="h-cap-chip" style="align-self: flex-start" hidden></span></div></div>' +
    '<svg width="100%" height="44" viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden="true" style="display: block; margin-top: 14px"><path id="h-spark" d="" fill="none" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" style="stroke: var(--ac)"></path></svg>' +
    '<div class="mu" style="display: flex; justify-content: space-between; font-size: 11px; margin-top: 4px"><span>2 min ago</span><span>now</span></div></section>' +
    '<section class="cd"><div class="hrow"><h2 class="h2">CPU</h2><span class="chip" id="h-ctemp">' + dash + '</span></div>' +
    '<div id="h-cores" style="display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 6px; align-items: end; height: 64px; margin-top: 14px"></div>' +
    '<div class="grid2" id="h-clusters" style="margin-top: 14px"></div></section>' +
    '<div class="grid2"><section class="cd" style="border-radius: 24px; padding: 18px"><div class="mu xs">GPU</div><div class="mid" style="margin-top: 6px"><span id="h-gpu">' + dash + '</span><span class="mu" style="font-size: 13px"> MHz</span></div>' +
    '<div style="height: 8px; border-radius: 4px; background: var(--ln); margin-top: 12px"><div id="h-gbar" style="width: 0; height: 100%; border-radius: 4px; background: var(--ac); transition: width .6s"></div></div></section>' +
    '<section class="cd" style="border-radius: 24px; padding: 18px"><div class="mu xs">Memory</div><div class="mid" style="margin-top: 6px"><span id="h-mem">' + dash + '</span><span class="mu" style="font-size: 13px" id="h-memt"></span></div>' +
    '<div style="height: 8px; border-radius: 4px; background: var(--ln); margin-top: 12px"><div id="h-mbar" style="width: 0; height: 100%; border-radius: 4px; background: var(--ac); transition: width .6s"></div></div>' +
    '<div class="mu xs" id="h-zram" style="margin-top: 8px"></div></section></div>';
}

function setText(id, t) { const e = document.getElementById(id); if (e) e.textContent = t; }

function homeUpdate(d) {
  if (!document.getElementById('h-ring')) return;
  const cap = num(d.cap), uv = num(d.uv), ua = num(d.ua), bt = num(d.btemp);
  if (cap !== null) {
    document.getElementById('h-ring').setAttribute('stroke-dasharray', (326.7 * cap / 100).toFixed(1) + ' 326.7');
    document.getElementById('h-ring').setAttribute('stroke-opacity', cap > 0 ? '1' : '0');
    setText('h-cap', cap + '%');
  }
  const charging = /charging/i.test(d.status || '') && !/dis/i.test(d.status || '');
  setText('h-st', charging ? 'charging' : (d.status || '').toLowerCase());
  setText('h-plabel', charging ? 'Charging power' : 'Battery power');
  const w = uv !== null && ua !== null ? Math.abs(uv * ua) / 1e12 : null;
  setText('h-w', w === null ? dash : w.toFixed(1));
  setText('h-va', [uv !== null ? (uv / 1e6).toFixed(2) + ' V' : null, ua !== null ? (Math.abs(ua) / 1e6).toFixed(2) + ' A' : null, bt !== null ? (bt / 10).toFixed(1) + ' \u00B0C' : null].filter(Boolean).join(' \u00B7 ') || dash);
  const tl = num(d.tlevel), tm = num(d.tmax), chip = document.getElementById('h-cap-chip');
  chip.hidden = !(tl > 0);
  if (tl > 0) chip.textContent = 'Thermal cap ' + tl + (tm ? ' / ' + tm : '');
  if (w !== null) { HOME.hist.push(w); if (HOME.hist.length > 60) HOME.hist.shift(); }
  const mx = Math.max(1, ...HOME.hist);
  document.getElementById('h-spark').setAttribute('d', HOME.hist.map((v, i) => (i ? 'L' : 'M') + (i * 300 / 59).toFixed(1) + ' ' + (40 - v / mx * 36).toFixed(1)).join(' '));
  const ct = num(d.ctemp);
  setText('h-ctemp', ct ? (ct / 1000).toFixed(0) + ' \u00B0C' : dash);
  const pols = Object.keys(d).filter((k) => /^policy\d+$/.test(k)).sort((a, b) => +a.slice(6) - +b.slice(6)).map((k) => { const [cpus, max] = d[k].split('|'); return { cpus: cpus.trim().split(/\s+/).map(Number), max: +max }; });
  const maxOf = (c) => (pols.find((p) => p.cpus.includes(c)) || { max: 0 }).max;
  const cores = Object.keys(d).filter((k) => /^f\d+$/.test(k)).map((k) => +k.slice(1)).sort((a, b) => a - b);
  document.getElementById('h-cores').innerHTML = cores.map((c) => { const f = num(d['f' + c]) || 0, m = maxOf(c) || 1; return '<div title="CPU ' + c + '" style="height: ' + Math.max(6, Math.round(f / m * 100)) + '%; border-radius: 8px; background: var(--ac); opacity: ' + (pols.length > 1 && pols[pols.length - 1].cpus.includes(c) ? 1 : 0.6) + '; transition: height .6s"></div>'; }).join('');
  document.getElementById('h-clusters').innerHTML = pols.map((p, i) => { const avg = p.cpus.reduce((a, c) => a + (num(d['f' + c]) || 0), 0) / p.cpus.length; return '<div><div class="mu xs">' + p.cpus.length + ' \u00D7 ' + (i === pols.length - 1 && pols.length > 1 ? 'big' : 'little') + ' cores</div><div style="font: 600 18px var(--hf); margin-top: 2px' + (i === pols.length - 1 && pols.length > 1 ? '; color: var(--ac)' : '') + '">' + (avg / 1e6).toFixed(2) + ' GHz</div></div>'; }).join('');
  const g = (d.gpu || '').split(/\s+/), gl = (d.gload || '').split(/\s+/);
  setText('h-gpu', g[1] ? Math.round(+g[1] / 1000) : dash);
  document.getElementById('h-gbar').style.width = (num(gl[0]) || 0) + '%';
  const mt = num(d.MemTotal), ma = num(d.MemAvailable), st = num(d.SwapTotal), sf = num(d.SwapFree);
  if (mt) {
    setText('h-mem', ((mt - ma) / 1048576).toFixed(1));
    setText('h-memt', ' / ' + (mt / 1048576).toFixed(1) + ' GB');
    document.getElementById('h-mbar').style.width = Math.round((mt - ma) / mt * 100) + '%';
  }
  setText('h-zram', st ? 'zRAM ' + ((st - sf) / 1048576).toFixed(1) + ' / ' + (st / 1048576).toFixed(1) + ' GB' : '');
}

function homePoll() {
  hub('stats').then((r) => { if (r.errno === 0) { HOME.last = parseKV(r.stdout); homeUpdate(HOME.last); } });
}

function homeStart() {
  if (HOME.kver) kverFill();
  else sh('cat /proc/version').then((r) => { HOME.kver = kver(r.stdout.trim()); kverFill(); });
  if (HOME.last) homeUpdate(HOME.last);
  homePoll();
  clearInterval(HOME.timer);
  HOME.timer = setInterval(() => { if (!document.hidden) homePoll(); }, 2000);
}

function homeStop() { clearInterval(HOME.timer); HOME.timer = null; }

TABS.push({ order: 0, name: 'Home', title: 'Sora <span class="ac">Hub</span>', icon: ICON.Home, view: homeView, after: homeStart, leave: homeStop });

TABS.push({ order: 9, name: 'About', icon: ICON.About, view: aboutView, after: aboutAfter });

function hideSplash() {
  const el = document.getElementById('splash');
  if (!el) return;
  el.classList.add('gone');
  setTimeout(() => el.remove(), 500);
}

function boot() {
  const chip = document.getElementById('root-chip');
  const shown = new Promise((res) => setTimeout(res, 450));
  let ready = Promise.resolve();
  if (!window.ksu) { chip.textContent = 'Open in KernelSU'; chip.className = 'chip warn'; }
  else ready = sh('id -u').then((r) => { if (r.stdout.trim() !== '0') { chip.textContent = 'No root'; chip.className = 'chip warn'; } });
  Promise.all([shown, ready]).then(hideSplash, hideSplash);
  TABS.sort((a, b) => a.order - b.order);
  if (!THEMES[S.theme]) S.theme = 'Dusk';
  applyTheme();
  render();
  checkUpdate();
  checkKernel();
}

boot();
