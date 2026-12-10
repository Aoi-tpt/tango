'use strict';

/* =========================================================
   単語帳 — フォルダ分け / 辞書モード / ランダム出題 / テーマ
   データは端末内 (localStorage) に保存
   ========================================================= */

const STORE_KEY = 'vocab-book-v1';

/* ---------- アイコン ---------- */
const I = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h4v4M4 20L20 4M20 16v4h-4M15 15l5 5M4 4l5 5"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9z"/><path d="M19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2-2.2-.8 2.2-.8z" opacity=".7"/></svg>',
  circle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="12" cy="12" r="7.5"/></svg>',
};

/* ---------- テーマ ---------- */
const PRESETS = [
  { id: 'greige',   name: 'グレージュ', light: { bg: '#f6f4f0', text: '#33302c', accent: '#a8988a' }, dark: { bg: '#1c1c1e', text: '#ecebe8', accent: '#b9a999' } },
  { id: 'mist',     name: 'ミスト', icon: { hue: 182, sat: 1 }, light: { bg: '#eef3f2', text: '#1f3433', accent: '#4f8583' }, dark: { bg: '#0f1716', text: '#e3eeed', accent: '#86bcb8' } },
  { id: 'standard', name: '標準',   light: { bg: '#f6f6f3', text: '#1d1d1f', accent: '#2f6fde' }, dark: { bg: '#111214', text: '#f2f2f4', accent: '#5b9bff' } },
  { id: 'washi',    name: '和紙',   light: { bg: '#f4ecdf', text: '#3b2f22', accent: '#b0602c' }, dark: { bg: '#1d1813', text: '#eadfcd', accent: '#e0965a' } },
  { id: 'mint',     name: 'ミント', light: { bg: '#eef6f2', text: '#16302a', accent: '#1f9d76' }, dark: { bg: '#0f1a17', text: '#dff1ea', accent: '#3ccf9f' } },
  { id: 'sakura',   name: 'さくら', light: { bg: '#fbf1f3', text: '#3a1f27', accent: '#d14d72' }, dark: { bg: '#1c1215', text: '#f6e3e8', accent: '#ff7fa3' } },
  { id: 'navy',     name: 'ネイビー', light: { bg: '#eef1f8', text: '#18203a', accent: '#4757c9' }, dark: { bg: '#0e1222', text: '#e4e8f7', accent: '#8592ff' } },
  { id: 'lavender', name: 'ラベンダー', light: { bg: '#f4f0fa', text: '#2b2140', accent: '#7c4dce' }, dark: { bg: '#16121f', text: '#ece5f8', accent: '#b48cff' } },
  { id: 'citrus',   name: 'シトラス', light: { bg: '#fbf7ea', text: '#2e2a1a', accent: '#d9821e' }, dark: { bg: '#1a1710', text: '#f3ecd6', accent: '#ffb347' } },
  { id: 'mono',     name: 'モノクロ', light: { bg: '#ffffff', text: '#111111', accent: '#111111' }, dark: { bg: '#000000', text: '#f5f5f5', accent: '#f5f5f5' } },
];

const FOLDER_COLORS = ['#c97b74', '#d49a6a', '#cfae5f', '#8fae7e', '#6fa3a0', '#7d9cc4',
                       '#8b86c2', '#b08cb8', '#d39bb0', '#a08c7a', '#8a969e', '#5b5753'];
const PAPERS = [['plain', '無地'], ['dot', 'ドット'], ['rule', '罫線'], ['grid', '方眼'], ['cloth', '布']];

/* ---------- 色ユーティリティ ---------- */
function hexToRgb(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r, g, b) { return '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); }
function mix(a, b, t) { // t = b の割合
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
function luminance(hex) {
  const c = hexToRgb(hex).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const isLight = hex => luminance(hex) > 0.45;

/* ---------- かな・文字列ユーティリティ ---------- */
const collator = new Intl.Collator('ja', { sensitivity: 'base', numeric: true });
function toHira(s) { return s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)); }
function norm(s) { return toHira((s || '').normalize('NFKC').toLowerCase()); }
function isKana(s) { return /^[ぁ-ゟ゠-ヿー・\s]+$/.test((s || '').normalize('NFKC')); }
const ROWS = ['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ'];
const ROW_CHARS = ['あいうえおぁぃぅぇぉ', 'かきくけこ', 'さしすせそ', 'たちつてとっ', 'なにぬねの',
                   'はひふへほ', 'まみむめも', 'やゆよゃゅょ', 'らりるれろ', 'わをんゎゐゑ'];
function gyou(ch) {
  if (!ch) return null;
  const base = ch.normalize('NFD').replace(/[゙゚]/g, '');
  for (let i = 0; i < ROW_CHARS.length; i++) if (ROW_CHARS[i].includes(base)) return ROWS[i];
  return null;
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function hl(text, q) {
  text = text || '';
  if (!q) return esc(text);
  const t = toHira(text.toLowerCase());
  if (t.length !== text.length) return esc(text);
  const i = t.indexOf(q);
  if (i < 0) return esc(text);
  return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- データ ---------- */
function sampleData() {
  const w = (jp, reading, en, meaning) => ({ id: uid(), jp, reading, en, meaning, mastered: false, createdAt: Date.now() });
  return {
    version: 1,
    folders: [{
      id: uid(), name: 'ビジネス用語', color: '#7d9cc4', createdAt: Date.now(),
      words: [
        w('アジェンダ', '', 'agenda', '会議で話し合う議題や予定。また、その一覧。'),
        w('エビデンス', '', 'evidence', '根拠・裏付けとなる証拠や資料。'),
        w('稟議', 'りんぎ', '', '決裁権を持つ上位者に書面で承認を求める手続き。'),
        w('重要業績評価指標', 'じゅうようぎょうせきひょうかしひょう', 'KPI', '目標達成の度合いを測るための中間的な指標。Key Performance Indicator の略。'),
        w('ステークホルダー', '', 'stakeholder', '企業活動に影響を与えたり受けたりする利害関係者（顧客・株主・従業員・取引先など）。'),
        w('コンプライアンス', '', 'compliance', '法令や社会規範・社内ルールを守ること。法令遵守。'),
        w('', '', 'ASAP', 'as soon as possible の略。「できるだけ早く」。'),
      ],
    }],
    settings: { mode: 'auto', preset: 'greige', paper: 'dot', custom: { light: {}, dark: {} }, sort: 'jp', quizDir: 'front', quizScope: 'all', autoFill: true },
  };
}

let db;
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    db = raw ? JSON.parse(raw) : sampleData();
  } catch (e) { db = sampleData(); }
  db.settings = Object.assign({ mode: 'auto', preset: 'greige', paper: 'dot', custom: { light: {}, dark: {} }, sort: 'jp', quizDir: 'front', quizScope: 'all', autoFill: true }, db.settings || {});
  db.settings.custom = Object.assign({ light: {}, dark: {} }, db.settings.custom || {});
  db.folders = db.folders || [];
  save();
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); }
  catch (e) { toast('保存に失敗しました（容量不足の可能性）'); }
}
const folderById = id => db.folders.find(f => f.id === id);

