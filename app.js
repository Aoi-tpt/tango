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
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h4v4M4 20L20 4M20 16v4h-4M15 15l5 5M4 4l5 5"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9z"/><path d="M19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2-2.2-.8 2.2-.8z" opacity=".7"/></svg>',
  circle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="12" cy="12" r="7.5"/></svg>',
};

/* ---------- テーマ ---------- */
/* fellnote と同じ仕様：テーマカラー13色＋じぶん色、背景色13色＋じぶん色 */
// テーマカラー：dark はダークモード用の明るめの色。text は明るい紙の上に置く文字の色
const THEMES = [
  { id: 'taupe',     name: 'トープ',       light: '#a8988a', text: '#7d6e61', dark: '#c3b4a6' },
  { id: 'bluegray',  name: 'ブルーグレー', light: '#94b0cf', text: '#6f8bab', dark: '#9fb6d1' },
  { id: 'blue',      name: 'ブルー',       light: '#2f7fd8', dark: '#64a8f0' },
  { id: 'navy',      name: 'ネイビー',     light: '#2b4c8c', dark: '#8aa8e8' },
  { id: 'turquoise', name: 'ターコイズ',   light: '#12a1a4', dark: '#45d0cf' },
  { id: 'green',     name: 'グリーン',     light: '#2f9e57', dark: '#5fd18a' },
  { id: 'yellow',    name: 'イエロー',     light: '#e8b100', dark: '#f7cf3e' },
  { id: 'orange',    name: 'オレンジ',     light: '#f2771f', dark: '#ff9d55' },
  { id: 'red',       name: 'レッド',       light: '#e0464e', dark: '#ff7a7f' },
  { id: 'pink',      name: 'ピンク',       light: '#e85b9b', dark: '#ff8fc0' },
  { id: 'purple',    name: 'パープル',     light: '#8b55d6', dark: '#b68cff' },
  { id: 'brown',     name: 'ブラウン',     light: '#8f5f3b', dark: '#c49470' },
  { id: 'charcoal',  name: 'チャコール',   light: '#3f444b', dark: '#c3c8cf' },
];
// 背景色：ライトは背景とカード（紙）の色。ダークは tint で色味をつける（tint なしは標準のダーク）
const BACKGROUNDS = [
  { id: 'linen',    name: 'リネン',     bg: '#f6f4f0', card: '#ffffff' },
  { id: 'cream',    name: 'クリーム',   bg: '#f6f1e7', card: '#ffffff' },
  { id: 'sand',     name: 'サンド',     bg: '#e9dcc9', card: '#fdfaf5', tint: '#c9a877' },
  { id: 'white',    name: 'ホワイト',   bg: '#ffffff', card: '#ffffff', darkBg: '#000000', darkCard: '#1c1c1e' },
  { id: 'pink',     name: 'ピンク',     bg: '#ffdfe9', card: '#fff8fa', tint: '#ff7aa5' },
  { id: 'mauve',    name: 'モーブ',     bg: '#e7d6e0', card: '#fcf8fa', tint: '#b98aa8' },
  { id: 'peach',    name: 'ピーチ',     bg: '#ffe1cc', card: '#fffaf6', tint: '#ff9a5c' },
  { id: 'lemon',    name: 'レモン',     bg: '#fff2b3', card: '#fffdf2', tint: '#f0c400' },
  { id: 'sage',     name: 'セージ',     bg: '#dbe4cd', card: '#fafcf6', tint: '#8fae7c' },
  { id: 'mint',     name: 'ミント',     bg: '#d3f3e4', card: '#f7fffb', tint: '#3fcf96' },
  { id: 'sky',      name: 'スカイ',     bg: '#d6e8ff', card: '#f7fbff', tint: '#4d9bff' },
  { id: 'lavender', name: 'ラベンダー', bg: '#e6dcff', card: '#fbf9ff', tint: '#9a7bff' },
  { id: 'gray',     name: 'グレー',     bg: '#dfe2e7', card: '#ffffff' },
];
const DEFAULT_THEME = 'taupe', DEFAULT_BG = 'sand';
// 以前のテーマ名を、近い新しい色に読み替える
const OLD_PRESET = { greige: 'taupe', mist: 'turquoise', standard: 'blue', washi: 'brown', mint: 'green', sakura: 'pink',
  navy: 'navy', lavender: 'purple', citrus: 'orange', mono: 'charcoal' };

const FOLDER_COLORS = ['#c97b74', '#d49a6a', '#cfae5f', '#8fae7e', '#6fa3a0', '#7d9cc4',
                       '#8b86c2', '#b08cb8', '#d39bb0', '#a08c7a', '#8a969e', '#5b5753'];
