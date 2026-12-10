/* =========================================================
   クラウド同期（Firebase / Google・メールでログイン）
   ---------------------------------------------------------
   ・データは users/{uid}/items/{id} に「1件ずつ」保存する
       f_<id> … 項目（名前・色・並び順）
       w_<id> … 単語（どの項目のものか folderId を持つ）
       settings … 設定（最後に開いた項目だけは端末ごと）
     中身は j（JSON 文字列）、消したものは j:null の「消した印」にする。
   ・u（サーバーの時刻）で「前回から変わった分だけ」を読むので、
     無料枠（読み込み 1日5万回）をほとんど使わない。
   ・端末には「最後にクラウドと揃えた中身」（base）を覚えておき、
     自分の変更とほかの端末の変更を見分ける。両方で同じ単語を変えたら、
     あとから送った方が残る。
   このファイルは app.js より先に読み込む（中の関数は呼ばれた時に app.js の関数を使う）
   ========================================================= */
const FB_VER = '10.14.1';
const CLOUD_FLAG = 'tango-cloud';     // この端末でログインしたことがある（起動時に Firebase を読む）
const BASE_PREFIX = 'tango-sync-';    // + uid：最後にクラウドと揃えた中身
const cloud = {
  state: 'off',        // off / loading / out / syncing / ok / offline / error
  ready: false, user: null, backend: null, unsub: null,
  base: null, firstTime: false, merged: false, inflight: new Map(),
  timer: 0, lastSync: 0, error: '', needRender: false, booting: null,
};

/* ---------- db ⇔ 1件ずつ ---------- */
function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') { const o = {}; Object.keys(v).sort().forEach(k => { if (v[k] !== undefined) o[k] = sortKeys(v[k]); }); return o; }
  return v;
}
function cloudFlat(d) {
  const m = new Map();
  (d.folders || []).forEach((f, i) => {
    const { words, ...meta } = f;
    m.set('f_' + f.id, JSON.stringify(sortKeys({ ...meta, order: i })));
    (words || []).forEach(w => m.set('w_' + w.id, JSON.stringify(sortKeys({ ...w, folderId: f.id }))));
  });
  const { lastFolder, ...s } = d.settings || {};
  m.set('settings', JSON.stringify(sortKeys(s)));
  return m;
}
function cloudUnflat(m, prev) {
  const folders = [], words = [];
  m.forEach((j, k) => {
    if (k.startsWith('f_')) folders.push(JSON.parse(j));
    else if (k.startsWith('w_')) words.push(JSON.parse(j));
  });
  folders.sort((a, b) => (a.order - b.order) || ((a.createdAt || 0) - (b.createdAt || 0)));
  const byId = new Map();
  const out = folders.map(({ order, ...meta }) => { const f = { ...meta, words: [] }; byId.set(f.id, f); return f; });
  words.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  // 項目が消された単語は、ここで一緒に消える
  words.forEach(({ folderId, ...w }) => { const f = byId.get(folderId); if (f) f.words.push(w); });
  const s = m.has('settings') ? JSON.parse(m.get('settings')) : { ...prev.settings };
  s.lastFolder = prev.settings && prev.settings.lastFolder;
  return { ...prev, folders: out, settings: s };
}

/* ---------- 覚えておく中身（base） ---------- */
function loadBase(uid) {
  try { const b = JSON.parse(localStorage.getItem(BASE_PREFIX + uid)); if (b && b.items) return b; } catch (e) {}
  return null;
}
function saveBase() {
  if (!cloud.user || !cloud.base) return;
  try { localStorage.setItem(BASE_PREFIX + cloud.user.uid, JSON.stringify(cloud.base)); } catch (e) {}
}
const tsCmp = (a, b) => (a.s - b.s) || (a.n - b.n);