/* ---------- テーマ適用 ---------- */
const darkMQ = window.matchMedia('(prefers-color-scheme: dark)');
function resolvedMode() { return db.settings.mode === 'auto' ? (darkMQ.matches ? 'dark' : 'light') : db.settings.mode; }
function themeColors(mode) {
  const p = PRESETS.find(x => x.id === db.settings.preset) || PRESETS[0];
  return Object.assign({}, p[mode], db.settings.custom[mode] || {});
}
function applyTheme() {
  const mode = resolvedMode();
  const c = themeColors(mode);
  const dark = mode === 'dark';
  const r = document.documentElement.style;
  r.setProperty('--bg', c.bg);
  r.setProperty('--text', c.text);
  r.setProperty('--accent', c.accent);
  r.setProperty('--surface', dark ? mix(c.bg, c.text, 0.07) : mix(c.bg, '#ffffff', 0.75));
  r.setProperty('--sub', mix(c.text, c.bg, 0.45));
  r.setProperty('--border', mix(c.text, c.bg, dark ? 0.82 : 0.88));
  r.setProperty('--fill', mix(c.text, c.bg, 0.93));
  const surface = dark ? mix(c.bg, c.text, 0.07) : mix(c.bg, '#ffffff', 0.75);
  r.setProperty('--accent-soft', mix(surface, c.accent, dark ? 0.22 : 0.18));
  r.setProperty('--accent-text', mix(c.accent, c.text, dark ? 0.15 : 0.35));
  r.setProperty('--dot', c.text + '21');
  r.setProperty('--dot-strong', c.text + '4d');
  r.setProperty('--weave', c.text + '0b');
  document.body.dataset.paper = db.settings.paper || 'dot';
  r.setProperty('--on-accent', isLight(c.accent) ? '#111111' : '#ffffff');
  r.setProperty('color-scheme', dark ? 'dark' : 'light');
  document.querySelector('meta[name=theme-color]').setAttribute('content', c.bg);
  document.querySelector('meta[name=apple-mobile-web-app-status-bar-style]').setAttribute('content', dark ? 'black' : 'default');
  updateIcon();
}
darkMQ.addEventListener?.('change', () => { if (db.settings.mode === 'auto') { applyTheme(); if (route().name === 'settings') render(); } });

/* ---------- ホーム画面アイコン（テーマ・ライト/ダークに合わせる） ----------
   iPhone は「ホーム画面に追加」した瞬間の apple-touch-icon を使う。
   プリセットのままなら用意済みの画像、アクセント色を自分で変えていればその場で色を作る。 */
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
function hslToRgb(h, s, l) {
  h /= 360;
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { if (t < 0) t += 1; if (t > 1) t -= 1;
    return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// 元画像の青緑部分だけを指定の色相に置き換える（icons/theme/*.png と同じ計算）
function recolorPixels(data, hue, satScale, dark) {
  for (let i = 0; i < data.length; i += 4) {
    const R = data[i], G = data[i + 1], B = data[i + 2];
    const [h, s, l] = rgbToHsl(R, G, B);
    let hd = Math.abs(h - 182); if (hd > 180) hd = 360 - hd;
    const w = clamp((55 - hd) / 25, 0, 1) * clamp((s - 0.03) / 0.07, 0, 1);
    const [tr, tg, tb] = hslToRgb(hue, clamp(s * satScale, 0, 1), dark ? l * 0.4 : l);
    const k = dark ? 0.9 : 1;
    data[i]     = clamp(R * k + (tr - R * k) * w, 0, 255);
    data[i + 1] = clamp(G * k + (tg - G * k) * w, 0, 255);
    data[i + 2] = clamp(B * k + (tb - B * k) * w, 0, 255);
  }
}
let baseIconImg = null, iconJob = 0;
function updateIcon() {
  const mode = resolvedMode();
  const p = PRESETS.find(x => x.id === db.settings.preset) || PRESETS[0];
  const customAccent = (db.settings.custom[mode] || {}).accent;
  const links = document.querySelectorAll('link[rel=apple-touch-icon], link[rel=icon]');
  const setAll = href => { links.forEach(l => l.setAttribute('href', href)); document.querySelectorAll('.icon-preview').forEach(im => im.src = href); };
  if (!customAccent) { setAll(`icons/theme/${p.id}-${mode}.png`); return; }

  const job = ++iconJob;
  const draw = () => {
    if (job !== iconJob) return;
    const cv = document.createElement('canvas'); cv.width = cv.height = 180;
    const ctx = cv.getContext('2d');
    ctx.drawImage(baseIconImg, 0, 0, 180, 180);
    const img = ctx.getImageData(0, 0, 180, 180);
    const [r, g, b] = hexToRgb(customAccent);
    const [hue, sat] = rgbToHsl(r, g, b);
    recolorPixels(img.data, hue, Math.min(1.7, sat / 0.5), mode === 'dark');
    ctx.putImageData(img, 0, 0);
    setAll(cv.toDataURL('image/png'));
  };
  if (baseIconImg && baseIconImg.complete) draw();
  else { baseIconImg = new Image(); baseIconImg.onload = draw; baseIconImg.src = 'icons/base.png'; }
}

/* ---------- トースト ---------- */
let toastTimer;
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1600);
}

/* ---------- ルーティング ---------- */
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const p = h.split('/');
  if (p[0] === 'f' && p[1] && folderById(p[1])) return { name: 'folder', id: p[1], tab: p[2] === 'quiz' ? 'quiz' : 'dict' };
  if (p[0] === 'settings') return { name: 'settings' };
  return { name: 'home' };
}
function go(hash, replace) {
  if (replace) { history.replaceState(null, '', hash); render(); }
  else location.hash = hash;
}
window.addEventListener('hashchange', () => { window.scrollTo(0, 0); render(); });

const app = document.getElementById('app');
function render() {
  closeSheet(true);
  const r = route();
  if (r.name === 'folder') renderFolder(r.id, r.tab);
  else if (r.name === 'settings') renderSettings();
  else renderHome();
}