const PAPERS = [['plain', '無地'], ['dot', 'ドット'], ['rule', '罫線'], ['grid', '方眼'], ['cloth', '布']];
// 文字の大きさ・フォント（fellnote と同じ）
const SIZES = [['s', '小', 0.9], ['m', '標準', 1], ['l', '大', 1.12], ['xl', '特大', 1.25]];
const BASE_FONT = '-apple-system, "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Meiryo", sans-serif';
const FONTS = [
  { id: 'kaku',   name: 'すっきりゴシック', desc: 'Zen Kaku Gothic New', family: '"Albert Sans", "Zen Kaku Gothic New"' },
  { id: 'system', name: 'ゴシック',   desc: '端末の標準フォント', family: '' },
  { id: 'maru',   name: '丸ゴシック', desc: 'Zen Maru Gothic',    family: '"Zen Maru Gothic"',   gf: 'Zen+Maru+Gothic:wght@500;700' },
  { id: 'mplus',  name: 'まるもじ',   desc: 'M PLUS Rounded 1c',  family: '"M PLUS Rounded 1c"', gf: 'M+PLUS+Rounded+1c:wght@500;700' },
  { id: 'klee',   name: '手書き風',   desc: 'Klee One',           family: '"Klee One"',          gf: 'Klee+One:wght@400;600' },
  { id: 'mincho', name: '明朝',       desc: 'Zen Old Mincho',     family: '"Zen Old Mincho"',    gf: 'Zen+Old+Mincho:wght@400;700' },
];
const FONT_SAMPLE = 'Word 単語';
const fontFamily = f => f.family ? `${f.family}, ${BASE_FONT}` : BASE_FONT;
// Google Fonts は使うときだけ読み込む（見本だけなら、その文字だけの軽い読み込み）
const loadedFonts = new Set();
function loadFont(f, text) {
  if (!f.gf) return;
  const key = f.id + (text ? ':sample' : '');
  if (loadedFonts.has(key) || loadedFonts.has(f.id)) return;
  loadedFonts.add(key);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${f.gf}&display=swap` + (text ? `&text=${encodeURIComponent(text)}` : '');
  document.head.appendChild(link);
}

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
    settings: { mode: 'auto', theme: DEFAULT_THEME, bg: DEFAULT_BG, paper: 'dot', sort: 'jp', quizDir: 'front', quizScope: 'all', autoFill: true },
  };
}

let db;
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    db = raw ? JSON.parse(raw) : sampleData();
  } catch (e) { db = sampleData(); }
  const s = db.settings = Object.assign({ mode: 'auto', paper: 'dot', size: 'm', font: 'kaku', sort: 'jp', quizDir: 'front', quizScope: 'all', autoFill: true }, db.settings || {});
  // 以前の「テーマ」設定から、テーマカラー＋背景色の設定へ移す（背景は白すぎないサンドに）
  if (!s.theme) {
    s.theme = OLD_PRESET[s.preset] || DEFAULT_THEME;
    s.bg = DEFAULT_BG;
    delete s.preset; delete s.custom;
  }
  if (!THEMES.some(t => t.id === s.theme) && s.theme !== 'custom') s.theme = DEFAULT_THEME;
  if (!BACKGROUNDS.some(b => b.id === s.bg) && s.bg !== 'custom') s.bg = DEFAULT_BG;
  db.folders = db.folders || [];
  save();
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); }
  catch (e) { toast('保存に失敗しました（容量不足の可能性）'); }
  if (typeof cloudChanged === 'function') cloudChanged(); // ログイン中はクラウドにも送る（sync.js）
}
const folderById = id => db.folders.find(f => f.id === id);

/* ---------- テーマ適用 ---------- */
const darkMQ = window.matchMedia('(prefers-color-scheme: dark)');
function resolvedMode() { return db.settings.mode === 'auto' ? (darkMQ.matches ? 'dark' : 'light') : db.settings.mode; }
// 白と濃い文字のうち、その色の上でくっきり見える方
function textOn(hex) {
  const L = luminance(hex);
  return (L + 0.05) / 0.074 > 1.05 / (L + 0.05) ? '#2b2a28' : '#ffffff';
}
function accentFor(dark) {
  const s = db.settings;
  if (s.theme === 'custom' && s.customAccent) return dark ? mix(s.customAccent, '#ffffff', 0.28) : s.customAccent;
  const t = THEMES.find(x => x.id === s.theme) || THEMES[0];
  return dark ? t.dark : t.light;
}
// 色味はそのままで、明るさだけ上げる（暗すぎる「じぶん色」の背景を読める明るさに）
function lightenBg(hex) {
  const [r, g, b] = hexToRgb(hex);
  const [h, s] = rgbToHsl(r, g, b);
  for (let l = 0.78; l <= 0.96; l += 0.02) {
    const out = rgbToHex(...hslToRgb(h, s, l));
    if (luminance(out) >= 0.5) return out;
  }
  return '#f6f1e7';
}
function bgDef() {
  const s = db.settings;
  if (s.bg === 'custom') {
    let bg = s.customBg || '#f6f1e7';
    if (luminance(bg) < 0.5) bg = lightenBg(bg);
    return { id: 'custom', name: 'じぶん色', bg, card: mix(bg, '#ffffff', 0.78), tint: s.customBg };
  }
  return BACKGROUNDS.find(x => x.id === s.bg) || BACKGROUNDS[0];
}
function bgColors(b, dark) {
  if (!dark) return { bg: b.bg, card: b.card };
  if (b.darkBg) return { bg: b.darkBg, card: b.darkCard };
  if (b.tint) { const bg = mix(b.tint, '#141416', 0.68); return { bg, card: mix('#ffffff', bg, 0.92) }; }
  return { bg: '#1c1c1e', card: '#2a2a2d' };
}
function applyTheme() {
  const mode = resolvedMode();
  const dark = mode === 'dark';
  const s = db.settings;
  const acc = accentFor(dark);
  const bc = bgColors(bgDef(), dark);
  const text = dark ? '#ecebe8' : '#33302c';
  const r = document.documentElement.style;
  r.setProperty('--bg', bc.bg);
  r.setProperty('--surface', bc.card);
  r.setProperty('--text', text);
  r.setProperty('--sub', dark ? '#9b978f' : '#8d877f');
  r.setProperty('--border', dark ? '#3a3a3e' : mix('#ebe7e1', bc.bg, 0.35));
  r.setProperty('--fill', mix(text, bc.bg, 0.93));
  r.setProperty('--accent', acc);
  // 文字に使う色：明るすぎて紙の上で読みにくい色は、読める濃さまで暗くする
  const t = THEMES.find(x => x.id === s.theme);
  let accText = !dark && t && t.text ? t.text : acc;
  if (!dark) for (let k = 0.1; k < 0.7 && 1.05 / (luminance(accText) + 0.05) < 3.2; k += 0.1) accText = mix(acc, '#000000', k);
  r.setProperty('--accent-text', accText);
  r.setProperty('--accent-soft', dark ? mix(acc, '#1c1c1e', 0.68) : mix(acc, '#ffffff', 0.74));
  // 塗りのボタンは濃すぎないよう背景に少し溶かした色にし、文字はその色に合わせて選ぶ
  const fill = mix(acc, dark ? '#1c1c1e' : '#ffffff', 0.32);
  r.setProperty('--accent-fill', fill);
  r.setProperty('--on-fill', textOn(fill));
  r.setProperty('--on-accent', textOn(acc));
  r.setProperty('--dot', text + '21');
  r.setProperty('--dot-strong', text + '4d');
  r.setProperty('--weave', text + '0b');
  document.body.dataset.paper = s.paper || 'dot';
  r.setProperty('--fs', (SIZES.find(x => x[0] === s.size) || SIZES[1])[2]);
  const font = FONTS.find(x => x.id === s.font) || FONTS[0];
  loadFont(font);
  r.setProperty('--font', fontFamily(font));
  // 数字・英字用のフォントも、すっきりゴシック以外は選んだフォントにそろえる
  r.setProperty('--font-brand', font.id === 'kaku' ? '"Albert Sans", "Helvetica Neue", Arial, sans-serif' : fontFamily(font));
  r.setProperty('color-scheme', dark ? 'dark' : 'light');
  document.querySelector('meta[name=theme-color]').setAttribute('content', bc.bg);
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
// fellnote と同じく、アイコンの地の色は背景色の色味（なければテーマカラー）に合わせる
function updateIcon() {
  const mode = resolvedMode();
  const links = document.querySelectorAll('link[rel=apple-touch-icon], link[rel=icon]');
  const setAll = href => { links.forEach(l => l.setAttribute('href', href)); document.querySelectorAll('.icon-preview').forEach(im => im.src = href); };
  const base = bgDef().tint || accentFor(false);

  const job = ++iconJob;
  const draw = () => {
    if (job !== iconJob) return;
    const cv = document.createElement('canvas'); cv.width = cv.height = 180;
    const ctx = cv.getContext('2d');
    ctx.drawImage(baseIconImg, 0, 0, 180, 180);
    const img = ctx.getImageData(0, 0, 180, 180);
    const [r, g, b] = hexToRgb(base);
    const [hue, sat] = rgbToHsl(r, g, b);
    recolorPixels(img.data, hue, clamp(sat / 0.6, 0.15, 1.5), mode === 'dark');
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
  if (p[0] === 'ask') return { name: 'ask' };
  return { name: 'home' };
}
function go(hash, replace) {
  if (replace) { history.replaceState(null, '', hash); render(); }
  else location.hash = hash;
}
window.addEventListener('hashchange', () => { window.scrollTo(0, 0); openRows.clear(); render(); });

const app = document.getElementById('app');
function render() {
  closeSheet(true);
  const r = route();
  if (r.name === 'folder') renderFolder(r.id, r.tab);
  else if (r.name === 'settings') renderSettings();
  else if (r.name === 'ask') renderAsk();
  else renderHome();
  paintTabbar(r);
}

/* ---------- 画面下のタブ（fellnote と同じ） ---------- */
const TAB_ICONS = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5V18a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9.5a2 2 0 0 0-2-2h-7L10 5H5a2 2 0 0 0-2 2.5z"/></svg>',
  dict: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/><path d="M9 8h6M9 11.5h4"/></svg>',
  quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/><path d="M7.5 11a2 2 0 1 1 2.7 1.9c-.5.2-.7.6-.7 1.1v.5M9.5 17.5v.01"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
};
const tabbar = document.createElement('nav');
tabbar.className = 'tabbar';
TAB_ICONS.ask = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z"/></svg>';
tabbar.innerHTML = [['home', '項目'], ['dict', '辞書'], ['quiz', 'ランダム'], ['ask', '逆引き'], ['settings', '設定']]
  .map(([k, name]) => `<button data-nav="${k}">${TAB_ICONS[k]}<span>${name}</span></button>`).join('');
document.body.appendChild(tabbar);
// 辞書・ランダムは、最後に開いた項目（なければ一番上の項目）を表示する
function navFolder() { return folderById(db.settings.lastFolder) || db.folders[0]; }
tabbar.addEventListener('click', e => {
  const b = e.target.closest('[data-nav]');
  if (!b) return;
  const k = b.dataset.nav;
  if (k === 'home') return go('#/');
  if (k === 'settings') return go('#/settings');
  if (k === 'ask') return go('#/ask');
  const f = navFolder();
  if (!f) { go('#/'); toast('先に項目を作ってください'); return; }
  go('#/f/' + f.id + (k === 'quiz' ? '/quiz' : ''));
});
function paintTabbar(r) {
  const cur = r.name === 'folder' ? r.tab : r.name;
  tabbar.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('on', b.dataset.nav === cur));
}
/* =========================================================
   トップページ（項目フォルダ一覧）
   ========================================================= */
function renderHome() {
  const tiles = db.folders.map(f => {
    const n = f.words.length;
    const m = f.words.filter(w => w.mastered).length;
    const pct = n ? Math.round(m / n * 100) : 0;
    return `<div class="folder" style="--fc:${esc(f.color)}" data-open="${f.id}" role="button" tabindex="0">
      <button class="more" data-edit-folder="${f.id}" aria-label="項目を編集">${I.more}</button>
      <div class="fname">${esc(f.name)}</div>
      <div class="fmeta"><span><span class="num">${n}</span>語</span><span class="bar"><i style="width:${pct}%"></i></span><span class="pct">${pct}%</span></div>
    </div>`;
  }).join('');

  app.innerHTML = `
    <header class="topbar"><div class="topbar-row">
      <h1><img class="logo icon-preview" src="${esc(document.querySelector('link[rel=apple-touch-icon]').getAttribute('href'))}" alt=""><span class="brand">Word Dictionary</span></h1>
      <span class="brand-sub">単語帳辞書</span>
    </div></header>
    <main class="home-main">
      ${db.folders.length
        ? `<div class="home-head"><span>項目</span></div>`
        : '<div class="empty"><b>項目がまだありません</b>「＋」から、ビジネス用語・英語などの項目を作りましょう。</div>'}
      <div class="folder-grid">
        ${tiles}
        <button class="folder add" id="tile-add">${I.plus}<span>項目を追加</span></button>
      </div>
    </main>`;

  app.querySelector('#tile-add').onclick = () => folderSheet();
  app.querySelectorAll('[data-open]').forEach(el => el.addEventListener('click', e => {
    const ed = e.target.closest('[data-edit-folder]');
    if (ed) { e.stopPropagation(); folderSheet(folderById(ed.dataset.editFolder)); return; }
    go('#/f/' + el.dataset.open);
  }));
}

/* =========================================================
   項目フォルダ画面（辞書 / ランダム）
   ========================================================= */
let searchQ = '';
let flipped = new Set();
let currentFolderId = null;

function renderFolder(id, tab) {
  const f = folderById(id);
  if (currentFolderId !== id) { searchQ = ''; flipped = new Set(); currentFolderId = id; quiz = null; }
  if (db.settings.lastFolder !== id) { db.settings.lastFolder = id; save(); }
  const s = db.settings;

  app.innerHTML = `
    <header class="topbar" id="topbar">
      <div class="topbar-row">
        ${db.folders.length > 1 ? `<button class="icon-btn sw-folder" data-step="-1" aria-label="前の項目">${I.back}</button>` : ''}
        <h1 class="center folder-title"><span class="ft">${esc(f.name)}</span></h1>
        ${db.folders.length > 1 ? `<button class="icon-btn sw-folder" data-step="1" aria-label="次の項目">${I.next}</button>` : ''}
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
      </div>
      <div class="jumps" id="jumps"></div>` : ''}
    </header>
    ${tab === 'dict'
      ? `<main class="dict" id="list"></main>
         <button class="fab" id="fab" aria-label="単語を追加">${I.plus}</button>`
      : `<main class="quiz" id="quiz"></main>`}
  `;


  // ‹ › で項目を切り替える（最後の次は最初に戻るループ）
  app.querySelectorAll('.sw-folder').forEach(b => b.onclick = () => {
    const i = db.folders.findIndex(x => x.id === id);
    const n = db.folders.length;
    const next = db.folders[(i + Number(b.dataset.step) + n) % n];
    go('#/f/' + next.id + (tab === 'quiz' ? '/quiz' : ''), true);
    window.scrollTo(0, 0);
  });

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
      } // 英語だけの単語は ABC 順で表示する
    } else {
      if (w.en) {
        const key = norm(w.en);
        const c = key[0] || '';
        add(/[a-z]/.test(c) ? c.toUpperCase() : '#', key, w);
      } // 日本語だけの単語はあいう順で表示する
    }
  }
  const order = mode === 'jp' ? [...ROWS, '他'] : [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '#'];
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
  const words = f.words.filter(w => (mode === 'jp' ? w.jp : w.en) && matches(w, q));
  const groups = buildGroups(words, mode);
  lastGroups = groups;

  if (!f.words.length) {
    list.innerHTML = `<div class="empty"><b>単語がまだありません</b>右下の「＋」から追加できます。</div>`;
  } else if (!words.length && !q) {
    list.innerHTML = `<div class="empty"><b>${mode === 'jp' ? '日本語' : '英語'}の単語がありません</b>${mode === 'jp' ? '「ABC」' : '「あいう」'}に切り替えると表示されます。</div>`;
  } else if (!words.length) {
    list.innerHTML = `<div class="empty"><b>見つかりませんでした</b>「${esc(searchQ)}」に一致する単語はありません。</div>`;
  } else {
    list.innerHTML = groups.map(g => `<section data-sec="${esc(g.k)}"><div class="section-h">${g.label === g.k || g.label === g.k + '行' ? `<span class="ch">${esc(g.k)}</span>${g.label === g.k ? '' : '行'}` : esc(g.label)}</div>${g.items.map(w => wordRow(w, mode, q)).join('')}</section>`).join('');
  }

  setupSwipe(list, f);
  list.onclick = e => {
    if (swipeJustEnded) { swipeJustEnded = false; return; } // スワイプの直後はめくらない
    if (openRow) { closeSwipe(); return; } // ボタンが出ているときのタップは閉じるだけ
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

  renderJumps(groups, mode);
}