/* ---------- 同期のしくみ（Firebase がなくても試せるよう、送受信は backend に任せる） ---------- */
function cloudStartSync(user, backend) {
  cloudStopSync();
  cloud.user = user; cloud.backend = backend; cloud.merged = false; cloud.inflight = new Map();
  cloud.base = loadBase(user.uid);
  cloud.firstTime = !cloud.base;
  if (!cloud.base) cloud.base = { cursor: null, items: {} };
  setCloudState('syncing');
  cloud.unsub = backend.listen(cloud.base.cursor, cloudOnSnap);
}
function cloudStopSync() {
  if (cloud.unsub) { try { cloud.unsub(); } catch (e) {} }
  clearTimeout(cloud.timer);
  cloud.unsub = null; cloud.backend = null; cloud.merged = false; cloud.inflight = new Map();
}
function cloudOnSnap(s) {
  if (!cloud.merged) {
    // 最初はサーバーの返事を待つ（圏外の空っぽの返事で「クラウドは空」と思わないように）
    if (s.fromCache) { setCloudState('offline'); return; }
    const docs = s.all.filter(d => !d.pending);
    if (cloud.firstTime) cloudFirstMerge(docs);
    cloudApply(docs);
    cloud.merged = true; cloud.firstTime = false;
    setCloudState('ok');
    cloudPush();
    return;
  }
  cloudApply(s.changes.filter(d => !d.pending));
  if (s.fromCache) setCloudState('offline');
  else if (cloud.state === 'offline') { setCloudState('ok'); cloudPush(); }
}
// サンプルのまま（または空っぽ）なら、端末の中身は捨ててアカウントのデータに切り替える
function isPristine() {
  if (!db.folders.length) return true;
  const sample = new Set(sampleData().folders[0].words.map(w => w.meaning));
  return db.folders.length === 1 && db.folders[0].name === 'ビジネス用語' && db.folders[0].words.every(w => sample.has(w.meaning));
}
function cloudFirstMerge(docs) {
  const remote = docs.filter(d => d.j !== null);
  if (!remote.some(d => d.id.startsWith('f_'))) return;      // アカウントが空：この端末の分をそのまま送る
  const n = db.folders.reduce((s, f) => s + f.words.length, 0);
  const keep = !isPristine() && confirm(`このアカウントには、すでに単語が保存されています。\nこの端末の単語（${n}語）も、アカウントに追加しますか？\n\nOK：追加して、両方を合わせる\nキャンセル：この端末の分は使わず、アカウントの単語に切り替える`);
  if (!keep) db.folders = [];
  const rs = remote.find(d => d.id === 'settings');
  if (rs) db.settings = Object.assign(db.settings, JSON.parse(rs.j));
  localStorage.setItem(STORE_KEY, JSON.stringify(db));
}
// ほかの端末の変更を取り込む（この端末でまだ送っていない変更がある物は、この端末の方を残す）
function cloudApply(docs) {
  if (!docs.length) return;
  const cur = cloudFlat(db), base = cloud.base.items;
  let touched = false, cursor = cloud.base.cursor;
  docs.forEach(d => {
    const l = cur.get(d.id), b = base[d.id], r = d.j === null ? undefined : d.j;
    if (r === undefined) delete base[d.id]; else base[d.id] = r;
    if (l === b && l !== r) { touched = true; if (r === undefined) cur.delete(d.id); else cur.set(d.id, r); }
    if (d.u && (!cursor || tsCmp(d.u, cursor) > 0)) cursor = d.u;
  });
  cloud.base.cursor = cursor;
  saveBase();
  cloud.lastSync = Date.now();
  if (touched) {
    const before = JSON.stringify(db.settings);
    db = cloudUnflat(cur, db);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) {}
    cloudRefreshUI(before !== JSON.stringify(db.settings));
  }
}
// この端末の変更を送る（save() のたびに少し待ってから）
function cloudChanged() {
  if (!cloud.backend) return;
  clearTimeout(cloud.timer);
  cloud.timer = setTimeout(cloudPush, 600);
}
function cloudPush() {
  if (!cloud.merged || !cloud.backend) return;
  const cur = cloudFlat(db), base = cloud.base.items, ops = [];
  cur.forEach((j, id) => { if (base[id] !== j && cloud.inflight.get(id) !== j) ops.push({ id, j }); });
  Object.keys(base).forEach(id => { if (!cur.has(id) && cloud.inflight.get(id) !== null) ops.push({ id, j: null }); });
  if (!ops.length) return;
  ops.forEach(o => cloud.inflight.set(o.id, o.j));
  const backend = cloud.backend;
  setCloudState('syncing');
  backend.commit(ops).then(() => {
    if (cloud.backend !== backend) return;
    // サーバーが受け取ってから「揃えた中身」を進める（途中で閉じても、次に開いた時に送り直せる）
    ops.forEach(o => {
      if (cloud.inflight.get(o.id) === o.j) cloud.inflight.delete(o.id);
      if (o.j === null) delete base[o.id]; else base[o.id] = o.j;
    });
    saveBase();
    cloud.lastSync = Date.now();
    setCloudState(navigator.onLine === false ? 'offline' : 'ok');
  }).catch(e => {
    ops.forEach(o => { if (cloud.inflight.get(o.id) === o.j) cloud.inflight.delete(o.id); });
    cloudError(e);
  });
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && cloud.timer) { clearTimeout(cloud.timer); cloudPush(); } });