/* =========================================================
   トップページ（分野フォルダ一覧）
   ========================================================= */
function renderHome() {
  const tiles = db.folders.map(f => {
    const n = f.words.length;
    const m = f.words.filter(w => w.mastered).length;
    const pct = n ? Math.round(m / n * 100) : 0;
    return `<div class="folder" style="--fc:${esc(f.color)}" data-open="${f.id}" role="button" tabindex="0">
      <button class="more" data-edit-folder="${f.id}" aria-label="分野を編集">${I.more}</button>
      <div class="fname">${esc(f.name)}</div>
      <div class="fmeta"><span><span class="num">${n}</span>語</span><span class="bar"><i style="width:${pct}%"></i></span><span class="pct">${pct}%</span></div>
    </div>`;
  }).join('');

  app.innerHTML = `
    <header class="topbar"><div class="topbar-row">
      <h1><img class="logo icon-preview" src="${esc(document.querySelector('link[rel=apple-touch-icon]').getAttribute('href'))}" alt=""><span class="brand">Tango</span><span class="jp">単語帳</span></h1>
      <button class="icon-btn" id="btn-settings" aria-label="テーマ・設定">${I.gear}</button>
      <button class="icon-btn" id="btn-add-folder" aria-label="分野を追加">${I.plus}</button>
    </div></header>
    <main class="home-main">
      ${db.folders.length
        ? `<div class="home-head"><span>分野</span><span><b>${db.folders.reduce((s, f) => s + f.words.length, 0)}</b> 語</span></div>`
        : '<div class="empty"><b>分野がまだありません</b>「＋」から、ビジネス用語・英語などの分野を作りましょう。</div>'}
      <div class="folder-grid">
        ${tiles}
        <button class="folder add" id="tile-add">${I.plus}<span>分野を追加</span></button>
      </div>
    </main>`;

  app.querySelector('#btn-settings').onclick = () => go('#/settings');
  app.querySelector('#btn-add-folder').onclick = () => folderSheet();
  app.querySelector('#tile-add').onclick = () => folderSheet();
  app.querySelectorAll('[data-open]').forEach(el => el.addEventListener('click', e => {
    const ed = e.target.closest('[data-edit-folder]');
    if (ed) { e.stopPropagation(); folderSheet(folderById(ed.dataset.editFolder)); return; }
    go('#/f/' + el.dataset.open);
  }));
}

/* =========================================================
   分野フォルダ画面（辞書 / ランダム）
   ========================================================= */
let searchQ = '';
let flipped = new Set();
let currentFolderId = null;

function renderFolder(id, tab) {
  const f = folderById(id);
  if (currentFolderId !== id) { searchQ = ''; flipped = new Set(); currentFolderId = id; quiz = null; }
  const s = db.settings;

  app.innerHTML = `
    <header class="topbar" id="topbar">
      <div class="topbar-row">
        <button class="back-btn" id="btn-back">${I.back}<span>分野</span></button>
        <h1 class="center">${esc(f.name)}</h1>
        <button class="icon-btn" id="btn-folder-edit" aria-label="分野を編集">${I.more}</button>
      </div>
      <div class="seg tabs">
        <button data-tab="dict" class="${tab === 'dict' ? 'on' : ''}">辞書</button>
        <button data-tab="quiz" class="${tab === 'quiz' ? 'on' : ''}">ランダム問題</button>
      </div>
      ${tab === 'dict' ? `
      <div class="tools">
        <label class="search ${searchQ ? 'has' : ''}" id="search">
          ${I.search}
          <input id="q" type="search" placeholder="検索" value="${esc(searchQ)}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
          <button class="clear" id="q-clear" aria-label="クリア">${I.x}</button>
        </label>
        <div class="seg sortseg">
          <button data-sort="jp" class="${s.sort === 'jp' ? 'on' : ''}">あいう</button>
          <button data-sort="en" class="${s.sort === 'en' ? 'on' : ''}">ABC</button>
        </div>
      </div>` : ''}
    </header>
    ${tab === 'dict'
      ? `<main class="dict" id="list"></main><div class="index-bar" id="idx"></div><div class="index-bubble" id="bubble"></div>
         <button class="fab" id="fab" aria-label="単語を追加">${I.plus}</button>`
      : `<main class="quiz" id="quiz"></main>`}
  `;

  app.querySelector('#btn-back').onclick = () => go('#/');
  app.querySelector('#btn-folder-edit').onclick = () => folderSheet(f);
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => go('#/f/' + id + (b.dataset.tab === 'quiz' ? '/quiz' : ''), true));

  if (tab === 'dict') {
    const q = app.querySelector('#q');
    const box = app.querySelector('#search');
    q.addEventListener('input', () => { searchQ = q.value; box.classList.toggle('has', !!searchQ); renderList(f); window.scrollTo(0, 0); });
    q.addEventListener('keydown', e => { if (e.key === 'Enter') q.blur(); });
    app.querySelector('#q-clear').onclick = e => { e.preventDefault(); q.value = ''; searchQ = ''; box.classList.remove('has'); renderList(f); q.focus(); };
    app.querySelectorAll('[data-sort]').forEach(b => b.onclick = () => {
      s.sort = b.dataset.sort; save();
      app.querySelectorAll('[data-sort]').forEach(x => x.classList.toggle('on', x === b));
      renderList(f); window.scrollTo(0, 0);
    });
    app.querySelector('#fab').onclick = () => wordSheet(f);
    renderList(f);
    setupIndexBar();
  } else {
    renderQuiz(f);
  }
  measureHead();
}

function measureHead() {
  requestAnimationFrame(() => {
    const tb = document.getElementById('topbar');
    if (tb) document.documentElement.style.setProperty('--head-h', tb.offsetHeight + 'px');
    if (tb) document.documentElement.style.setProperty('--head-total', tb.offsetHeight + 'px');
  });
}
window.addEventListener('resize', measureHead);

/* ---------- 辞書の並び替え ---------- */
function buildGroups(words, mode) {
  const groups = new Map();
  const add = (g, key, w) => { if (!groups.has(g)) groups.set(g, []); groups.get(g).push({ key, w }); };
  for (const w of words) {
    if (mode === 'jp') {
      if (w.jp) {
        const key = norm(w.reading || w.jp);
        add(gyou(key[0]) || '他', key, w);
      } else add('英', norm(w.en), w);
    } else {
      if (w.en) {
        const key = norm(w.en);
        const c = key[0] || '';
        add(/[a-z]/.test(c) ? c.toUpperCase() : '#', key, w);
      } else add('和', norm(w.reading || w.jp), w);
    }
  }
  const order = mode === 'jp' ? [...ROWS, '他', '英'] : [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '#', '和'];
  const labels = { '他': 'その他（よみがな未入力）', '英': '英語のみ', '#': '#', '和': '日本語のみ' };
  return order.filter(k => groups.has(k)).map(k => ({
    k, label: labels[k] || (mode === 'jp' ? k + '行' : k),
    items: groups.get(k).sort((a, b) => collator.compare(a.key, b.key) || collator.compare(a.w.jp + a.w.en, b.w.jp + b.w.en)).map(x => x.w),
  }));
}