/* ---------- 検索の下の行ジャンプ（あかさたな… / ABC…） ----------
   横にスクロールでき、タップでその行へ飛ぶ。単語がない行は薄く表示 */
function renderJumps(groups, mode) {
  const el = document.getElementById('jumps');
  if (!el) return;
  const has = new Set(groups.map(g => g.k));
  const keys = mode === 'jp' ? [...ROWS] : [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  ['他', '#'].forEach(k => { if (has.has(k)) keys.push(k); });
  el.innerHTML = keys.map(k => `<button data-jump="${esc(k)}" ${has.has(k) ? '' : 'disabled'}>${esc(k)}</button>`).join('');
  el.onclick = e => {
    const b = e.target.closest('[data-jump]');
    if (!b || b.disabled) return;
    const sec = document.querySelector(`section[data-sec="${CSS.escape(b.dataset.jump)}"]`);
    if (!sec) return;
    jumpLock = Date.now() + 700; // 飛んだ直後は、押した行に印を残す
    window.scrollTo(0, sec.getBoundingClientRect().top + window.scrollY - document.getElementById('topbar').offsetHeight);
    markJump(b.dataset.jump);
  };
  markJump(groups[0] && groups[0].k);
}
// いま表示している行のボタンに印をつけ、見える位置まで横に送る
function markJump(k) {
  const el = document.getElementById('jumps');
  if (!el) return;
  el.querySelectorAll('[data-jump]').forEach(b => {
    const on = b.dataset.jump === k;
    b.classList.toggle('on', on);
    if (on) el.scrollTo({ left: b.offsetLeft - el.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
  });
}
let jumpRaf = 0, jumpLock = 0;
window.addEventListener('scroll', () => {
  if (jumpRaf || Date.now() < jumpLock || !document.getElementById('jumps')) return;
  jumpRaf = requestAnimationFrame(() => {
    jumpRaf = 0;
    const top = (document.getElementById('topbar')?.offsetHeight || 0) + 4;
    let cur = null;
    document.querySelectorAll('#list section[data-sec]').forEach(s => { if (s.getBoundingClientRect().top <= top) cur = s.dataset.sec; });
    if (!cur) cur = document.querySelector('#list section[data-sec]')?.dataset.sec;
    const b = document.querySelector('#jumps .on');
    if (cur && (!b || b.dataset.jump !== cur)) markJump(cur);
  });
}, { passive: true });

/* ---------- 単語のスワイプ：左へ＝「編集」、右へ＝「削除」のボタンが出る ----------
   スワイプで開いたボタンをタップしたときだけ実行する。ほかをタップすると閉じる */
const SWIPE_OPEN = 50, SWIPE_W = 88;
let swipeJustEnded = false, openRow = null;
function deleteWord(f, w) {
  if (!confirm(`「${w.jp || w.en}」を削除します。よろしいですか？`)) return false;
  f.words = f.words.filter(x => x.id !== w.id); flipped.delete(w.id);
  save(); renderList(f); toast('削除しました');
  return true;
}
function closeSwipe(row = openRow) {
  if (!row) return;
  const inner = row.querySelector('.inner');
  inner.style.transition = 'transform .2s ease';
  inner.style.transform = '';
  row.querySelector('.sw-act')?.remove();
  if (openRow === row) openRow = null;
  setTimeout(() => { if (openRow !== row) { row.classList.remove('swiping', 'sw-r', 'sw-l', 'open'); inner.style.transition = ''; } }, 200);
}
function openSwipe(row, dir) {
  if (openRow && openRow !== row) closeSwipe();
  const inner = row.querySelector('.inner');
  inner.style.transition = 'transform .2s ease';
  inner.style.transform = ''; // 文字は動かさず、ボタンの分だけ余白をあけて重ならないようにする
  row.classList.add('swiping', 'open');
  row.classList.toggle('sw-l', dir < 0); row.classList.toggle('sw-r', dir > 0);
  row.querySelector('.sw-act')?.remove();
  const b = document.createElement('button');
  b.className = 'sw-act ' + (dir < 0 ? 'right' : 'left');
  b.dataset.act = dir < 0 ? 'edit' : 'del';
  b.textContent = dir < 0 ? '編集' : '削除';
  row.appendChild(b);
  openRow = row;
  setTimeout(() => { inner.style.transition = ''; }, 200);
}
// 開いた行の外をタップしたら閉じる
document.addEventListener('touchstart', e => { if (openRow && !openRow.contains(e.target)) closeSwipe(); }, { passive: true });
document.addEventListener('mousedown', e => { if (openRow && !openRow.contains(e.target)) closeSwipe(); });
function setupSwipe(list, f) {
  if (list.dataset.swipe) return; // 一覧を作り直しても、登録は1回だけ
  list.dataset.swipe = '1';
  let s = null;
  list.addEventListener('touchstart', e => {
    const row = e.target.closest('[data-w]');
    if (!row || e.touches.length !== 1 || e.target.closest('.sw-act')) { s = null; return; }
    s = { row, base: 0, x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, on: false };
  }, { passive: true });
  list.addEventListener('touchmove', e => {
    if (!s) return;
    const mx = e.touches[0].clientX - s.x, my = e.touches[0].clientY - s.y;
    if (!s.on) {
      if (Math.abs(my) > 10 && Math.abs(my) > Math.abs(mx)) { s = null; return; } // 縦スクロール
      if (Math.abs(mx) < 10) return;
      s.on = true; s.row.classList.add('swiping');
      s.row.querySelector('.sw-act')?.remove();
      s.row.classList.remove('open'); if (openRow === s.row) openRow = null;
    }
    if (e.cancelable) e.preventDefault();
    s.dx = Math.max(-130, Math.min(130, s.base + mx));
    s.row.querySelector('.inner').style.transform = `translateX(${s.dx}px)`;
    s.row.classList.toggle('sw-r', s.dx > 0);
    s.row.classList.toggle('sw-l', s.dx < 0);
  }, { passive: false });
  const end = () => {
    if (!s) return;
    const { row, dx, on } = s; s = null;
    if (!on) return;
    swipeJustEnded = true; setTimeout(() => { swipeJustEnded = false; }, 400);
    if (Math.abs(dx) >= SWIPE_OPEN) openSwipe(row, dx < 0 ? -1 : 1);
    else { if (openRow === row) openRow = null; closeSwipe(row); }
  };
  list.addEventListener('touchend', end);
  list.addEventListener('touchcancel', () => { if (s && s.on) closeSwipe(s.row); s = null; });
  // 出てきた「編集」「削除」をタップしたときだけ実行
  list.addEventListener('click', e => {
    const b = e.target.closest('.sw-act');
    if (!b) return;
    e.stopPropagation();
    const row = b.closest('[data-w]');
    const w = f.words.find(x => x.id === row.dataset.w);
    closeSwipe(row);
    if (!w) return;
    if (b.dataset.act === 'edit') wordSheet(f, w);
    else setTimeout(() => deleteWord(f, w), 120);
  }, true);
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
      </div>
      <div class="quiz-hint">スペースでめくる ・ ← まだ ・ → 覚えた</div>`;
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
/* ---------- 下にスワイプで更新（トップ・単語・ランダム） ----------
   ランダム問題では、いまと別の単語から出題し直す */
const ptr = document.createElement('div');
ptr.className = 'ptr';
ptr.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v4.5h-4.5"/></svg>';
document.body.appendChild(ptr);
const PTR_GO = 64;
let pull = null, refreshing = false;
function setPtr(d) {
  ptr.style.transform = `translate(-50%, ${d}px)`;
  ptr.style.opacity = Math.min(1, d / PTR_GO);
  ptr.querySelector('svg').style.transform = `rotate(${d * 4}deg)`;
  ptr.classList.toggle('ready', d >= PTR_GO);
}
const pageTop = () => window.scrollY + (document.getElementById('quiz')?.scrollTop || 0);
document.addEventListener('touchstart', e => {
  pull = null;
  if (refreshing || e.touches.length !== 1 || route().name === 'settings' || document.querySelector('.sheet')) return;
  if (e.target.closest('#idx, input, textarea, select') || pageTop() > 0) return;
  pull = { x: e.touches[0].clientX, y: e.touches[0].clientY, d: 0 };
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!pull) return;
  const dx = e.touches[0].clientX - pull.x, dy = e.touches[0].clientY - pull.y;
  if (!pull.d && Math.abs(dx) > Math.abs(dy)) { pull = null; return; } // 横スワイプは対象外
  if (dy <= 0 || pageTop() > 0) { if (pull.d) { pull.d = 0; setPtr(0); } return; }
  if (e.cancelable) e.preventDefault();
  pull.d = Math.min(dy * 0.5, 110);
  setPtr(pull.d);
}, { passive: false });
document.addEventListener('touchend', () => {
  if (!pull) return;
  const d = pull.d; pull = null;
  if (d >= PTR_GO) refreshPage(); else setPtr(0);
});
document.addEventListener('touchcancel', () => { if (pull) { pull = null; setPtr(0); } });
function refreshPage() {
  refreshing = true;
  ptr.classList.add('spin'); setPtr(PTR_GO);
  setTimeout(() => {
    const r = route();
    if (r.name === 'folder' && r.tab === 'quiz') {
      const f = folderById(r.id);
      const cur = quiz && quiz.folderId === f.id ? quiz.deck[quiz.i] : null;
      startQuiz(f);
      if (cur && quiz.deck.length > 1 && quiz.deck[0] === cur) [quiz.deck[0], quiz.deck[1]] = [quiz.deck[1], quiz.deck[0]];
      renderQuiz(f);
      toast('別の単語を出しました');
    } else {
      load(); applyTheme(); render();
      navigator.serviceWorker?.getRegistration().then(reg => reg && reg.update()).catch(() => {});
      toast('更新しました');
    }
    ptr.classList.remove('spin'); setPtr(0);
    refreshing = false;
  }, 380);
}

// パソコン用：スペース／Enter でめくる、← まだ、→ 覚えた
document.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea, select') || document.querySelector('.sheet') || e.metaKey || e.ctrlKey || e.altKey) return;
  const card = document.querySelector('#quiz #card');
  if (!card) return;
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); card.click(); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); document.getElementById('ans-ok')?.click(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); document.getElementById('ans-ng')?.click(); }
});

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

/* ---------- 項目フォルダの追加・編集 ---------- */
function folderSheet(f) {
  const editing = !!f;
  let color = f ? f.color : FOLDER_COLORS[db.folders.length % FOLDER_COLORS.length];
  const isPreset = c => FOLDER_COLORS.includes(c.toLowerCase());
  openSheet(`
    <div class="sheet-head">
      <button class="link-btn cancel" data-close>キャンセル</button>
      <h3>${editing ? '項目を編集' : '項目を追加'}</h3>
      <button class="link-btn" id="f-save">${editing ? '保存' : '追加'}</button>
    </div>
    <div class="field"><label>項目名</label><input type="text" id="f-name" value="${esc(f ? f.name : '')}" placeholder="例：ビジネス用語、英単語、簿記…" maxlength="40"></div>
    <div class="err" id="f-err"></div>
    <div class="field"><label>フォルダの色</label>
      <div class="swatches" id="sw">
        ${FOLDER_COLORS.map(c => `<button class="swatch" data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}
      </div>
      <div class="color-row" style="margin-top:8px"><span>好きな色を選ぶ</span>
        <span class="color-input" id="custom-wrap"><input type="color" id="f-custom" value="${esc(color)}"></span></div>
    </div>
    ${editing ? `<button class="btn danger wide" id="f-del">この項目を削除</button>` : ''}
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
      if (!n) { sheet.querySelector('#f-err').textContent = '項目名を入力してください'; name.focus(); return; }
      if (editing) { f.name = n; f.color = color; }
      else db.folders.push({ id: uid(), name: n, color, createdAt: Date.now(), words: [] });
      save(); closeSheet(); render(); toast(editing ? '保存しました' : '項目を追加しました');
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
      if (deleteWord(f, w)) closeSheet();
    });
    if (!editing) setTimeout(() => $('#w-jp').focus(), 250);
  });
}

/* =========================================================
   テーマ・設定ページ
   ========================================================= */
/* =========================================================
   逆引き：意味や説明から、当てはまる単語を全項目から探す
   ========================================================= */
let askQ = '';
// 意味の判定に効かない、よく出る言い回し
const ASK_STOP = new Set(['こと', 'する', 'もの', 'ため', 'ある', 'いる', 'です', 'ます', 'など', 'よう', 'られ', 'れる',
  'して', 'した', 'ない', 'その', 'この', 'すこ', 'とき', 'ので', 'から', 'まで', 'ての', 'てい', 'のこ', 'とを', 'をす']);
const askClean = s => norm(s).replace(/[\s、。，．,.!?！？「」『』（）()［］\[\]・:：;；\/／〜~"'“”]/g, '');
// スペースで区切った言葉は、それぞれ別のキーワードとして扱う
const askTerms = s => (s || '').split(/[\s　]+/).map(askClean).filter(Boolean);
function askGrams(s) {
  const g = [];
  askTerms(s).forEach(t => {
    if (t.length === 1) g.push(t);
    for (let i = 0; i < t.length - 1; i++) g.push(t.slice(i, i + 2));
  });
  return g;
}
function askSearch(q) {
  const all = [];
  db.folders.forEach(f => f.words.forEach(w => all.push({ f, w,
    mean: new Set(askGrams(w.meaning)), other: new Set(askGrams([w.jp, w.reading, w.en].join(' '))),
    meanText: askClean(w.meaning), otherText: askClean([w.jp, w.reading, w.en].join(' ')) })));
  const terms = [...new Set(askTerms(q))];
  let Q = [...new Set(askGrams(q))].filter(g => !ASK_STOP.has(g));
  if (!Q.length) Q = [...new Set(askGrams(q))];
  if (!terms.length || !all.length) return [];
  // みんなの意味によく出る文字の組み合わせほど軽く、珍しいものほど重く数える
  const df = new Map(), seen = new Set();
  all.forEach(x => { x.mean.forEach(g => df.set(g, (df.get(g) || 0) + 1)); x.mean.forEach(g => seen.add(g)); x.other.forEach(g => seen.add(g)); });
  const wt = g => Math.log(1 + all.length / (1 + (df.get(g) || 0)));
  // どの単語にも出てこない言い回し（「上司に」など）は、点を下げる理由にしない
  const known = Q.filter(g => seen.has(g));
  const total = known.reduce((s, g) => s + wt(g), 0);
  const cover = Q.length ? Math.sqrt(known.length / Q.length) : 0;
  const whole = askClean(q);
  const marks = [...new Set([...Q, ...terms])];
  return all.map(x => {
    let hit = 0;
    known.forEach(g => { hit += wt(g) * (x.mean.has(g) ? 1 : x.other.has(g) ? 0.5 : 0); });
    let score = total ? hit / total * cover : 0;
    if (whole.length >= 2 && x.meanText.includes(whole)) score += 0.5;
    // キーワードがそのまま入っている単語は高く（意味に入っていれば満点、単語・よみ・英語なら少し低く）
    const found = terms.reduce((s, t) => s + (x.meanText.includes(t) ? 1 : x.otherText.includes(t) ? 0.8 : 0), 0);
    score += 0.6 * found / terms.length;
    return { ...x, score, marks };
  }).filter(x => x.score >= 0.25).sort((a, b) => b.score - a.score).slice(0, 10);
}
// 意味の中で、入力と重なった文字に印をつける
function askMark(text, marks) {
  text = text || '';
  const t = toHira(text.normalize('NFKC').toLowerCase());
  if (t.length !== text.length) return esc(text);
  const on = new Array(text.length).fill(false);
  marks.forEach(m => { for (let i = t.indexOf(m); i >= 0; i = t.indexOf(m, i + 1)) for (let k = 0; k < m.length; k++) on[i + k] = true; });
  let out = '', open = false;
  for (let i = 0; i < text.length; i++) {
    if (on[i] && !open) { out += '<mark>'; open = true; }
    if (!on[i] && open) { out += '</mark>'; open = false; }
    out += esc(text[i]);
  }
  return out + (open ? '</mark>' : '');
}function renderAsk() {
  const count = db.folders.reduce((s, f) => s + f.words.length, 0);
  app.innerHTML = `
    <header class="topbar" id="topbar"><div class="topbar-row"><h1 class="center">逆引き</h1></div></header>
    <main class="ask">
      <div class="ask-box">
        <textarea id="ask-q" rows="2" placeholder="意味・説明・キーワードを入れてください（例：会議 予定）" enterkeyhint="search">${esc(askQ)}</textarea>
        <button class="btn primary ask-go" id="ask-go">${I.search}<span>検索</span></button>
      </div>
      <div id="ask-res"></div>
    </main>`;
  const q = app.querySelector('#ask-q');
  const res = app.querySelector('#ask-res');
  const show = () => {
    askQ = q.value;
    if (!count) { res.innerHTML = '<div class="empty"><b>単語がまだありません</b>辞書に単語を追加すると、ここで探せます。</div>'; return; }
    if (!askClean(askQ)) { res.innerHTML = `<p class="ask-hint">意味・説明・使う場面などを入れると、当てはまりそうな単語を探します。うろ覚えの言い方や、スペースで区切ったキーワードでも探せます。</p>`; return; }
    const hits = askSearch(askQ);
    if (!hits.length) { res.innerHTML = '<div class="empty"><b>見つかりませんでした</b>別の言い方や、短いことばで試してみてください。</div>'; return; }
    res.innerHTML = `<div class="ask-count">当てはまりそうな単語 ${hits.length}件</div>` + hits.map((x, i) => {
      const w = x.w, main = w.jp || w.en;
      const sub = [w.jp && w.reading && w.reading !== w.jp ? w.reading : '', w.jp && w.en ? w.en : ''].filter(Boolean).join(' ・ ');
      return `<button class="ask-item ${i === 0 ? 'top' : ''}" data-f="${x.f.id}" data-w="${w.id}">
        <span class="ask-head"><span class="ask-word">${esc(main)}</span><span class="ask-folder" style="--fc:${esc(x.f.color)}">${esc(x.f.name)}</span></span>
        ${sub ? `<span class="ask-sub">${esc(sub)}</span>` : ''}
        <span class="ask-mean">${w.meaning ? askMark(w.meaning, x.marks) : '（意味が未入力です）'}</span></button>`;
    }).join('');
  };
  let t = 0;
  q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(show, 150); });
  q.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); q.blur(); show(); } });
  // 結果をタップ：その項目の辞書で、その単語の意味を開いて見せる
  res.addEventListener('click', e => {
    const b = e.target.closest('.ask-item');
    if (!b) return;
    const f = folderById(b.dataset.f), w = f && f.words.find(x => x.id === b.dataset.w);
    if (!w) return;
    currentFolderId = f.id; quiz = null; flipped = new Set([w.id]);
    searchQ = w.jp || w.en;
    db.settings.sort = w.jp ? 'jp' : 'en'; save();
    go('#/f/' + f.id);
  });
  app.querySelector('#ask-go').onclick = () => { q.blur(); show(); };
  show();
  measureHead();
}

let openRows = new Set(); // 開いている設定の行（設定ページを開いたときは全部閉じておく）
const CHECK_SM = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg>';

function renderSettings() {
  const s = db.settings;
  const dark = resolvedMode() === 'dark';
  const t = THEMES.find(x => x.id === s.theme);
  const b = bgDef();
  const bc = bgColors(b, dark);
  const modeName = { auto: '端末に合わせる', light: 'ライト', dark: 'ダーク' }[s.mode] || '';
  const paperName = (PAPERS.find(p => p[0] === (s.paper || 'dot')) || PAPERS[1])[1];
  const fold = (row, title, now, body) => `
    <details class="group fold" data-row="${row}" ${openRows.has(row) ? 'open' : ''}>
      <summary><span class="f-title">${title}</span><span class="f-now">${now}</span></summary>
      ${body}
    </details>`;

  const themeSw = THEMES.map(x => {
    const col = dark ? x.dark : x.light;
    return `<button class="swatch ${x.id === s.theme ? 'on' : ''}" data-theme="${x.id}" aria-label="${x.name}" title="${x.name}">
      <span class="dot" style="background:${col};color:${textOn(col)}">${CHECK_SM}</span></button>`;
  }).join('') + `<label class="swatch custom ${s.theme === 'custom' ? 'on' : ''}" title="じぶん色">
      <span class="dot" ${s.theme === 'custom' ? `style="background:${accentFor(dark)};color:${textOn(accentFor(dark))}"` : ''}>${s.theme === 'custom' ? CHECK_SM : ''}</span>
      <input type="color" id="custom-accent" value="${esc(s.customAccent || '#ff6fa8')}" aria-label="好きなテーマカラーを選ぶ"></label>`;

  const bgSw = BACKGROUNDS.map(x => {
    const c = bgColors(x, dark);
    return `<button class="swatch bg ${x.id === s.bg ? 'on' : ''}" data-bg="${x.id}" aria-label="${x.name}" title="${x.name}">
      <span class="dot" style="background:${c.bg}"><span class="inner" style="background:${c.card}">${CHECK_SM}</span></span></button>`;
  }).join('') + `<label class="swatch custom bg ${s.bg === 'custom' ? 'on' : ''}" title="じぶん色">
      <span class="dot" ${s.bg === 'custom' ? `style="background:${bc.bg}"` : ''}></span>
      <input type="color" id="custom-bg" value="${esc(s.customBg || '#ffd6e5')}" aria-label="好きな背景色を選ぶ"></label>`;

  app.innerHTML = `
    <header class="topbar" id="topbar"><div class="topbar-row">
      <h1 class="center">設定</h1>
    </div></header>
    <main class="settings">
      <div class="set-row">
        ${fold('color', 'テーマカラー', `<span class="f-dot" style="background:${accentFor(dark)}"></span>${t ? t.name : 'じぶん色'}`, `<div class="swatches">${themeSw}</div>`)}
        ${fold('color', '背景色', `<span class="f-dot" style="background:${bc.bg}"><span style="background:${bc.card}"></span></span>${esc(b.name)}`, `<div class="swatches">${bgSw}</div>`)}
      </div>
      <div class="set-row">
        ${fold('look', '表示モード', modeName, `<div class="seg v">
          <button data-mode="auto" class="${s.mode === 'auto' ? 'on' : ''}">端末に合わせる</button>
          <button data-mode="light" class="${s.mode === 'light' ? 'on' : ''}">ライト</button>
          <button data-mode="dark" class="${s.mode === 'dark' ? 'on' : ''}">ダーク</button></div>`)}
        ${fold('look', '紙', paperName, `<div class="papers">
          ${PAPERS.map(([id, name]) => `<button class="${(s.paper || 'dot') === id ? 'on' : ''}" data-paper-set="${id}"><span class="pv" data-paper="${id}"></span>${name}</button>`).join('')}</div>`)}
      </div>
      <div class="set-row">
        ${fold('type', '文字の大きさ', (SIZES.find(x => x[0] === s.size) || SIZES[1])[1], `<div class="seg two">
          ${SIZES.map(([id, name]) => `<button data-size="${id}" class="${s.size === id ? 'on' : ''}">${name}</button>`).join('')}</div>`)}
        ${fold('type', 'フォント', esc((FONTS.find(x => x.id === s.font) || FONTS[0]).name), `<div class="font-list">
          ${FONTS.map(f => { loadFont(f, FONT_SAMPLE); return `<button class="font-opt ${s.font === f.id ? 'on' : ''}" data-font="${f.id}">
            <span class="fo-name" style="font-family:${esc(fontFamily(f))}">${esc(f.name)}</span>
            <span class="fo-sample" style="font-family:${esc(fontFamily(f))}">${FONT_SAMPLE}</span></button>`; }).join('')}</div>`)}
      </div>

      <div class="set-row tool-row">
      ${fold('tool', 'ホーム画面のアイコン', `<img class="f-icon icon-preview" src="${esc(document.querySelector('link[rel=apple-touch-icon]').getAttribute('href'))}" alt="">色に連動`, `
        <div class="icon-panel">
          <img class="icon-preview" src="${esc(document.querySelector('link[rel=apple-touch-icon]').getAttribute('href'))}" alt="いまのアイコン" width="60" height="60">
          <p>背景色とテーマカラーに合わせた色になります。Safari の「共有 → ホーム画面に追加」で、この色のアイコンが追加されます。</p>
        </div>
        <p class="note">すでに追加済みのアイコンは自動では変わりません。色を変えたいときは、ホーム画面のアイコンを削除してから追加し直してください（単語のデータは消えません）。</p>`)}

      ${fold('tool', '単語の自動入力', s.autoFill ? 'オン' : 'オフ', `
        <div class="seg">
          <button data-af="1" class="${s.autoFill ? 'on' : ''}">オン</button>
          <button data-af="0" class="${s.autoFill ? '' : 'on'}">オフ</button>
        </div>
        <p class="note">オンにすると、単語を入れたときに英訳／和訳と意味（日本語版 Wikipedia の要約）を空欄に自動で入れます。調べるために、入力した単語だけを翻訳サービス（MyMemory）と Wikipedia に送ります。オフでも、追加画面の「自動で調べる」ボタンを押したときだけ調べられます。</p>`)}
      </div>

      <div class="set-row acct-row">
      ${fold('acct', 'アカウント・同期', cloudSummary(), `<div class="cl-panel">${cloudPanel()}</div>`)}
      ${fold('acct', 'データのバックアップ', '保存・復元', `
        <div class="row-btns">
          <button class="btn" id="export">バックアップを保存</button>
          <button class="btn" id="import">バックアップから復元</button>
        </div>
        <input type="file" id="import-file" accept="application/json,.json" hidden>
        <p class="note">${cloud.user ? 'ログイン中は、単語がクラウドにも保存されています。念のため、ときどき「バックアップを保存」でファイルに書き出しておくと安心です。' : 'ログインしていない間、単語はこの端末の中だけに保存されます。機種変更の前などに「バックアップを保存」でファイルに書き出しておくと安心です。'}</p>`)}
      </div>
    </main>`;

  const update = patch => { Object.assign(s, patch); save(); applyTheme(); renderSettings(); };
  // 同じ行の左右は一緒に開いて一緒に閉じる
  app.querySelectorAll('details.fold > summary').forEach(sm => sm.addEventListener('click', e => {
    e.preventDefault();
    const row = sm.parentElement.dataset.row;
    const open = !sm.parentElement.open;
    if (open) openRows.add(row); else openRows.delete(row);
    app.querySelectorAll(`details.fold[data-row="${row}"]`).forEach(d => d.open = open);
  }));
  app.querySelectorAll('[data-theme]').forEach(el => el.onclick = () => update({ theme: el.dataset.theme }));
  app.querySelectorAll('[data-bg]').forEach(el => el.onclick = () => update({ bg: el.dataset.bg }));
  app.querySelectorAll('[data-mode]').forEach(el => el.onclick = () => update({ mode: el.dataset.mode }));
  app.querySelectorAll('[data-paper-set]').forEach(el => el.onclick = () => update({ paper: el.dataset.paperSet }));
  app.querySelectorAll('[data-size]').forEach(el => el.onclick = () => update({ size: el.dataset.size }));
  app.querySelectorAll('[data-font]').forEach(el => el.onclick = () => update({ font: el.dataset.font }));
  app.querySelectorAll('[data-af]').forEach(el => el.onclick = () => update({ autoFill: el.dataset.af === '1' }));
  // じぶん色：選んでいる間もすぐ画面に反映し、閉じたら一覧を作り直す
  const live = (id, patch) => {
    const inp = app.querySelector(id);
    inp.addEventListener('input', () => {
      Object.assign(s, patch(inp.value)); save(); applyTheme();
      const lbl = inp.closest('.swatch');
      lbl.parentElement.querySelectorAll('.swatch').forEach(x => x.classList.toggle('on', x === lbl));
    });
    inp.addEventListener('change', () => renderSettings());
  };
  live('#custom-accent', v => ({ theme: 'custom', customAccent: v }));
  live('#custom-bg', v => ({ bg: 'custom', customBg: v }));

  app.querySelector('#export').onclick = exportData;
  const file = app.querySelector('#import-file');
  app.querySelector('#import').onclick = () => file.click();
  file.onchange = () => importData(file.files[0]);
  bindCloudPanel(app.querySelector('.cl-panel'));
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
      if (!confirm(`バックアップ（${d.folders.length}項目・${n}語）で今のデータを置き換えます。${cloud.user ? '\nログイン中なので、ほかの端末の単語も置き換わります。' : ''}よろしいですか？`)) return;
      localStorage.setItem(STORE_KEY, JSON.stringify(d));
      load(); applyTheme(); go('#/'); render(); toast('復元しました');
    } catch (e) { alert('このファイルは読み込めませんでした。単語帳のバックアップファイルを選んでください。'); }
  };
  r.readAsText(file);
}

/* ---------- はじめて開いた人への案内 ---------- */
function welcomeSheet() {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  openSheet(`
    <div class="sheet-head"><h3>Word Dictionary へようこそ</h3></div>
    <div class="welcome">
      <ul>
        <li><b>項目</b>ごとに単語をまとめ、<b>辞書</b>で調べたり、<b>ランダム</b>で覚えたりできます。</li>
        <li>意味は分かるのに単語が出てこない時は、<b>逆引き</b>で意味から探せます。</li>
        <li>設定の「アカウント・同期」でログインすると、iPhone・iPad・PC で同じ単語帳を使えます。</li>
      </ul>
      ${standalone ? '' : `<p class="note">${ios ? 'Safari の「共有」ボタン →「ホーム画面に追加」で、アプリのように使えます。' : 'ブラウザのメニューから「ホーム画面に追加」や「インストール」を選ぶと、アプリのように使えます。'}</p>`}
      <p class="welcome-q">どちらで始めますか？</p>
      <div class="row-btns">
        <button class="btn primary" id="wl-sample">サンプル付きで始める</button>
        <button class="btn" id="wl-empty">空っぽで始める</button>
      </div>
      <button class="linkbtn" id="wl-login">ほかの端末で使っている方は、ログイン</button>
    </div>`, el => {
    const done = () => { closeSheet(); render(); };
    el.querySelector('#wl-sample').onclick = done;
    el.querySelector('#wl-empty').onclick = () => { db.folders = []; save(); done(); };
    el.querySelector('#wl-login').onclick = () => { db.folders = []; save(); closeSheet(); openRows.add('acct'); go('#/settings', true); };
  });
}

/* ---------- 起動 ---------- */
const firstRun = !localStorage.getItem(STORE_KEY);
load();
applyTheme();
render();
if (firstRun) welcomeSheet();
cloudStart();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