// 画面を描き直す（入力中・シートを開いている間は待つ）
function cloudRefreshUI(settingsChanged) {
  const a = document.activeElement;
  const busy = document.querySelector('#sheet-root .sheet') || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
  if (busy) { cloud.needRender = true; return; }
  cloud.needRender = false;
  const y = window.scrollY;
  if (settingsChanged) applyTheme();
  render();
  window.scrollTo(0, y);
}
setInterval(() => { if (cloud.needRender) cloudRefreshUI(true); }, 1500);

/* ---------- 状態の表示 ---------- */
function cloudStatusText() {
  const t = cloud.lastSync ? new Date(cloud.lastSync).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }) : '';
  return {
    syncing: '同期しています…',
    ok: '同期済み' + (t ? `（${t}）` : ''),
    offline: 'オフライン：つながったら自動で同期します',
    error: '同期できませんでした' + (cloud.error ? `：${cloud.error}` : ''),
  }[cloud.state] || '';
}
function setCloudState(st) {
  cloud.state = st;
  const el = document.getElementById('cl-status');
  if (el) { el.textContent = cloudStatusText(); el.dataset.st = st; }
}
function cloudError(e) {
  console.warn('cloud', e);
  const code = (e && e.code) || '';
  if (code === 'unavailable') return setCloudState('offline');
  cloud.error = code === 'permission-denied' ? '読み書きが許可されていません（Firestore のルールを確認してください）' : (e && e.message) || '';
  setCloudState('error');
}
window.addEventListener('online', () => { if (cloud.backend) cloudPush(); });

/* ---------- Firebase ---------- */
function loadScript(src) {
  return new Promise((ok, ng) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ng; document.head.appendChild(s); });
}
function fsBackend(uid) {
  const col = firebase.firestore().collection('users').doc(uid).collection('items');
  const conv = d => { const x = d.data() || {}; return { id: d.id, j: x.j ?? null, u: x.u ? { s: x.u.seconds, n: x.u.nanoseconds } : null, pending: d.metadata.hasPendingWrites }; };
  const chunks = (a, n) => { const out = []; for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n)); return out; };
  return {
    listen(cursor, cb) {
      const q = cursor ? col.where('u', '>', new firebase.firestore.Timestamp(cursor.s, cursor.n)) : col;
      return q.onSnapshot({ includeMetadataChanges: true },
        snap => cb({ fromCache: snap.metadata.fromCache, all: snap.docs.map(conv), changes: snap.docChanges().map(c => conv(c.doc)) }),
        err => cloudError(err));
    },
    commit(ops) {
      const ts = firebase.firestore.FieldValue.serverTimestamp();
      return Promise.all(chunks(ops, 400).map(part => {
        const b = firebase.firestore().batch();
        part.forEach(o => b.set(col.doc(o.id), { j: o.j, u: ts }));
        return b.commit();
      }));
    },
    async wipe() {
      const snap = await col.get();
      await Promise.all(chunks(snap.docs, 400).map(part => { const b = firebase.firestore().batch(); part.forEach(d => b.delete(d.ref)); return b.commit(); }));
    },
  };
}
// Firebase の読み込み（ログインしたことのある端末は起動時、ほかは設定ページを開いた時）
function cloudBoot() {
  if (cloud.booting) return cloud.booting;
  const cfg = window.TANGO_FIREBASE;
  if (!cfg || !cfg.apiKey) return Promise.resolve(false);
  if (cloud.state === 'off') setCloudState('loading');
  const base = `https://www.gstatic.com/firebasejs/${FB_VER}/`;
  cloud.booting = loadScript(base + 'firebase-app-compat.js')
    .then(() => Promise.all([loadScript(base + 'firebase-auth-compat.js'), loadScript(base + 'firebase-firestore-compat.js')]))
    .then(() => {
      firebase.initializeApp(cfg);
      firebase.firestore().settings({ ignoreUndefinedProperties: true, merge: true });
      cloud.ready = true;
      firebase.auth().getRedirectResult().catch(e => authError(e));
      firebase.auth().onAuthStateChanged(user => {
        if (user) {
          localStorage.setItem(CLOUD_FLAG, '1');
          if (!cloud.user || cloud.user.uid !== user.uid) cloudStartSync(user, fsBackend(user.uid));
          cloud.user = user;
        } else {
          cloudStopSync(); cloud.user = null; setCloudState('out');
        }
        if (route().name === 'settings') cloudRefreshUI(false);
      });
      return true;
    })
    .catch(e => { console.warn(e); cloud.booting = null; setCloudState('off'); return false; });
  return cloud.booting;
}
function cloudStart() {
  if (localStorage.getItem(CLOUD_FLAG)) cloudBoot();
}