function matches(w, q) {
  if (!q) return true;
  return [w.jp, w.reading, w.en, w.meaning].some(v => norm(v).includes(q));
}

function wordRow(w, mode, q) {
  const isBack = flipped.has(w.id);
  const primary = mode === 'jp' ? (w.jp || w.en) : (w.en || w.jp);
  let sub = [];
  if (mode === 'jp') {
    if (w.jp && w.reading && w.reading !== w.jp) sub.push(hl(w.reading, q));
    if (w.jp && w.en) sub.push('<span class="en">' + hl(w.en, q) + '</span>');
  } else {
    if (w.en && w.jp) sub.push(hl(w.jp, q) + (w.reading && w.reading !== w.jp ? '（' + hl(w.reading, q) + '）' : ''));
    else if (!w.en && w.reading && w.reading !== w.jp) sub.push(hl(w.reading, q));
  }
  if (isBack) {
    return `<div class="word back" data-w="${w.id}" role="button"><div class="inner">
      <div class="txt">
        <div class="meaning-label">${esc(primary)}</div>
        <div class="meaning">${w.meaning ? hl(w.meaning, q) : '<span style="color:var(--sub)">（意味が未入力です）</span>'}</div>
      </div>
      <button class="edit" data-edit="${w.id}" aria-label="編集">${I.pencil}</button>
    </div></div>`;
  }
  return `<div class="word" data-w="${w.id}" role="button"><div class="inner">
    <div class="txt">
      <div class="main">${hl(primary, q)}</div>
      ${sub.length ? `<div class="sub">${sub.join(' ・ ')}</div>` : ''}
    </div>
    ${w.mastered ? `<span class="chk" title="覚えた">${I.check}</span>` : ''}
  </div></div>`;
}

let lastGroups = [];
function renderList(f) {
  const list = document.getElementById('list');
  if (!list) return;
  const mode = db.settings.sort;
  const q = norm(searchQ.trim());
  const words = f.words.filter(w => matches(w, q));
  const groups = buildGroups(words, mode);
  lastGroups = groups;

  if (!f.words.length) {
    list.innerHTML = `<div class="empty"><b>単語がまだありません</b>右下の「＋」から追加できます。</div>`;
  } else if (!words.length) {
    list.innerHTML = `<div class="empty"><b>見つかりませんでした</b>「${esc(searchQ)}」に一致する単語はありません。</div>`;
  } else {
    list.innerHTML = `<div class="count"><b>${words.length}</b> ${q ? '件ヒット' : '語'}　・　タップで意味を表示</div>` +
      groups.map(g => `<section data-sec="${esc(g.k)}"><div class="section-h">${g.label === g.k || g.label === g.k + '行' ? `<span class="ch">${esc(g.k)}</span>${g.label === g.k ? '' : '行'}` : esc(g.label)}</div>${g.items.map(w => wordRow(w, mode, q)).join('')}</section>`).join('');
  }

  list.onclick = e => {
    const ed = e.target.closest('[data-edit]');
    if (ed) { e.stopPropagation(); wordSheet(f, f.words.find(w => w.id === ed.dataset.edit)); return; }
    const row = e.target.closest('[data-w]');
    if (!row) return;
    const id = row.dataset.w;
    if (flipped.has(id)) flipped.delete(id); else flipped.add(id);
    const w = f.words.find(x => x.id === id);
    const tmp = document.createElement('div');
    tmp.innerHTML = wordRow(w, mode, q);
    const nr = tmp.firstElementChild;
    nr.classList.add('flip');
    row.replaceWith(nr);
  };

  const idx = document.getElementById('idx');
  if (idx) {
    idx.innerHTML = groups.length > 1 ? groups.map(g => `<span data-k="${esc(g.k)}">${esc(g.k)}</span>`).join('') : '';
  }
}

/* ---------- 右端のインデックスバー（あ/か/さ… A/B/C…） ---------- */
function setupIndexBar() {
  const idx = document.getElementById('idx');
  const bubble = document.getElementById('bubble');
  if (!idx) return;
  let last = null;
  const jump = (x, y) => {
    const el = document.elementFromPoint(x, y);
    const k = el && el.dataset && el.dataset.k;
    if (!k || k === last) return;
    last = k;
    const sec = document.querySelector(`section[data-sec="${CSS.escape(k)}"]`);
    if (!sec) return;
    const headH = document.getElementById('topbar').offsetHeight;
    window.scrollTo(0, sec.getBoundingClientRect().top + window.scrollY - headH);
    bubble.textContent = k; bubble.classList.add('show');
    if (navigator.vibrate) navigator.vibrate(5);
  };
  const end = () => { last = null; bubble.classList.remove('show'); };
  idx.addEventListener('touchstart', e => { e.preventDefault(); const t = e.touches[0]; jump(t.clientX, t.clientY); }, { passive: false });
  idx.addEventListener('touchmove', e => { e.preventDefault(); const t = e.touches[0]; jump(idx.getBoundingClientRect().left + 11, t.clientY); }, { passive: false });
  idx.addEventListener('touchend', end);
  idx.addEventListener('mousedown', e => { jump(e.clientX, e.clientY); setTimeout(end, 400); });
}

/* =========================================================
   ランダム問題モード
   ========================================================= */
let quiz = null;

function startQuiz(f, onlyIds) {
  const s = db.settings;
  let pool = f.words.filter(w => (w.jp || w.en));
  if (onlyIds) pool = pool.filter(w => onlyIds.includes(w.id));
  else if (s.quizScope === 'unlearned') pool = pool.filter(w => !w.mastered);
  quiz = { folderId: f.id, deck: shuffle(pool.map(w => w.id)), i: 0, flipped: false, ok: [], ng: [] };
}

function renderQuiz(f) {
  const el = document.getElementById('quiz');
  const s = db.settings;
  if (!quiz || quiz.folderId !== f.id) startQuiz(f);

  const opts = `
    <div class="quiz-opts">
      <div class="opt-row"><label>出題</label><div class="seg">
        <button data-dir="front" class="${s.quizDir === 'front' ? 'on' : ''}">単語 → 意味</button>
        <button data-dir="back" class="${s.quizDir === 'back' ? 'on' : ''}">意味 → 単語</button></div></div>
      <div class="opt-row"><label>範囲</label><div class="seg">
        <button data-scope="all" class="${s.quizScope === 'all' ? 'on' : ''}">すべて</button>
        <button data-scope="unlearned" class="${s.quizScope === 'unlearned' ? 'on' : ''}">まだ覚えてない</button></div></div>
    </div>`;

  let body;
  const total = quiz.deck.length;
  if (!f.words.length) {
    body = `<div class="empty"><b>単語がまだありません</b>「辞書」タブの「＋」から追加してください。</div>`;
  } else if (!total) {
    body = `<div class="empty"><b>すべて覚えました！</b>範囲を「すべて」にすると全部から出題します。</div>`;
  } else if (quiz.i >= total) {
    const pct = Math.round(quiz.ok.length / total * 100);
    body = `<div class="result"><div class="score">${pct}%</div>
      <div class="detail">覚えた ${quiz.ok.length} ／ まだ ${quiz.ng.length}（全${total}問）</div></div>
      <div class="stack">
        ${quiz.ng.length ? `<button class="btn primary wide" id="retry-ng">${I.shuffle} まだの${quiz.ng.length}問だけもう一度</button>` : ''}
        <button class="btn wide ${quiz.ng.length ? '' : 'primary'}" id="retry-all">${I.shuffle} もう一度シャッフル</button>
      </div>`;
  } else {
    const w = f.words.find(x => x.id === quiz.deck[quiz.i]);
    const term = w.jp || w.en;
    const termSub = w.jp && w.en ? w.en : (w.reading && w.reading !== w.jp ? w.reading : '');
    const termFace = `<div class="big">${esc(term)}</div>${termSub ? `<div class="small">${esc(termSub)}</div>` : ''}
      ${w.jp && w.en && w.reading && w.reading !== w.jp ? `<div class="small">${esc(w.reading)}</div>` : ''}`;
    const meanFace = `<div class="mean">${w.meaning ? esc(w.meaning) : '<span style="color:var(--sub)">（意味が未入力です）</span>'}</div>`;
    const front = s.quizDir === 'front' ? termFace : meanFace;
    const back = s.quizDir === 'front' ? meanFace : termFace;
    body = `
      <div class="quiz-top"><span><b>${quiz.i + 1}</b> / ${total}</span><span>○ ${quiz.ok.length}　✕ ${quiz.ng.length}</span>
        <button class="link-btn" id="reshuffle">${'シャッフル'}</button></div>
      <div class="progress"><i style="width:${quiz.i / total * 100}%"></i></div>
      <div class="card-wrap"><div class="card ${quiz.flipped ? 'flipped' : ''}" id="card">
        <div class="face front"><span class="tag">${s.quizDir === 'front' ? '単語' : '意味'}</span>${front}<span class="hint">タップでめくる</span></div>
        <div class="face back"><span class="tag">${s.quizDir === 'front' ? '意味' : '単語'}</span>${back}</div>
      </div></div>
      <div class="quiz-btns">
        <button class="btn ng" id="ans-ng">${I.x} まだ</button>
        <button class="btn okb" id="ans-ok">${I.circle} 覚えた</button>
      </div>`;
  }
  el.innerHTML = opts + body;

  el.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => { s.quizDir = b.dataset.dir; save(); quiz.flipped = false; renderQuiz(f); });
  el.querySelectorAll('[data-scope]').forEach(b => b.onclick = () => { s.quizScope = b.dataset.scope; save(); startQuiz(f); renderQuiz(f); });
  const card = el.querySelector('#card');
  if (card) card.onclick = () => { quiz.flipped = !quiz.flipped; card.classList.toggle('flipped', quiz.flipped); };
  const answer = ok => {
    const w = f.words.find(x => x.id === quiz.deck[quiz.i]);
    if (w) { w.mastered = ok; save(); }
    (ok ? quiz.ok : quiz.ng).push(quiz.deck[quiz.i]);
    quiz.i++; quiz.flipped = false;
    renderQuiz(f);
  };
  el.querySelector('#ans-ok')?.addEventListener('click', () => answer(true));
  el.querySelector('#ans-ng')?.addEventListener('click', () => answer(false));
  el.querySelector('#reshuffle')?.addEventListener('click', () => { startQuiz(f); renderQuiz(f); toast('シャッフルしました'); });
  el.querySelector('#retry-ng')?.addEventListener('click', () => { startQuiz(f, quiz.ng.slice()); renderQuiz(f); });
  el.querySelector('#retry-all')?.addEventListener('click', () => { startQuiz(f); renderQuiz(f); });
}

/* =========================================================
   ボトムシート（追加・編集）
   ========================================================= */