/* ---------- ログイン ---------- */
const AUTH_MSG = {
  'auth/invalid-credential': 'メールアドレスかパスワードが違います',
  'auth/wrong-password': 'メールアドレスかパスワードが違います',
  'auth/user-not-found': 'メールアドレスかパスワードが違います',
  'auth/invalid-email': 'メールアドレスの形が正しくありません',
  'auth/missing-password': 'パスワードを入れてください',
  'auth/email-already-in-use': 'このメールアドレスはもう登録されています。「ログイン」を押してください',
  'auth/weak-password': 'パスワードは6文字以上にしてください',
  'auth/too-many-requests': '試した回数が多すぎます。しばらく待ってからもう一度どうぞ',
  'auth/network-request-failed': 'ネットにつながっていません',
  'auth/popup-closed-by-user': '',
  'auth/cancelled-popup-request': '',
  'auth/unauthorized-domain': 'このアドレスからのログインが許可されていません（Firebase の承認済みドメインを確認してください）',
  'auth/configuration-not-found': 'ログインの機能がまだ準備されていません（Firebase の Authentication で「始める」を押し、ログイン方法を有効にしてください）',
  'auth/operation-not-allowed':'このログイン方法が有効になっていません（Firebase の設定を確認してください）',
  'auth/requires-recent-login': '安全のため、もう一度ログインしてください',
};
function authError(e) {
  const code = (e && e.code) || '';
  const msg = code in AUTH_MSG ? AUTH_MSG[code] : 'うまくいきませんでした' + (code ? `（${code}）` : '');
  if (msg) alert(msg);
}
function needReady() {
  if (cloud.ready) return true;
  cloudBoot(); toast('準備中です。少し待ってからもう一度押してください');
  return false;
}
function signInGoogle() {
  if (!needReady()) return;
  const p = new firebase.auth.GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  firebase.auth().signInWithPopup(p).catch(e => {
    // ポップアップが開けない環境では、ページごと移動してログインする
    if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e.code)) return firebase.auth().signInWithRedirect(p);
    authError(e);
  });
}
function signInEmail(email, pass, isNew) {
  if (!needReady()) return;
  const a = firebase.auth();
  (isNew ? a.createUserWithEmailAndPassword(email, pass) : a.signInWithEmailAndPassword(email, pass))
    .then(() => toast(isNew ? '登録しました' : 'ログインしました'))
    .catch(authError);
}
function resetPassword(email) {
  if (!needReady()) return;
  if (!email) return alert('メールアドレスを入れてから押してください');
  firebase.auth().sendPasswordResetEmail(email)
    .then(() => alert(`${email} にパスワード再設定のメールを送りました（登録されているアドレスの場合）。届かないときは迷惑メールも確認してください。`))
    .catch(authError);
}
async function signOutCloud() {
  if (!confirm('ログアウトしますか？\nログアウト中の変更は、次にログインした時に同期されます。')) return;
  const wipe = confirm('この端末に残っている単語も消しますか？\n\nOK：消す（共用の端末など）\nキャンセル：残す（自分の端末）');
  const uid = cloud.user && cloud.user.uid;
  cloudStopSync();
  await firebase.auth().signOut();
  localStorage.removeItem(CLOUD_FLAG);
  if (wipe) {
    if (uid) localStorage.removeItem(BASE_PREFIX + uid);
    db.folders = []; save();
    render();
  }
  toast('ログアウトしました');
}
// アカウントの削除：クラウドの単語をすべて消してから、アカウントを消す
async function deleteAccount() {
  const user = firebase.auth().currentUser;
  if (!user) return;
  if (!confirm('アカウントを削除すると、クラウドに保存した単語がすべて消え、元に戻せません。\n（この端末の中の単語は残ります）\n\n削除しますか？')) return;
  // 最後のログインから時間がたっていたら、本人確認のためにもう一度ログインしてもらう
  const fresh = Date.now() - new Date(user.metadata.lastSignInTime).getTime() < 4 * 60 * 1000;
  if (!fresh) {
    try {
      if (user.providerData.some(p => p.providerId === 'google.com')) {
        await user.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());
      } else {
        const pass = prompt('確認のため、パスワードを入れてください');
        if (!pass) return;
        await user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(user.email, pass));
      }
    } catch (e) {
      if (e.code === 'auth/popup-blocked') return alert('確認の画面を開けませんでした。いったんログアウトしてログインし直してから、もう一度「アカウントを削除」を押してください。');
      return authError(e);
    }
  }
  try {
    setCloudState('syncing');
    const backend = fsBackend(user.uid);
    cloudStopSync();
    await backend.wipe();
    localStorage.removeItem(BASE_PREFIX + user.uid);
    await user.delete();
    localStorage.removeItem(CLOUD_FLAG);
    cloud.user = null; setCloudState('out');
    render();
    alert('アカウントを削除しました。この端末の単語はそのまま使えます。');
  } catch (e) { authError(e); }
}

/* ---------- 設定ページの「アカウント・同期」 ---------- */
function cloudSummary() {
  if (cloud.user) return esc(cloud.user.email || cloud.user.displayName || 'ログイン中');
  return cloud.state === 'loading' || (localStorage.getItem(CLOUD_FLAG) && !cloud.ready) ? '確認中…' : '未ログイン';
}
function cloudPanel() {
  const u = cloud.user;
  if (u) return `
    <div class="acct">
      ${u.photoURL ? `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">` : `<span class="acct-ph">${esc((u.displayName || u.email || '?')[0])}</span>`}
      <div><b>${esc(u.displayName || u.email || '')}</b>${u.displayName && u.email ? `<span>${esc(u.email)}</span>` : ''}</div>
    </div>
    <p class="cl-status" id="cl-status" data-st="${cloud.state}">${esc(cloudStatusText())}</p>
    <p class="note">同じアカウントでログインした iPhone・iPad・PC の間で、単語と項目、設定が自動で同期されます。電波がない時も使え、つながった時に同期します。</p>
    <div class="row-btns">
      <button class="btn" id="cl-out">ログアウト</button>
      <button class="btn danger" id="cl-del">アカウントを削除</button>
    </div>
    <p class="note"><a href="privacy.html">プライバシーポリシー</a></p>`;
  return `
    <p class="note" style="margin-top:0">ログインすると、iPhone・iPad・PC で同じ単語帳を使えます。ログインしなくても、この端末の中だけで使えます。</p>
    <button class="btn wide g-btn" id="cl-google"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z"/></svg>Google でログイン</button>
    <div class="or"><span>または メールアドレスで</span></div>
    <div class="cl-form">
      <input type="email" id="cl-email" placeholder="メールアドレス" autocomplete="email" inputmode="email" autocapitalize="off">
      <input type="password" id="cl-pass" placeholder="パスワード（6文字以上）" autocomplete="current-password">
      <div class="row-btns">
        <button class="btn primary" id="cl-login">ログイン</button>
        <button class="btn" id="cl-signup">新規登録</button>
      </div>
      <button class="linkbtn" id="cl-reset">パスワードを忘れたとき</button>
    </div>
    <p class="note">ログインすると、<a href="privacy.html">プライバシーポリシー</a>に同意したことになります。</p>`;
}
function bindCloudPanel(root) {
  cloudBoot();
  const $ = s => root.querySelector(s);
  const email = () => ($('#cl-email') || {}).value?.trim() || '';
  const pass = () => ($('#cl-pass') || {}).value || '';
  $('#cl-google') && ($('#cl-google').onclick = signInGoogle);
  $('#cl-login') && ($('#cl-login').onclick = () => signInEmail(email(), pass(), false));
  $('#cl-signup') && ($('#cl-signup').onclick = () => signInEmail(email(), pass(), true));
  $('#cl-reset') && ($('#cl-reset').onclick = () => resetPassword(email()));
  $('#cl-pass') && $('#cl-pass').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) signInEmail(email(), pass(), false); });
  $('#cl-out') && ($('#cl-out').onclick = signOutCloud);
  $('#cl-del') && ($('#cl-del').onclick = deleteAccount);
}