function openSheet(html, onMount) {
  const root = document.getElementById('sheet-root');
  root.innerHTML = `<div class="sheet-backdrop" id="backdrop"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
  const bd = root.querySelector('#backdrop');
  bd.addEventListener('click', e => { if (e.target === bd) closeSheet(); });
  onMount(root.querySelector('.sheet'));
}
function closeSheet(silent) {
  const root = document.getElementById('sheet-root');
  if (root) root.innerHTML = '';
}

/* ---------- 分野フォルダの追加・編集 ---------- */
function folderSheet(f) {
  const editing = !!f;
  let color = f ? f.color : FOLDER_COLORS[db.folders.length % FOLDER_COLORS.length];
  const isPreset = c => FOLDER_COLORS.includes(c.toLowerCase());
  openSheet(`
    <div class="sheet-head">
      <button class="link-btn cancel" data-close>キャンセル</button>
      <h3>${editing ? '分野を編集' : '分野を追加'}</h3>
      <button class="link-btn" id="f-save">${editing ? '保存' : '追加'}</button>
    </div>
    <div class="field"><label>分野名</label><input type="text" id="f-name" value="${esc(f ? f.name : '')}" placeholder="例：ビジネス用語、英単語、簿記…" maxlength="40"></div>
    <div class="err" id="f-err"></div>
    <div class="field"><label>フォルダの色</label>
      <div class="swatches" id="sw">
        ${FOLDER_COLORS.map(c => `<button class="swatch" data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}
      </div>
      <div class="color-row" style="margin-top:8px"><span>好きな色を選ぶ</span>
        <span class="color-input" id="custom-wrap"><input type="color" id="f-custom" value="${esc(color)}"></span></div>
    </div>
    ${editing ? `<button class="btn danger wide" id="f-del">この分野を削除</button>` : ''}
  `, sheet => {
    const name = sheet.querySelector('#f-name');
    const paint = () => {
      sheet.querySelectorAll('.swatch').forEach(s => s.classList.toggle('on', s.dataset.c.toLowerCase() === color.toLowerCase()));
      sheet.querySelector('#custom-wrap').style.boxShadow = isPreset(color) ? '' : '0 0 0 2px var(--bg), 0 0 0 4px var(--text)';
    };
    paint();
    sheet.querySelectorAll('.swatch').forEach(s => s.onclick = () => { color = s.dataset.c; sheet.querySelector('#f-custom').value = color; paint(); });
    sheet.querySelector('#f-custom').addEventListener('input', e => { color = e.target.value; paint(); });
    sheet.querySelector('[data-close]').onclick = () => closeSheet();
    sheet.querySelector('#f-save').onclick = () => {
      const n = name.value.trim();
      if (!n) { sheet.querySelector('#f-err').textContent = '分野名を入力してください'; name.focus(); return; }
      if (editing) { f.name = n; f.color = color; }
      else db.folders.push({ id: uid(), name: n, color, createdAt: Date.now(), words: [] });
      save(); closeSheet(); render(); toast(editing ? '保存しました' : '分野を追加しました');
    };
    const del = sheet.querySelector('#f-del');
    if (del) del.onclick = () => {
      if (!confirm(`「${f.name}」と中の単語 ${f.words.length} 語をすべて削除します。元に戻せません。よろしいですか？`)) return;
      db.folders = db.folders.filter(x => x.id !== f.id);
      save(); closeSheet(); go('#/'); render(); toast('削除しました');
    };
    if (!editing) setTimeout(() => name.focus(), 250);
  });
}

/* ---------- 翻訳・意味の自動入力 ----------
   翻訳: MyMemory（無料・キー不要）／ 意味: 日本語版 Wikipedia の要約
   どちらも失敗したら何もしない（手入力はいつでもできる） */
async function fetchJSON(url, ms = 7000) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(url, { signal: ac.signal });
    return r.ok ? await r.json() : null;
  } finally { clearTimeout(t); }
}
const hasJa = s => /[぀-ヿ㐀-鿿]/.test(s || '');
async function translate(text, from, to) {
  try {
    const j = await fetchJSON(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`);
    let out = (j && j.responseStatus == 200 && j.responseData && j.responseData.translatedText || '').trim();
    if (!out || /MYMEMORY|QUERY LENGTH|INVALID/i.test(out)) return '';
    out = out.replace(/[.。]$/, '');
    if (to === 'en' && /^[A-Z][A-Z\s-]{4,}$/.test(out)) out = out.toLowerCase();
    else if (to === 'en' && /^[A-Z][a-z]/.test(out)) out = out[0].toLowerCase() + out.slice(1);
    if (to === 'ja' && !hasJa(out)) return '';
    if (to === 'en' && hasJa(out)) return '';
    if (out.toLowerCase() === text.toLowerCase()) return '';
    return out;
  } catch (e) { return ''; }
}
async function wikiSummary(term) {
  try {
    const j = await fetchJSON(`https://ja.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(term)}?redirect=true`);
    if (!j || !j.extract || j.type === 'no-extract') return null;
    const first = j.extract.split('\n')[0].trim();
    const sents = first.match(/[^。]+。?/g) || [first];
    let out = '';
    for (const s of sents) { if (out && (out.length >= 45 || out.length + s.length > 180)) break; out += s; }
    // 冒頭の「予算（よさん）とは…」からよみがなを拾う
    const m = first.match(/^([^（(]{1,30})[（(]([ぁ-んゔー・\s]+)[、，,）)]/);
    const reading = m ? m[2].replace(/[\s・]/g, '') : '';
    return { text: out.length > 200 ? out.slice(0, 198) + '…' : out, title: j.title || term, reading, head: m ? m[1].trim() : '' };
  } catch (e) { return null; }
}

/* ---------- 単語の追加・編集 ---------- */
function wordSheet(f, w) {
  const editing = !!w;
  openSheet(`
    <div class="sheet-head">
      <button class="link-btn cancel" data-close>キャンセル</button>
      <h3>${editing ? '単語を編集' : '単語を追加'}</h3>
      <button class="link-btn" id="w-save">${editing ? '保存' : '追加'}</button>
    </div>
    <div class="field-2">
      <div class="field"><label>日本語</label><input type="text" id="w-jp" value="${esc(w?.jp || '')}" placeholder="例：稟議"></div>
      <div class="field"><label>よみがな</label><input type="text" id="w-rd" value="${esc(w?.reading || '')}" placeholder="例：りんぎ"></div>
    </div>
    <div class="field"><label>英語</label><input type="text" id="w-en" value="${esc(w?.en || '')}" placeholder="例：approval request" autocapitalize="off"></div>
    <div class="field">
      <div class="label-row"><label for="w-mean">意味（裏面）</label>
        <button class="mini-btn" id="w-auto" type="button">${I.sparkle}<span>${editing && w.meaning ? '意味を取り直す' : '自動で調べる'}</span></button></div>
      <textarea id="w-mean" placeholder="${db.settings.autoFill ? '単語を入力すると自動で意味が入ります。自由に書き換えOK' : '意味・説明・例文など'}">${esc(w?.meaning || '')}</textarea>
      <div class="auto-status" id="w-st"></div>
    </div>
    <div class="err" id="w-err"></div>
    <p class="note" style="margin:-2px 4px 12px">日本語か英語のどちらかがあればOK。両方入れると「あいう順」「ABC順」どちらにも並びます。漢字の単語はよみがなを入れると、あいうえお順に正しく並びます。</p>
    ${editing
      ? `<div class="stack">
           <button class="btn wide" id="w-toggle">${w.mastered ? '「まだ覚えてない」に戻す' : '「覚えた」にする'}</button>
           <button class="btn danger wide" id="w-del">この単語を削除</button>
         </div>`
      : `<button class="btn wide" id="w-next">追加して続けて入力</button>`}
  `, sheet => {
    const $ = s => sheet.querySelector(s);
    const read = () => {
      const jp = $('#w-jp').value.trim(), en = $('#w-en').value.trim();
      let reading = $('#w-rd').value.trim();
      if (!jp && !en) { $('#w-err').textContent = '日本語か英語のどちらかを入力してください'; $('#w-jp').focus(); return null; }
      if (reading && !isKana(reading)) { $('#w-err').textContent = 'よみがなは ひらがな／カタカナ で入力してください'; $('#w-rd').focus(); return null; }
      return { jp, en, reading, meaning: $('#w-mean').value.trim() };
    };
    const commit = v => {
      if (editing) Object.assign(w, v, { updatedAt: Date.now() });
      else f.words.push(Object.assign({ id: uid(), mastered: false, createdAt: Date.now() }, v));
      save();
    };
    // ---- 自動入力（空欄だけ埋める。ボタンを押したときは意味を取り直す） ----
    let autoJob = 0;
    const st = $('#w-st');
    const mark = (sel, val) => { const el = $(sel); el.value = val; el.classList.add('auto'); };
    ['#w-jp', '#w-en', '#w-mean', '#w-rd'].forEach(s => $(s).addEventListener('input', () => $(s).classList.remove('auto')));
    const autoFill = async force => {
      const jp0 = $('#w-jp').value.trim(), en0 = $('#w-en').value.trim();
      if (!jp0 && !en0) { if (force) st.textContent = '先に日本語か英語を入力してください'; return; }
      const needEn = jp0 && !en0, needJp = en0 && !jp0, needMean = force || !$('#w-mean').value.trim();
      if (!needEn && !needJp && !needMean) return;
      if (!navigator.onLine) { st.textContent = 'オフラインのため自動入力できません。手入力してください。'; return; }
      const job = ++autoJob;
      const stale = () => job !== autoJob || $('#w-jp').value.trim() !== jp0 || $('#w-en').value.trim() !== en0;
      st.classList.add('busy'); st.textContent = '調べています…';
      let jpT = '', enT = '', mean = '', src = '', rd = '', rdHead = '';
      if (needEn) enT = await translate(jp0, 'ja', 'en');
      if (needJp) jpT = await translate(en0, 'en', 'ja');
      if (stale()) { if (job === autoJob) { st.classList.remove('busy'); st.textContent = ''; } return; }
      if (needMean) {
        for (const term of [...new Set([jp0, jpT, en0].filter(Boolean))]) {
          const r = await wikiSummary(term);
          if (r) { mean = r.text; src = r.title; rd = r.reading; rdHead = r.head; }
          if (mean || job !== autoJob) break;
        }
        if (!mean) mean = en0 ? (jpT || '') : (enT ? `英語：${enT}` : '');
      }
      if (stale()) { if (job === autoJob) { st.classList.remove('busy'); st.textContent = ''; } return; }
      const got = [];
      if (enT && !$('#w-en').value.trim()) { mark('#w-en', enT); got.push('英語'); }
      if (jpT && !$('#w-jp').value.trim()) { mark('#w-jp', jpT); got.push('日本語'); }
      if (mean && (force || !$('#w-mean').value.trim())) { mark('#w-mean', mean); got.push('意味'); }
      const jpNow = $('#w-jp').value.trim();
      if (rd && rdHead === jpNow && !isKana(jpNow) && !$('#w-rd').value.trim()) { mark('#w-rd', rd); got.push('よみがな'); }
      st.classList.remove('busy');
      st.textContent = got.length
        ? `${got.join('・')}を自動で入れました${src && got.includes('意味') ? `（意味は Wikipedia「${src}」より）` : ''}。そのまま自由に書き換えられます。`
        : '自動では見つかりませんでした。手入力してください。';
    };
    $('#w-auto').onclick = () => autoFill(true);
    if (db.settings.autoFill) ['#w-jp', '#w-en'].forEach(s => $(s).addEventListener('change', () => autoFill(false)));

    $('[data-close]').onclick = () => closeSheet();
    $('#w-save').onclick = () => {
      const v = read(); if (!v) return;
      commit(v); closeSheet(); renderList(f); toast(editing ? '保存しました' : '追加しました');
    };
    $('#w-next')?.addEventListener('click', () => {
      const v = read(); if (!v) return;
      commit(v); renderList(f); toast('追加しました');
      ['#w-jp', '#w-rd', '#w-en', '#w-mean'].forEach(s => { $(s).value = ''; $(s).classList.remove('auto'); });
      autoJob++; st.classList.remove('busy'); st.textContent = '';
      $('#w-err').textContent = '';
      $('#w-jp').focus();
    });
    $('#w-toggle')?.addEventListener('click', () => {
      w.mastered = !w.mastered; save(); closeSheet(); renderList(f);
      toast(w.mastered ? '「覚えた」にしました' : '「まだ」に戻しました');
    });
    $('#w-del')?.addEventListener('click', () => {
      if (!confirm(`「${w.jp || w.en}」を削除します。よろしいですか？`)) return;
      f.words = f.words.filter(x => x.id !== w.id); flipped.delete(w.id);
      save(); closeSheet(); renderList(f); toast('削除しました');
    });
    if (!editing) setTimeout(() => $('#w-jp').focus(), 250);
  });
}

/* =========================================================
   テーマ・設定ページ
   ========================================================= */
let editMode = null; // カスタム色を編集する対象（light / dark）

function renderSettings() {
  const s = db.settings;
  if (!editMode) editMode = resolvedMode();
  const c = themeColors(editMode);
  const hasCustom = Object.keys(s.custom[editMode] || {}).length > 0;

  app.innerHTML = `
    <header class="topbar" id="topbar"><div class="topbar-row">
      <button class="back-btn" id="btn-back">${I.back}<span>戻る</span></button>
      <h1 class="center">テーマ・設定</h1>
      <span style="width:64px"></span>
    </div></header>
    <main class="settings">
      <section class="group"><h2>表示モード</h2>
        <div class="seg">
          <button data-mode="auto" class="${s.mode === 'auto' ? 'on' : ''}">自動</button>
          <button data-mode="light" class="${s.mode === 'light' ? 'on' : ''}">ライト</button>
          <button data-mode="dark" class="${s.mode === 'dark' ? 'on' : ''}">ダーク</button>
        </div>
        <p class="note">「自動」はiPhoneの設定（ライト／ダーク）に合わせます。</p>
      </section>

      <section class="group"><h2>テーマカラー</h2>
        <div class="panel"><div class="presets">
          ${PRESETS.map(p => {
            const v = p[resolvedMode()];
            return `<button class="preset ${s.preset === p.id ? 'on' : ''}" data-preset="${p.id}">
              <span class="sw" style="background:${v.bg};color:${v.text}">あ<i style="background:${v.accent}"></i></span>${esc(p.name)}</button>`;
          }).join('')}
        </div></div>
      </section>

      <section class="group"><h2>紙</h2>
        <div class="papers">
          ${PAPERS.map(([id, name]) => `<button class="${(s.paper || 'dot') === id ? 'on' : ''}" data-paper-set="${id}"><span class="pv" data-paper="${id}"></span>${name}</button>`).join('')}
        </div>
      </section>

      <section class="group"><h2>ホーム画面のアイコン</h2>
        <div class="panel icon-panel">
          <img class="icon-preview" src="${esc(document.querySelector('link[rel=apple-touch-icon]').getAttribute('href'))}" alt="いまのアイコン" width="64" height="64">
          <p>テーマと${resolvedMode() === 'dark' ? 'ダーク' : 'ライト'}表示に合わせた色になっています。Safari の「共有 → ホーム画面に追加」で、この色のアイコンが追加されます。</p>
        </div>
        <p class="note">すでに追加済みのアイコンは自動では変わりません。色を変えたいときは、ホーム画面のアイコンを削除してから追加し直してください（単語のデータは消えません）。</p>
      </section>

      <section class="group"><h2>色を細かく調整</h2>
        <div class="seg" style="margin-bottom:8px">
          <button data-em="light" class="${editMode === 'light' ? 'on' : ''}">ライト用</button>
          <button data-em="dark" class="${editMode === 'dark' ? 'on' : ''}">ダーク用</button>
        </div>
        <div class="panel">
          <div class="color-row"><span>背景色</span><span class="color-input"><input type="color" data-key="bg" value="${c.bg}"></span></div>
          <div class="color-row"><span>文字色</span><span class="color-input"><input type="color" data-key="text" value="${c.text}"></span></div>
          <div class="color-row"><span>アクセント色（ボタン・見出し）</span><span class="color-input"><input type="color" data-key="accent" value="${c.accent}"></span></div>
          <div class="preview" id="pv" style="margin-top:8px;background:${c.bg};color:${c.text}">
            <div class="pv-title">プレビュー：コンプライアンス</div>
            <div class="pv-sub" style="color:${mix(c.text, c.bg, .45)}">compliance</div>
            <span class="pv-chip" style="background:${c.accent};color:${isLight(c.accent) ? '#111' : '#fff'}">覚えた</span>
          </div>
        </div>
        ${hasCustom ? `<button class="link-btn" id="reset-custom">${editMode === 'light' ? 'ライト' : 'ダーク'}用の調整をリセット</button>` : ''}
        ${editMode !== resolvedMode() ? `<p class="note">いまは${resolvedMode() === 'dark' ? 'ダーク' : 'ライト'}表示中のため、この調整は${editMode === 'dark' ? 'ダーク' : 'ライト'}表示のときに反映されます。</p>` : ''}
      </section>

      <section class="group"><h2>単語の自動入力</h2>
        <div class="seg">
          <button data-af="1" class="${s.autoFill ? 'on' : ''}">オン</button>
          <button data-af="0" class="${s.autoFill ? '' : 'on'}">オフ</button>
        </div>
        <p class="note">オンにすると、単語を入れたときに英訳／和訳と意味（日本語版 Wikipedia の要約）を空欄に自動で入れます。調べるために、入力した単語だけを翻訳サービス（MyMemory）と Wikipedia に送ります。オフでも、追加画面の「自動で調べる」ボタンを押したときだけ調べられます。</p>
      </section>

      <section class="group"><h2>データ</h2>
        <div class="row-btns">
          <button class="btn" id="export">バックアップを保存</button>
          <button class="btn" id="import">バックアップから復元</button>
        </div>
        <input type="file" id="import-file" accept="application/json,.json" hidden>
        <p class="note">単語はこのiPhoneの中だけに保存されます。機種変更の前などに「バックアップを保存」でファイルに書き出しておくと安心です。</p>
      </section>
    </main>`;

  app.querySelector('#btn-back').onclick = () => go('#/');
  app.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { s.mode = b.dataset.mode; editMode = resolvedMode(); save(); applyTheme(); renderSettings(); });
  app.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => {
    s.preset = b.dataset.preset; s.custom = { light: {}, dark: {} }; save(); applyTheme(); renderSettings();
  });
  app.querySelectorAll('[data-paper-set]').forEach(b => b.onclick = () => { s.paper = b.dataset.paperSet; save(); applyTheme(); renderSettings(); });
  app.querySelectorAll('[data-af]').forEach(b => b.onclick = () => { s.autoFill = b.dataset.af === '1'; save(); renderSettings(); });
  app.querySelectorAll('[data-em]').forEach(b => b.onclick = () => { editMode = b.dataset.em; renderSettings(); });
  app.querySelectorAll('[data-key]').forEach(inp => {
    inp.addEventListener('input', () => {
      s.custom[editMode] = Object.assign({}, s.custom[editMode], { [inp.dataset.key]: inp.value });
      save(); applyTheme();
      const cc = themeColors(editMode);
      const pv = app.querySelector('#pv');
      pv.style.background = cc.bg; pv.style.color = cc.text;
      pv.querySelector('.pv-sub').style.color = mix(cc.text, cc.bg, .45);
      const chip = pv.querySelector('.pv-chip'); chip.style.background = cc.accent; chip.style.color = isLight(cc.accent) ? '#111' : '#fff';
    });
    inp.addEventListener('change', () => renderSettings());
  });
  app.querySelector('#reset-custom')?.addEventListener('click', () => { s.custom[editMode] = {}; save(); applyTheme(); renderSettings(); });

  app.querySelector('#export').onclick = exportData;
  const file = app.querySelector('#import-file');
  app.querySelector('#import').onclick = () => file.click();
  file.onchange = () => importData(file.files[0]);
  measureHead();
}

/* ---------- バックアップ ---------- */
async function exportData() {
  const d = new Date();
  const name = `tangocho-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.json`;
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
  const fileObj = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [fileObj] })) {
    try { await navigator.share({ files: [fileObj], title: '単語帳バックアップ' }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function importData(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d || !Array.isArray(d.folders)) throw new Error('bad');
      const n = d.folders.reduce((s, f) => s + (f.words || []).length, 0);
      if (!confirm(`バックアップ（${d.folders.length}分野・${n}語）で今のデータを置き換えます。よろしいですか？`)) return;
      localStorage.setItem(STORE_KEY, JSON.stringify(d));
      load(); applyTheme(); go('#/'); render(); toast('復元しました');
    } catch (e) { alert('このファイルは読み込めませんでした。単語帳のバックアップファイルを選んでください。'); }
  };
  r.readAsText(file);
}

/* ---------- 起動 ---------- */
load();
applyTheme();
render();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
