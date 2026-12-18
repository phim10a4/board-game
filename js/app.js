'use strict';
/* =====================================================================
 *  PARTY GAMES — app chính (chuyền tay 1 máy, chạy offline)
 *  Luật & tham số: js/config.js   ·   Bộ từ mặc định: js/words.js
 * ===================================================================== */

/* ---------------------------------------------------------------------
 * 1. TIỆN ÍCH
 * ------------------------------------------------------------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = (o) => JSON.parse(JSON.stringify(o));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const unique = (arr) => Array.from(new Set(arr));
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
  .toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const fmtDate = (t) => {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
};

function parsePairs(text) {
  const pairs = []; let bad = 0;
  String(text).split('\n').map((l) => l.trim()).filter(Boolean).forEach((line) => {
    const parts = line.split('|').map((x) => x.trim()).filter(Boolean);
    if (parts.length === 2 && norm(parts[0]) !== norm(parts[1])) pairs.push([parts[0], parts[1]]);
    else bad++;
  });
  return { pairs, bad };
}
const parseWords = (text) => unique(String(text).split('\n').map((l) => l.trim()).filter(Boolean));

/* ---------------------------------------------------------------------
 * 2. DỮ LIỆU — đọc/ghi qua bộ nhớ tập trung Store (js/storage.js)
 * ------------------------------------------------------------------- */
function defaultUcTopics() {
  return DEFAULT_UNDERCOVER_TOPICS.map((t) => ({ id: t.id, name: t.name, pairs: parsePairs(t.pairs).pairs }));
}
function defaultHuTopics() {
  const extra = DEFAULT_HEADSUP_EXTRA_TOPICS.map((t) => ({ id: t.id, name: t.name, words: parseWords(t.words) }));
  const fromUc = DEFAULT_UNDERCOVER_TOPICS.map((t) => ({ id: 'hu-' + t.id, name: t.name, words: unique(parsePairs(t.pairs).pairs.flat()) }));
  return [...extra, ...fromUc];
}
// Khi kho từ mặc định được cập nhật (WORDS_VERSION tăng): thêm chủ đề mới,
// làm mới chủ đề mặc định chưa bị sửa; chủ đề người dùng đã sửa/tự tạo giữ nguyên.
function mergeTopics(stored, defaults) {
  if (!stored) return defaults;
  const byId = Object.fromEntries(stored.map((t) => [t.id, t]));
  const known = new Set(defaults.map((d) => d.id));
  const result = defaults.map((d) => (byId[d.id] && byId[d.id].edited ? byId[d.id] : d));
  stored.forEach((t) => { if (!known.has(t.id)) result.push(t); }); // chủ đề tự tạo
  return result;
}
// Chủ đề mặc định bị xóa vẫn giữ một dấu "deleted" để lần cập nhật sau không hiện lại
const liveTopics = (list) => list.filter((t) => !t.deleted);

const newSession = () => ({ id: uid(), startedAt: Date.now() });

// D = toàn bộ dữ liệu của app
const D = {};
function loadData() {
  Store.load();
  D.players = Store.get('players', []);
  D.settings = { ...CONFIG.defaults, ...Store.get('settings', {}) };
  D.ucTopics = Store.get('ucTopics', null);
  D.huTopics = Store.get('huTopics', null);
  if (Store.get('wordsVersion', 0) !== WORDS_VERSION || !D.ucTopics || !D.huTopics) {
    D.ucTopics = mergeTopics(D.ucTopics, defaultUcTopics());
    D.huTopics = mergeTopics(D.huTopics, defaultHuTopics());
    save('ucTopics'); save('huTopics'); Store.set('wordsVersion', WORDS_VERSION);
  }
  D.history = Store.get('history', []);
  D.session = Store.get('session', null) || newSession();
  // Chống lặp: những cặp/từ đã chơi. Chơi hết cả kho mới quay vòng lại.
  D.usedPairs = Store.get('usedPairs', []);
  D.usedWords = Store.get('usedWords', []);
  D.usedLocations = Store.get('usedLocations', []);
  D.huTeams = Store.get('huTeams', null);
  save('session');
}
const save = (key) => Store.set(key, D[key]);
const activePlayers = () => D.players.filter((p) => p.active);
const playerName = (id, fallback) => (D.players.find((p) => p.id === id) || {}).name || fallback || '?';

function addHistory(entry) {
  D.history.unshift({ id: uid(), sessionId: D.session.id, time: Date.now(), ...entry });
  D.history = D.history.slice(0, CONFIG.history.maxEntries);
  save('history');
}

// Ván đang chơi dở (để mở lại app vẫn chơi tiếp được)
const Current = {
  save(game, screen, arg) { Store.set('current', { game, screen, arg, state: Current.state(game) }); },
  state(game) { return { uc: () => UC, hu: () => HU, on: () => ON, spy: () => SP, ww: () => WW }[game](); },
  get() { return Store.get('current', null); },
  clear() { Store.del('current'); },
};

/* ---------------------------------------------------------------------
 * 3. ÂM THANH · RUNG · GIỮ MÀN HÌNH SÁNG
 * ------------------------------------------------------------------- */
const Sound = {
  ctx: null,
  unlock() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* không hỗ trợ */ } }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  beep(freq = 880, ms = 120, type = 'sine', vol = 0.25, delay = 0) {
    if (!D.settings.soundOn) return;
    this.unlock();
    const c = this.ctx; if (!c) return;
    const o = c.createOscillator(); const g = c.createGain();
    const t = c.currentTime + delay;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + ms / 1000 + 0.05);
  },
  tick() { this.beep(1000, 70, 'square', 0.12); },
  good() { this.beep(880, 90); this.beep(1320, 160, 'sine', 0.25, 0.09); },
  pass() { this.beep(300, 200, 'triangle', 0.3); },
  go() { this.beep(660, 120); this.beep(990, 220, 'sine', 0.25, 0.12); },
  end() { this.beep(520, 300, 'sawtooth', 0.18); this.beep(390, 600, 'sawtooth', 0.18, 0.3); },
};
function vibrate(pattern) { if (D.settings.vibrateOn && navigator.vibrate) { try { navigator.vibrate(pattern); } catch (e) { /* bỏ qua */ } } }

const Wake = {
  lock: null, want: false,
  async on() {
    this.want = true;
    if (!D.settings.keepScreenOn || !('wakeLock' in navigator) || this.lock) return;
    try { this.lock = await navigator.wakeLock.request('screen'); this.lock.addEventListener('release', () => { this.lock = null; }); }
    catch (e) { /* bỏ qua */ }
  },
  off() { this.want = false; if (this.lock) { this.lock.release().catch(() => {}); this.lock = null; } },
};
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Wake.want) Wake.on(); });
document.addEventListener('pointerdown', () => Sound.unlock(), { once: true });

// Giọng đọc quản trò: dùng giọng có sẵn trên máy (speechSynthesis), không cần mạng
const Voice = {
  supported() { return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window; },
  voice() {
    if (!this.supported()) return null;
    const vs = speechSynthesis.getVoices();
    const vi = vs.filter((v) => /^vi/i.test(v.lang));
    return vi.find((v) => v.localService) || vi[0] || null;
  },
  hasVietnamese() { return !!this.voice(); },
  // Đọc to một câu. Trả về Promise khi đọc xong (hoặc khi tắt giọng / lỗi)
  speak(text, force = false) {
    return new Promise((resolve) => {
      if (!this.supported() || (!force && !D.settings.voiceOn) || !text) { resolve(); return; }
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        const v = this.voice();
        u.lang = CONFIG.voice.lang; if (v) u.voice = v;
        u.rate = D.settings.voiceRate || 1; u.pitch = CONFIG.voice.pitch;
        let done = false;
        const fin = () => { if (!done) { done = true; clearTimeout(t); resolve(); } };
        // Phòng khi máy không báo đọc xong: ước lượng theo độ dài câu
        const t = setTimeout(fin, 2500 + text.length * 120 / (D.settings.voiceRate || 1));
        u.onend = fin; u.onerror = fin;
        speechSynthesis.speak(u);
      } catch (e) { resolve(); }
    });
  },
  stop() { if (this.supported()) { try { speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ } } },
};
// Nút chọn tốc độ đọc (dùng ở Cài đặt và màn thiết lập Ma Sói). Chọn xong đọc thử luôn, không tải lại màn.
const VOICE_SAMPLE = 'Màn đêm buông xuống. Cả làng hãy nhắm mắt lại.';
function voiceRateSeg() {
  const V = CONFIG.voice;
  return `<div class="seg">${V.rateOptions.map((o) => `<button data-rate="${o}" class="${D.settings.voiceRate === o ? 'on' : ''}">${V.rateLabels[o] || o + '×'}</button>`).join('')}</div>`;
}
function bindVoiceRate() {
  $$('[data-rate]').forEach((b) => b.onclick = () => {
    D.settings.voiceRate = +b.dataset.rate; save('settings');
    $$('[data-rate]').forEach((x) => x.classList.toggle('on', x === b));
    Voice.speak(VOICE_SAMPLE, true);
  });
}
if (Voice.supported()) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); }

/* ---------------------------------------------------------------------
 * 4. ĐỒNG HỒ ĐẾM NGƯỢC
 * ------------------------------------------------------------------- */
class Countdown {
  constructor(seconds, { onTick, onEnd, warn = true } = {}) {
    this.total = seconds; this.remainingMs = seconds * 1000;
    this.onTick = onTick; this.onEnd = onEnd; this.warn = warn;
    this.running = false; this.lastSec = null; this.iv = null;
  }
  get seconds() { return Math.ceil((this.running ? Math.max(0, this.endAt - performance.now()) : this.remainingMs) / 1000); }
  start() {
    if (this.running || this.remainingMs <= 0) return;
    this.running = true; this.endAt = performance.now() + this.remainingMs;
    this.iv = setInterval(() => this._t(), 100); this._t();
  }
  pause() {
    if (!this.running) return;
    this.remainingMs = Math.max(0, this.endAt - performance.now());
    this.running = false; clearInterval(this.iv);
  }
  stop() { this.running = false; clearInterval(this.iv); }
  reset(seconds) {
    this.stop(); if (seconds != null) this.total = seconds;
    this.remainingMs = this.total * 1000; this.lastSec = null; this.onTick && this.onTick(this.total);
  }
  add(sec) {
    if (this.running) this.endAt += sec * 1000; else this.remainingMs += sec * 1000;
    this.lastSec = null; this.onTick && this.onTick(this.seconds);
  }
  _t() {
    const ms = Math.max(0, this.endAt - performance.now());
    const s = Math.ceil(ms / 1000);
    if (s !== this.lastSec) {
      this.lastSec = s; this.onTick && this.onTick(s);
      if (this.warn && s > 0 && s <= CONFIG.timer.warnLastSeconds) { Sound.tick(); vibrate(CONFIG.timer.warnVibrateMs); }
    }
    if (ms <= 0) {
      this.stop(); this.remainingMs = 0;
      Sound.end(); vibrate(CONFIG.timer.endVibratePattern);
      this.onEnd && this.onEnd();
    }
  }
}
function timerClass(s) { return s <= 0 ? 'timer end' : s <= CONFIG.timer.warnLastSeconds ? 'timer warn' : 'timer'; }

/* ---------------------------------------------------------------------
 * 5. GIAO DIỆN CHUNG: render, hộp thoại, thông báo, bấm-giữ-để-xem
 * ------------------------------------------------------------------- */
const app = () => $('#app');
function render(html) { const el = app(); el.innerHTML = html; el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); const b = $('#btnBack'); if (b) b.onclick = () => nav.back && nav.back(); }
function topbar(title, right = '') {
  return `<div class="topbar"><button class="iconbtn" id="btnBack" aria-label="Quay lại">‹</button><h1>${title}</h1>${right}</div>`;
}

let activeModal = null;
function modal({ msg = '', html = '', input = null, buttons, dismiss = true }) {
  return new Promise((resolve) => {
    closeModal(null);
    const back = document.createElement('div');
    back.className = 'modal-back';
    back.innerHTML = `<div class="modal">
      ${msg ? `<div class="msg">${msg}</div>` : ''}${html}
      ${input ? `<input type="text" id="mInput" value="${esc(input.value || '')}" placeholder="${esc(input.placeholder || '')}" autocomplete="off" maxlength="60">` : ''}
      <div class="actions">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${b.label}</button>`).join('')}</div>
    </div>`;
    document.body.appendChild(back);
    const m = {};
    m.done = (v) => { if (activeModal !== m) return; activeModal = null; back.remove(); resolve(v); };
    activeModal = m;
    const inp = $('#mInput', back);
    back.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (b) { const btn = buttons[+b.dataset.i]; m.done(btn.value === '@input' ? inp.value : btn.value); }
      else if (e.target === back && dismiss) m.done(null);
    });
    if (inp) {
      setTimeout(() => inp.focus(), 60);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') m.done(inp.value); });
    }
  });
}
function closeModal(v) { if (activeModal) activeModal.done(v); }
const ask = (msg, ok = 'Đồng ý', cls = 'primary') =>
  modal({ msg, buttons: [{ label: 'Hủy', cls: 'ghost', value: false }, { label: ok, cls, value: true }] }).then((v) => !!v);
const tell = (msg, ok = 'OK') => modal({ msg, buttons: [{ label: ok, cls: 'primary', value: true }] });
const promptText = (msg, value = '', placeholder = '') =>
  modal({ msg, input: { value, placeholder }, buttons: [{ label: 'Hủy', cls: 'ghost', value: null }, { label: 'Lưu', cls: 'primary', value: '@input' }] })
    .then((v) => (v == null ? null : String(v).trim()));

let toastTimer = null;
function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), 2200);
}

// Bấm giữ mới hiện, thả ra là ẩn
function bindHold(el, onFirstShow) {
  let seen = false;
  const show = (e) => {
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ }
    el.classList.add('shown');
    vibrate(25); // phản hồi ngay khi bấm giữ
    if (!seen) { seen = true; onFirstShow && onFirstShow(); }
  };
  const hide = () => el.classList.remove('shown');
  el.addEventListener('pointerdown', show);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => el.addEventListener(t, hide));
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  const vis = () => hide();
  document.addEventListener('visibilitychange', vis);
  onLeave(() => document.removeEventListener('visibilitychange', vis));
}

function playerChips() {
  if (!D.players.length) return `<p class="muted">Chưa có ai. Bấm “+ Thêm” để thêm người chơi.</p>`;
  return `<div class="chips">${D.players.map((p) => `<div class="chip ${p.active ? 'on' : ''}" data-pid="${p.id}">${esc(p.name)}</div>`).join('')}</div>`;
}
function bindPlayerChips(rerender) {
  $$('[data-pid]').forEach((c) => c.onclick = () => {
    const p = D.players.find((x) => x.id === c.dataset.pid);
    p.active = !p.active; save('players'); rerender();
  });
  const add = $('#btnAddPlayer');
  if (add) add.onclick = async () => { if (await addPlayerDialog()) rerender(); };
}
async function addPlayerDialog() {
  const name = await promptText('Tên người chơi mới', '', 'VD: Minh');
  if (!name) return false;
  if (D.players.some((p) => norm(p.name) === norm(name))) { toast('Tên này đã có'); return false; }
  D.players.push({ id: uid(), name, active: true });
  save('players');
  return true;
}
/* ---------------------------------------------------------------------
 * 6. ĐIỀU HƯỚNG (kể cả nút Back của Android)
 * ------------------------------------------------------------------- */
const SCREENS = {};
const nav = { name: 'home', back: null, cleanup: [], trapped: false };
function onLeave(fn) { nav.cleanup.push(fn); }
function go(name, arg) {
  nav.cleanup.forEach((f) => { try { f(); } catch (e) { /* bỏ qua */ } });
  nav.cleanup = [];
  closeModal(null);
  nav.name = name; nav.back = () => go('home');
  if (name !== 'home') trap();
  SCREENS[name](arg);
  window.scrollTo(0, 0);
}
function trap() { if (!nav.trapped) { history.pushState({ pg: 1 }, ''); nav.trapped = true; } }
window.addEventListener('popstate', () => {
  nav.trapped = false;
  if (activeModal) { closeModal(null); trap(); return; }
  if (nav.name === 'home') return;
  if (nav.back) nav.back();
  if (nav.name !== 'home') trap();
});
async function confirmQuitGame() {
  if (await ask('Thoát ván đang chơi?\nVán này sẽ không được lưu.', 'Thoát', 'bad')) {
    Current.clear(); Wake.off(); exitFullscreen(); go('home');
  }
}

/* ---------------------------------------------------------------------
 * 7. TRANG CHỦ
 * ------------------------------------------------------------------- */
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (nav.name === 'home') go('home'); });

SCREENS.home = () => {
  nav.back = null;
  const cur = Current.get();
  const curName = cur ? GAME_NAMES[cur.game] : '';
  render(`
    <div class="hero"><div class="logo">🎉</div><h1>${esc(CONFIG.appName)}</h1><div class="muted">Chuyền tay một máy · chơi offline</div></div>
    ${cur ? `<button class="btn good block" id="btnResume">▶ Chơi tiếp ván ${curName} đang dở</button>` : ''}
    ${!D.players.length ? `<div class="card stack center"><div style="font-size:32px">👋</div><b>Chào mừng!</b><div class="muted small">Thêm tên các bạn chơi một lần, lần sau app nhớ sẵn.</div><button class="btn primary" id="btnOnboard">+ Thêm người chơi</button></div>` : ''}
    <div class="gamecard" id="gUC"><div class="emoji">🕵️</div><div><h3>Undercover</h3><p>${CONFIG.undercover.minPlayers}–${CONFIG.undercover.maxPlayers} người · ai là kẻ có từ khác?</p></div></div>
    <div class="gamecard alt" id="gHU"><div class="emoji">🤳</div><div><h3>Heads Up</h3><p>${CONFIG.headsUp.minPlayers}+ người · áp máy lên trán, đoán từ</p></div></div>
    <div class="gamecard g-night" id="gON"><div class="emoji">🐺</div><div><h3>Ma Sói Một Đêm</h3><p>${CONFIG.oneNight.minPlayers}–${CONFIG.oneNight.maxPlayers} người · 1 đêm, app đọc lời quản trò</p></div></div>
    <div class="gamecard g-ww" id="gWW"><div class="emoji">🌕</div><div><h3>Ma Sói</h3><p>${CONFIG.werewolf.minPlayers}–${CONFIG.werewolf.maxPlayers} người · nhiều đêm, Bảo vệ, Phù thủy, Thợ săn…</p></div></div>
    <div class="gamecard g-spy" id="gSPY"><div class="emoji">🕶️</div><div><h3>Ai là Điệp viên?</h3><p>${CONFIG.spy.minPlayers}–${CONFIG.spy.maxPlayers} người · hỏi đáp tìm kẻ không biết địa điểm</p></div></div>
    <div class="menu-grid">
      <button class="btn" id="mPlayers"><span>👥</span>Người chơi (${activePlayers().length}/${D.players.length})</button>
      <button class="btn" id="mWords"><span>📚</span>Bộ từ</button>
      <button class="btn" id="mHistory"><span>🏆</span>Lịch sử & điểm</button>
      <button class="btn ${Upd.available ? 'has-dot' : ''}" id="mSettings"><span>⚙️</span>Cài đặt</button>
    </div>
    ${installEvt ? `<button class="btn ghost block" id="btnInstall">📲 Cài vào màn hình chính</button>` : ''}
  `);
  $('#gUC').onclick = () => go('ucSetup');
  $('#gHU').onclick = () => go('huSetup');
  $('#gON').onclick = () => go('onSetup');
  $('#gSPY').onclick = () => go('spySetup');
  $('#gWW').onclick = () => go('wwSetup');
  $('#mPlayers').onclick = () => go('players');
  $('#mWords').onclick = () => go('words');
  $('#mHistory').onclick = () => go('history');
  $('#mSettings').onclick = () => go('settings');
  if (cur) $('#btnResume').onclick = () => resumeGame(cur);
  const ob = $('#btnOnboard'); if (ob) ob.onclick = () => go('players');
  if (installEvt) $('#btnInstall').onclick = async () => { installEvt.prompt(); await installEvt.userChoice.catch(() => {}); installEvt = null; go('home'); };
};

const GAME_NAMES = { uc: 'Undercover', hu: 'Heads Up', on: 'Ma Sói Một Đêm', spy: 'Ai là Điệp viên?', ww: 'Ma Sói' };
const HISTORY_ICONS = { undercover: '🕵️', headsup: '🤳', onenight: '🐺', spy: '🕶️', werewolf: '🌕' };
function resumeGame(cur) {
  Wake.on();
  if (cur.game === 'uc') { UC = cur.state; go(cur.screen, cur.arg); }
  else if (cur.game === 'hu') { HU = cur.state; go(cur.screen === 'huPlay' ? 'huIntro' : cur.screen, cur.arg); }
  // Ma Sói: đang chia bài hoặc đang đêm thì chia lại từ đầu (bài đêm đã có thể bị đổi)
  else if (cur.game === 'on') { ON = cur.state; go(cur.screen, cur.arg); }
  else if (cur.game === 'spy') { SP = cur.state; go(cur.screen, cur.arg); }
  // Ma Sói đầy đủ: đang giữa đêm thì làm lại đêm đó từ đầu (hành động trong đêm chưa được tính)
  else if (cur.game === 'ww') {
    WW = cur.state;
    if (cur.screen === 'wwNight') { if (WW.nightSnap) WW = { ...JSON.parse(WW.nightSnap), nightSnap: null }; go('wwNightReady'); }
    else go(cur.screen, cur.arg);
  }
}

/* ---------------------------------------------------------------------
 * 8. NGƯỜI CHƠI
 * ------------------------------------------------------------------- */
SCREENS.players = () => {
  const draw = () => {
    render(`
      ${topbar('Người chơi')}
      <div class="row"><input type="text" id="newName" placeholder="Tên người chơi..." maxlength="60" autocomplete="off"><button class="btn primary" id="btnAdd">Thêm</button></div>
      <p class="muted small">Bật = có mặt hôm nay. Thứ tự danh sách = thứ tự chuyền máy (ngồi theo vòng).</p>
      <div class="list">
        ${D.players.map((p, i) => `
          <div class="item ${p.active ? '' : 'off'}">
            <label class="switch"><input type="checkbox" data-act="${i}" ${p.active ? 'checked' : ''}><span></span></label>
            <div class="name" data-ren="${i}">${esc(p.name)}</div>
            <button class="iconbtn" data-up="${i}" ${i === 0 ? 'disabled' : ''}>↑</button>
            <button class="iconbtn" data-down="${i}" ${i === D.players.length - 1 ? 'disabled' : ''}>↓</button>
            <button class="iconbtn" data-del="${i}">🗑</button>
          </div>`).join('') || '<p class="muted center">Chưa có người chơi nào.</p>'}
      </div>
      ${D.players.length ? `<div class="row"><button class="btn ghost grow" id="btnAll">Bật hết</button><button class="btn ghost grow" id="btnShuffle">🔀 Xáo thứ tự</button></div>` : ''}
      <p class="muted small">Chạm vào tên để đổi tên.</p>
    `);
    const addFromInput = () => {
      const inp = $('#newName'); const name = inp.value.trim();
      if (!name) return;
      if (D.players.some((p) => norm(p.name) === norm(name))) { toast('Tên này đã có'); return; }
      D.players.push({ id: uid(), name, active: true }); save('players'); draw();
      setTimeout(() => $('#newName').focus(), 30);
    };
    $('#btnAdd').onclick = addFromInput;
    $('#newName').onkeydown = (e) => { if (e.key === 'Enter') addFromInput(); };
    $$('[data-act]').forEach((el) => el.onchange = () => { D.players[+el.dataset.act].active = el.checked; save('players'); draw(); });
    $$('[data-ren]').forEach((el) => el.onclick = async () => {
      const p = D.players[+el.dataset.ren];
      const name = await promptText('Đổi tên', p.name);
      if (name) { p.name = name; save('players'); draw(); }
    });
    const swap = (i, j) => { [D.players[i], D.players[j]] = [D.players[j], D.players[i]]; save('players'); draw(); };
    $$('[data-up]').forEach((el) => el.onclick = () => { const i = +el.dataset.up; if (i > 0) swap(i, i - 1); });
    $$('[data-down]').forEach((el) => el.onclick = () => { const i = +el.dataset.down; if (i < D.players.length - 1) swap(i, i + 1); });
    $$('[data-del]').forEach((el) => el.onclick = async () => {
      const p = D.players[+el.dataset.del];
      if (await ask(`Xóa <b>${esc(p.name)}</b> khỏi danh sách?`, 'Xóa', 'bad')) { D.players.splice(+el.dataset.del, 1); save('players'); draw(); }
    });
    if (D.players.length) {
      $('#btnAll').onclick = () => { D.players.forEach((p) => p.active = true); save('players'); draw(); };
      $('#btnShuffle').onclick = () => { D.players = shuffle(D.players); save('players'); draw(); };
    }
  };
  draw();
};

/* ---------------------------------------------------------------------
 * 9. BỘ TỪ (sửa ngay trong app)
 * ------------------------------------------------------------------- */
let wordsTab = 'uc';
// Pool & tiến độ chống lặp
function ucPool() {
  const pool = [];
  liveTopics(D.ucTopics).forEach((t) => t.pairs.forEach((p) => pool.push({ topic: t.name, a: p[0], b: p[1], key: [norm(p[0]), norm(p[1])].sort().join('|') })));
  return pool;
}
const huAllWords = () => unique(liveTopics(D.huTopics).flatMap((t) => t.words));
function bankProgress(isUC) {
  if (isUC) { const keys = new Set(D.usedPairs); const pool = ucPool(); return { used: pool.filter((x) => keys.has(x.key)).length, total: pool.length }; }
  const used = new Set(D.usedWords); const all = huAllWords(); return { used: all.filter((w) => used.has(norm(w))).length, total: all.length };
}

SCREENS.words = () => {
  const isUC = wordsTab === 'uc';
  const topics = liveTopics(isUC ? D.ucTopics : D.huTopics);
  const countKey = isUC ? 'pairs' : 'words';
  const prog = bankProgress(isUC);
  const unit = isUC ? 'cặp từ' : 'từ';
  render(`
    ${topbar('Bộ từ')}
    <div class="seg"><button data-tab="uc" class="${isUC ? 'on' : ''}">Undercover</button><button data-tab="hu" class="${!isUC ? 'on' : ''}">Heads Up</button></div>
    <div class="card stack">
      <div class="row"><div class="grow"><b>${topics.length} chủ đề · ${prog.total} ${unit}</b>
        <div class="small muted">Đã chơi ${prog.used}/${prog.total} · còn ${prog.total - prog.used} ${unit} chưa gặp</div></div></div>
      <div class="tilt-meter"><i style="left:0;width:${prog.total ? (prog.used / prog.total) * 100 : 0}%"></i></div>
      <div class="small muted">Game luôn dùng tất cả chủ đề và ưu tiên ${unit} chưa gặp. Chơi hết cả kho mới bắt đầu lặp lại.</div>
      <button class="btn sm ghost" id="btnResetUsed">↺ Coi như chưa chơi từ nào</button>
    </div>
    <div class="list">
      ${topics.map((t) => `
        <div class="item" data-edit="${t.id}">
          <div class="name">${esc(t.name)}</div>
          <span class="muted small">${t[countKey].length}${t.edited ? ' · đã sửa' : ''}</span>
          <button class="iconbtn">✏️</button>
        </div>`).join('')}
    </div>
    <button class="btn primary block" id="btnNewTopic">+ Thêm chủ đề</button>
    <button class="btn ghost block" id="btnResetTopics">Khôi phục kho từ mặc định (${isUC ? 'Undercover' : 'Heads Up'})</button>
  `);
  const key = isUC ? 'ucTopics' : 'huTopics';
  $$('[data-tab]').forEach((b) => b.onclick = () => { wordsTab = b.dataset.tab; go('words'); });
  $$('[data-edit]').forEach((el) => el.onclick = () => go('topicEdit', { tab: wordsTab, id: el.dataset.edit }));
  $('#btnResetUsed').onclick = async () => {
    if (!await ask(`Đặt lại tiến độ ${isUC ? 'Undercover' : 'Heads Up'}?\nCác ${unit} đã chơi sẽ có thể xuất hiện lại ngay.`, 'Đặt lại')) return;
    if (isUC) { D.usedPairs = []; save('usedPairs'); } else { D.usedWords = []; save('usedWords'); }
    go('words');
  };
  $('#btnNewTopic').onclick = async () => {
    const name = await promptText('Tên chủ đề mới', '', 'VD: Bạn bè trong nhóm');
    if (!name) return;
    const t = isUC ? { id: uid(), name, pairs: [], edited: true } : { id: uid(), name, words: [], edited: true };
    D[key].push(t); save(key); go('topicEdit', { tab: wordsTab, id: t.id });
  };
  $('#btnResetTopics').onclick = async () => {
    if (!await ask('Khôi phục kho từ mặc định?\nMọi chủ đề và từ bạn đã sửa/thêm ở mục này sẽ mất.', 'Khôi phục', 'bad')) return;
    if (isUC) D.ucTopics = defaultUcTopics(); else D.huTopics = defaultHuTopics();
    save(key); toast('Đã khôi phục'); go('words');
  };
};

SCREENS.topicEdit = ({ tab, id }) => {
  const isUC = tab === 'uc';
  const topics = isUC ? D.ucTopics : D.huTopics;
  const key = isUC ? 'ucTopics' : 'huTopics';
  const idx = topics.findIndex((x) => x.id === id);
  const t = topics[idx];
  if (!t) { go('words'); return; }
  const original = isUC ? t.pairs.map((p) => `${p[0]} | ${p[1]}`).join('\n') : t.words.join('\n');
  render(`
    ${topbar('Sửa chủ đề')}
    <input type="text" id="tName" value="${esc(t.name)}" maxlength="60">
    <p class="muted small">${isUC ? 'Mỗi dòng một cặp từ gần giống nhau, ngăn cách bằng dấu <b>|</b><br>VD: <code>Trà sữa | Trà đào</code>' : 'Mỗi dòng một từ.'}</p>
    <textarea id="tText" spellcheck="false">${esc(original)}</textarea>
    <div class="row"><button class="btn bad" id="btnDel">Xóa chủ đề</button><button class="btn primary grow" id="btnSave">Lưu</button></div>
  `);
  const dirty = () => $('#tText').value.trim() !== original.trim() || $('#tName').value.trim() !== t.name;
  nav.back = async () => { if (!dirty() || await ask('Bỏ các thay đổi chưa lưu?', 'Bỏ', 'bad')) go('words'); };
  $('#btnSave').onclick = () => {
    const name = $('#tName').value.trim() || t.name;
    t.name = name; t.edited = true;
    if (isUC) {
      const { pairs, bad } = parsePairs($('#tText').value);
      t.pairs = pairs;
      if (bad) toast(`Đã lưu ${pairs.length} cặp · bỏ qua ${bad} dòng sai định dạng`); else toast(`Đã lưu ${pairs.length} cặp từ`);
    } else {
      t.words = parseWords($('#tText').value);
      toast(`Đã lưu ${t.words.length} từ`);
    }
    save(key); go('words');
  };
  $('#btnDel').onclick = async () => {
    if (!await ask(`Xóa chủ đề <b>${esc(t.name)}</b>?`, 'Xóa', 'bad')) return;
    // Chủ đề mặc định: giữ dấu "đã xóa" để bản cập nhật kho từ sau không thêm lại
    const defaultIds = (isUC ? defaultUcTopics() : defaultHuTopics()).map((x) => x.id);
    if (defaultIds.includes(t.id)) topics[idx] = { id: t.id, name: t.name, deleted: true, edited: true, [isUC ? 'pairs' : 'words']: [] };
    else topics.splice(idx, 1);
    save(key); go('words');
  };
};

/* ---------------------------------------------------------------------
 * 10. LỊCH SỬ & BẢNG ĐIỂM CẢ BUỔI
 * ------------------------------------------------------------------- */
function sessionBoard() {
  const rows = {};
  D.history.filter((h) => h.sessionId === D.session.id).forEach((h) => {
    (h.players || []).forEach((p) => {
      const r = rows[p.id] || (rows[p.id] = { id: p.id, name: playerName(p.id, p.name), pts: 0, games: 0, wins: 0 });
      r.games++; r.pts += (h.points && h.points[p.id]) || 0;
      if ((h.winners || []).includes(p.id)) r.wins++;
    });
  });
  return Object.values(rows).sort((a, b) => b.pts - a.pts || b.wins - a.wins);
}
function boardTable(rows) {
  if (!rows.length) return '<p class="muted">Chưa có ván nào trong buổi này.</p>';
  const top = rows[0].pts;
  return `<table class="score"><tr><th>#</th><th>Người chơi</th><th class="num">Ván</th><th class="num">Thắng</th><th class="num">Điểm</th></tr>
    ${rows.map((r, i) => `<tr class="${r.pts === top && top > 0 ? 'top' : ''}"><td>${i + 1}</td><td>${esc(r.name)}</td><td class="num">${r.games}</td><td class="num">${r.wins}</td><td class="num">${r.pts}</td></tr>`).join('')}
  </table>`;
}

SCREENS.history = () => {
  const board = sessionBoard();
  let lastSession = null;
  const items = D.history.map((h) => {
    let sep = '';
    if (h.sessionId !== lastSession) {
      sep = `<div class="sep">${h.sessionId === D.session.id ? 'Buổi này' : 'Buổi trước · ' + fmtDate(h.time)}</div>`;
      lastSession = h.sessionId;
    }
    const pts = (h.players || []).filter((p) => h.points && h.points[p.id]).map((p) => `${esc(playerName(p.id, p.name))} +${h.points[p.id]}`).join(', ');
    return `${sep}<div class="item" style="align-items:flex-start"><div style="font-size:26px">${HISTORY_ICONS[h.game] || '🎲'}</div>
      <div class="grow"><div><b>${esc(h.title)}</b></div><div class="small muted">${fmtDate(h.time)}</div>
      <div class="small">${esc(h.detail || '')}</div>${pts ? `<div class="small muted">${pts}</div>` : ''}</div></div>`;
  }).join('');
  render(`
    ${topbar('Lịch sử & điểm')}
    <div class="card"><h2>Bảng điểm buổi này</h2>
      <p class="small muted" style="margin-top:-4px">Bắt đầu lúc ${fmtDate(D.session.startedAt)}</p>
      ${boardTable(board)}
    </div>
    <button class="btn primary block" id="btnNewSession">Bắt đầu buổi mới (bảng điểm về 0)</button>
    <div class="list">${items || '<p class="muted center">Chưa có ván nào.</p>'}</div>
    ${D.history.length ? '<button class="btn ghost block" id="btnClearHist">Xóa toàn bộ lịch sử</button>' : ''}
  `);
  $('#btnNewSession').onclick = async () => {
    if (!await ask('Bắt đầu buổi chơi mới?\nLịch sử vẫn giữ, chỉ bảng điểm buổi này được tính lại từ 0.', 'Bắt đầu')) return;
    D.session = newSession(); save('session'); go('history');
  };
  if (D.history.length) $('#btnClearHist').onclick = async () => {
    if (!await ask('Xóa toàn bộ lịch sử ván chơi?', 'Xóa hết', 'bad')) return;
    D.history = []; save('history'); go('history');
  };
};

/* ---------------------------------------------------------------------
 * 11. CÀI ĐẶT
 * ------------------------------------------------------------------- */
SCREENS.settings = () => {
  const S = D.settings;
  const sw = (k, label, sub = '') => `<div class="item"><div class="grow"><div><b>${label}</b></div>${sub ? `<div class="small muted">${sub}</div>` : ''}</div>
    <label class="switch"><input type="checkbox" data-set="${k}" ${S[k] ? 'checked' : ''}><span></span></label></div>`;
  const seg = (k, opts, fmt) => `<div class="seg">${opts.map((o) => `<button data-seg="${k}" data-v="${o}" class="${S[k] === o ? 'on' : ''}">${fmt(o)}</button>`).join('')}</div>`;
  render(`
    ${topbar('Cài đặt')}
    <div class="card stack"><h2>Chung</h2>
      ${sw('soundOn', 'Âm thanh')}
      ${sw('vibrateOn', 'Rung')}
      ${sw('keepScreenOn', 'Giữ màn hình sáng khi chơi')}
    </div>
    <div class="card stack"><h2>Undercover</h2>
      ${sw('mrWhiteOn', 'Gợi ý chia vai có Mr. White', 'Từ 5 người trở lên · vẫn chỉnh tay được ở màn thiết lập')}
      <div><b>Thời gian tranh luận</b></div>
      ${seg('ucDebateSeconds', [60, 90, 120, 180], (o) => fmtTime(o))}
    </div>
    <div class="card stack"><h2>Heads Up</h2>
      <div><b>Thời gian mỗi lượt</b></div>
      ${seg('huRoundSeconds', CONFIG.headsUp.durationOptions, (o) => o + 's')}
      ${sw('tiltInvert', 'Đảo chiều nghiêng', 'Bật nếu nghiêng xuống mà máy lại báo “Bỏ qua”')}
      <button class="btn ghost" id="btnTilt">🧪 Thử cảm biến nghiêng</button>
    </div>
    <div class="card stack"><h2>Ma Sói</h2>
      ${sw('voiceOn', 'Giọng đọc quản trò', Voice.supported() ? (Voice.hasVietnamese() ? 'Dùng giọng tiếng Việt có sẵn trên máy' : 'Máy chưa có giọng tiếng Việt · cài trong Cài đặt › Chuyển văn bản thành giọng nói') : 'Trình duyệt không hỗ trợ đọc to')}
      <div><b>Tốc độ đọc</b></div>
      ${voiceRateSeg()}
      <button class="btn ghost" id="btnVoiceTest">🔊 Nghe thử</button>
    </div>
    <div class="card stack"><h2>Phiên bản</h2>
      <div class="item"><div class="grow"><b>Đang dùng bản ${esc(CONFIG.version)}</b>
        <div class="small muted">${Upd.available ? '🔴 Có bản mới đã tải sẵn, bấm nút dưới để cập nhật' : 'App tự chạy offline; có mạng thì kiểm tra để lấy bản mới'}</div></div></div>
      <button class="btn ${Upd.available ? 'primary' : 'ghost'}" id="btnUpdate">🔄 Kiểm tra bản cập nhật</button>
    </div>
    <div class="card stack"><h2>Dữ liệu</h2>
      <button class="btn ghost" id="btnExport">⬇️ Sao lưu ra file</button>
      <button class="btn ghost" id="btnImport">⬆️ Khôi phục từ file</button>
      <input type="file" id="fileImport" accept="application/json,.json" class="hidden">
      <button class="btn bad" id="btnWipe">Xóa toàn bộ dữ liệu</button>
      <div class="small muted">Mọi dữ liệu nằm gọn trong một bộ nhớ riêng của app, chỉ trên máy này (${Store.sizeKB()} KB). Không gửi lên mạng.</div>
    </div>
    <p class="muted small center">${esc(CONFIG.appName)} v${esc(CONFIG.version)}</p>
  `);
  $$('[data-set]').forEach((el) => el.onchange = () => { S[el.dataset.set] = el.checked; save('settings'); if (el.dataset.set === 'soundOn' && el.checked) Sound.go(); });
  $$('[data-seg]').forEach((el) => el.onclick = () => { S[el.dataset.seg] = +el.dataset.v; save('settings'); go('settings'); });
  $('#btnTilt').onclick = () => go('tiltTest');
  bindVoiceRate();
  $('#btnVoiceTest').onclick = () => Voice.speak(VOICE_SAMPLE, true);
  $('#btnExport').onclick = () => {
    const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    const d = new Date();
    a.href = URL.createObjectURL(blob);
    a.download = `party-games-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $('#btnImport').onclick = () => $('#fileImport').click();
  $('#fileImport').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    let text;
    try { text = await f.text(); JSON.parse(text); } catch (err) { tell('File không hợp lệ.'); return; }
    if (!await ask('Khôi phục dữ liệu từ file?\nDữ liệu hiện tại sẽ bị thay thế.', 'Khôi phục', 'bad')) return;
    try { Store.importJSON(text); } catch (err) { tell('File không hợp lệ.'); return; }
    loadData(); toast('Đã khôi phục dữ liệu'); go('home');
  };
  $('#btnUpdate').onclick = (e) => checkForUpdate(e.currentTarget);
  $('#btnWipe').onclick = async () => {
    if (!await ask('Xóa TOÀN BỘ dữ liệu?\nNgười chơi, bộ từ đã sửa, lịch sử, cài đặt đều mất.', 'Xóa hết', 'bad')) return;
    Store.wipe(); loadData(); toast('Đã xóa'); go('home');
  };
};

async function requestMotionPermission() {
  try {
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      const r = await DeviceMotionEvent.requestPermission();
      return r === 'granted';
    }
  } catch (e) { return false; }
  return true;
}
// Lắng nghe nghiêng máy: trả về hàm hủy
function listenTilt(onTilt, onRaw) {
  const H = CONFIG.headsUp;
  let armed = false;
  const h = (e) => {
    const g = e.accelerationIncludingGravity;
    if (!g || g.z == null) return;
    let z = g.z; if (D.settings.tiltInvert) z = -z;
    onRaw && onRaw(z);
    if (Math.abs(z) < H.neutralThreshold) { armed = true; return; }
    if (!armed) return;
    // Màn hình úp xuống đất (z âm) = ĐÚNG · ngửa lên trời (z dương) = BỎ QUA
    if (z <= -H.tiltThreshold) { armed = false; onTilt('ok'); }
    else if (z >= H.tiltThreshold) { armed = false; onTilt('pass'); }
  };
  window.addEventListener('devicemotion', h);
  return () => window.removeEventListener('devicemotion', h);
}

SCREENS.tiltTest = () => {
  nav.back = () => go('settings');
  render(`
    ${topbar('Thử cảm biến')}
    <div class="card stack">
      <p>Cầm máy <b>nằm ngang</b>, áp lên trán, màn hình hướng ra ngoài.</p>
      <p>• Cúi đầu (màn hình úp xuống đất) → phải hiện <b style="color:var(--good)">ĐÚNG</b><br>• Ngửa đầu (màn hình hướng lên trời) → phải hiện <b style="color:var(--warn)">BỎ QUA</b></p>
      <div class="tilt-meter"><i id="tiltBar"></i></div>
      <div class="center muted small" id="tiltRaw">Chưa nhận được dữ liệu cảm biến — bấm “Bật cảm biến”.</div>
      <div class="hu-word" id="tiltRes" style="font-size:48px;min-height:120px">—</div>
      <button class="btn primary" id="btnPerm">Bật cảm biến</button>
      <div class="item"><div class="grow"><b>Đảo chiều nghiêng</b></div><label class="switch"><input type="checkbox" id="inv" ${D.settings.tiltInvert ? 'checked' : ''}><span></span></label></div>
    </div>
  `);
  $('#inv').onchange = (e) => { D.settings.tiltInvert = e.target.checked; save('settings'); };
  $('#btnPerm').onclick = async () => {
    if (!await requestMotionPermission()) { tell('Máy không cho phép dùng cảm biến. Bạn vẫn chơi được bằng cách chạm màn hình.'); return; }
    $('#btnPerm').classList.add('hidden');
    const stop = listenTilt((r) => {
      const el = $('#tiltRes'); if (!el) return;
      el.textContent = r === 'ok' ? 'ĐÚNG ✓' : 'BỎ QUA ↷';
      el.style.color = r === 'ok' ? 'var(--good)' : 'var(--warn)';
      r === 'ok' ? Sound.good() : Sound.pass(); vibrate(80);
    }, (z) => {
      const bar = $('#tiltBar'); const raw = $('#tiltRaw'); if (!bar) return;
      bar.style.left = `${Math.max(0, Math.min(100, 50 + (z / 9.8) * 50))}%`;
      raw.textContent = `z = ${z.toFixed(1)}`;
    });
    onLeave(stop);
  };
};

/* ---------------------------------------------------------------------
 * 12. UNDERCOVER
 * ------------------------------------------------------------------- */
let UC = null; // trạng thái ván Undercover đang chơi
const ROLE = {
  civ: { label: 'Dân thường', emoji: '🙂', cls: 'civ' },
  spy: { label: 'Gián điệp', emoji: '🕵️', cls: 'spy' },
  white: { label: 'Mr. White', emoji: '👻', cls: 'white' },
};

// Gợi ý chia vai theo bảng trong CONFIG
function ucSuggested(n, whiteOn) {
  const table = CONFIG.undercover.roles;
  const keys = Object.keys(table).map(Number).sort((a, b) => a - b);
  const k = keys.filter((x) => x <= n).pop() ?? keys[0];
  const row = table[k];
  const spy = row.spy;
  const white = whiteOn ? row.white : 0;
  return { spy, white, civ: n - spy - white };
}
function ucCompValid(n, c) {
  const C = CONFIG.undercover;
  return c.spy >= C.minSpies && c.white >= 0 && c.white <= C.maxWhite
    && c.civ - (c.spy + c.white) >= C.minCivilianLead && c.civ + c.spy + c.white === n;
}
// Người chơi chỉnh tay (giữ đến khi đổi số người)
let ucCompOverride = null;
function ucComposition(n) {
  const o = ucCompOverride;
  if (o && o.n === n && ucCompValid(n, o)) return { spy: o.spy, white: o.white, civ: o.civ, custom: true };
  ucCompOverride = null;
  return { ...ucSuggested(n, D.settings.mrWhiteOn), custom: false };
}
const compBadges = (c) => `<div class="comp"><span class="badge civ">🙂 ${c.civ} Dân</span><span class="badge spy">🕵️ ${c.spy} Gián điệp</span>${c.white ? `<span class="badge white">👻 ${c.white} Mr. White</span>` : ''}</div>`;
const ucWord = (p) => (p.role === 'civ' ? UC.civWord : p.role === 'spy' ? UC.spyWord : null);

SCREENS.ucSetup = () => {
  const C = CONFIG.undercover;
  const n = activePlayers().length;
  const okN = n >= C.minPlayers && n <= C.maxPlayers;
  const comp = ucComposition(n);
  const sug = ucSuggested(n, D.settings.mrWhiteOn);
  const poolSize = ucPool().length;
  let err = '';
  if (n < C.minPlayers) err = `Cần ít nhất ${C.minPlayers} người (đang chọn ${n}).`;
  else if (n > C.maxPlayers) err = `Tối đa ${C.maxPlayers} người (đang chọn ${n}).`;
  else if (!poolSize) err = 'Kho từ Undercover đang trống.';
  const can = (spy, white) => ucCompValid(n, { spy, white, civ: n - spy - white });
  const stepper = (key, label, val) => {
    const t = (d) => (key === 'spy' ? can(val + d, comp.white) : can(comp.spy, val + d));
    return `<div class="item"><div class="grow"><b>${label}</b></div>
      <button class="iconbtn" data-step="${key}" data-d="-1" ${t(-1) ? '' : 'disabled'}>−</button>
      <b style="min-width:28px;text-align:center;font-size:20px">${val}</b>
      <button class="iconbtn" data-step="${key}" data-d="1" ${t(1) ? '' : 'disabled'}>+</button></div>`;
  };
  render(`
    ${topbar('Undercover')}
    <div class="card"><h2>Người chơi · ${n}</h2>${playerChips()}
      <div class="row" style="margin-top:10px"><button class="btn sm ghost" id="btnAddPlayer">+ Thêm</button><span class="muted small">Chạm tên để bật/tắt</span></div>
    </div>
    <div class="card stack"><h2>Vai trong ván ${comp.custom ? '· đã chỉnh' : '· gợi ý'}</h2>
      ${okN ? `${compBadges(comp)}
        ${stepper('spy', '🕵️ Gián điệp', comp.spy)}
        ${stepper('white', '👻 Mr. White', comp.white)}
        <div class="small muted">Dân thường = ${n} − Gián điệp − Mr. White. Dân luôn phải đông hơn phe kia.</div>
        ${comp.custom ? `<button class="btn sm ghost" id="btnSuggest">↺ Về gợi ý (${sug.civ} Dân · ${sug.spy} Gián điệp${sug.white ? ` · ${sug.white} Mr. White` : ''})</button>` : ''}`
      : '<p class="muted">—</p>'}
    </div>
    <p class="small muted center">Từ lấy ngẫu nhiên trong toàn bộ kho (${poolSize} cặp), ưu tiên cặp chưa chơi.</p>
    <details class="card"><summary><b>Luật chơi nhanh</b></summary>
      <p class="small">Dân thường cùng nhận 1 từ, Gián điệp nhận từ gần giống (không biết mình là gián điệp). Mr. White không có từ.</p>
      <p class="small">Mỗi vòng, lần lượt mỗi người nói 1 câu mô tả từ của mình (đừng lộ quá!). Sau đó tranh luận và bỏ phiếu loại 1 người.</p>
      <p class="small">Dân thắng khi loại hết Gián điệp & Mr. White. Phe Gián điệp thắng khi chỉ còn ${C.infiltratorsWinWhenCiviliansAtMost} Dân. Mr. White bị loại được đoán từ của Dân — đoán đúng là thắng luôn.</p>
      <p class="small">Điểm: Dân ${C.points.civilian} · Gián điệp ${C.points.spy} · Mr. White ${C.points.white}.</p>
    </details>
    ${err ? `<p class="center" style="color:var(--warn)">${err}</p>` : ''}
    <button class="btn primary block" id="btnStart" ${err ? 'disabled' : ''}>Chia vai & bắt đầu</button>
  `);
  const re = () => go('ucSetup');
  bindPlayerChips(re);
  $$('[data-step]').forEach((b) => b.onclick = () => {
    const c = { spy: comp.spy, white: comp.white };
    c[b.dataset.step] += +b.dataset.d;
    c.civ = n - c.spy - c.white;
    if (!ucCompValid(n, c)) return;
    ucCompOverride = (c.spy === sug.spy && c.white === sug.white) ? null : { n, ...c };
    re();
  });
  const bs = $('#btnSuggest'); if (bs) bs.onclick = () => { ucCompOverride = null; re(); };
  $('#btnStart').onclick = ucStart;
};

function ucPickStarter(st) {
  let cands = st.players.filter((p) => p.alive && (CONFIG.undercover.mrWhiteCanStart || p.role !== 'white'));
  if (!cands.length) cands = st.players.filter((p) => p.alive);
  return pick(cands).id;
}

function ucStart() {
  const C = CONFIG.undercover;
  const players = activePlayers();
  const comp = ucComposition(players.length);
  if (players.length < C.minPlayers || players.length > C.maxPlayers || !ucCompValid(players.length, comp)) { go('ucSetup'); return; }
  const pool = ucPool();
  if (!pool.length) { tell('Kho từ Undercover đang trống.'); return; }
  // Chống lặp: chỉ bốc trong các cặp chưa chơi; hết cả kho mới quay vòng
  const used = new Set(D.usedPairs);
  let fresh = pool.filter((x) => !used.has(x.key));
  if (!fresh.length) { fresh = pool; D.usedPairs = []; toast('Đã chơi hết kho từ — bắt đầu vòng mới!'); }
  const pair = pick(fresh);
  D.usedPairs.push(pair.key); save('usedPairs');
  const swap = C.swapWordsRandomly && Math.random() < 0.5;
  const roles = shuffle([...Array(comp.civ).fill('civ'), ...Array(comp.spy).fill('spy'), ...Array(comp.white).fill('white')]);
  UC = {
    id: uid(), topic: pair.topic,
    civWord: swap ? pair.b : pair.a, spyWord: swap ? pair.a : pair.b,
    comp: { civ: comp.civ, spy: comp.spy, white: comp.white }, round: 1, revealIdx: 0, eliminated: [], winner: null, saved: false,
    players: players.map((p, i) => ({ id: p.id, name: p.name, role: roles[i], alive: true, outRound: null })),
  };
  UC.starter = ucPickStarter(UC);
  Wake.on();
  Current.save('uc', 'ucReveal', 0);
  go('ucReveal', 0);
}

function secretHtml(p) {
  if (p.role === 'white') {
    return `<div class="secret white"><div style="font-size:56px">👻</div><div class="word">Bạn là MR. WHITE</div><div class="hint">Bạn không có từ. Nghe mọi người mô tả và giả vờ như mình biết!</div></div>`;
  }
  return `<div class="secret"><div class="hint">Từ của bạn là</div><div class="word">${esc(ucWord(p))}</div><div class="hint">Nhớ kỹ rồi thả tay ra</div></div>`;
}

SCREENS.ucReveal = (idx) => {
  nav.back = confirmQuitGame;
  const p = UC.players[idx];
  const next = UC.players[idx + 1];
  render(`
    ${topbar('Xem từ bí mật')}
    <div class="pass-to"><div class="label">Người ${idx + 1}/${UC.players.length} · Đưa máy cho</div><div class="who">${esc(p.name)}</div></div>
    <div class="reveal-pad" id="pad"><div class="cover"><span class="big">👆</span>Bấm <b>giữ</b> vào đây để xem từ<br>Thả tay ra là ẩn</div>${secretHtml(p)}</div>
    <button class="btn primary block" id="btnNext" disabled>${next ? `Đã nhớ → đưa máy cho ${esc(next.name)}` : 'Mọi người đã xem → Bắt đầu'}</button>
  `);
  bindHold($('#pad'), () => { $('#btnNext').disabled = false; });
  $('#btnNext').onclick = () => {
    if (next) { UC.revealIdx = idx + 1; Current.save('uc', 'ucReveal', idx + 1); go('ucReveal', idx + 1); }
    else { Current.save('uc', 'ucPlay'); go('ucPlay'); }
  };
};

SCREENS.ucPeek = (pid) => {
  nav.back = () => go('ucPlay');
  const p = UC.players.find((x) => x.id === pid);
  render(`
    ${topbar('Xem lại từ')}
    <div class="pass-to"><div class="label">Đưa máy cho</div><div class="who">${esc(p.name)}</div></div>
    <div class="reveal-pad" id="pad"><div class="cover"><span class="big">👆</span>Bấm <b>giữ</b> để xem</div>${secretHtml(p)}</div>
    <button class="btn primary block" id="btnDone">Xong</button>
  `);
  bindHold($('#pad'));
  $('#btnDone').onclick = () => go('ucPlay');
};

let ucTimer = null;
// Thứ tự nói: bắt đầu từ người nói trước, đi theo vòng (thứ tự danh sách), bỏ người đã loại
function ucSpeakingOrder() {
  const alive = UC.players.filter((p) => p.alive);
  const k = alive.findIndex((p) => p.id === UC.starter);
  return [...alive.slice(k), ...alive.slice(0, k)];
}
SCREENS.ucPlay = () => {
  nav.back = confirmQuitGame;
  const starter = UC.players.find((p) => p.id === UC.starter);
  const alive = UC.players.filter((p) => p.alive);
  const dead = UC.eliminated.map((id) => UC.players.find((p) => p.id === id));
  const debate = D.settings.ucDebateSeconds;
  render(`
    ${topbar(`Vòng ${UC.round}`, `<button class="iconbtn" id="btnPeek" title="Xem lại từ">👁</button>`)}
    ${compBadges(UC.comp)}
    <div class="card"><div style="font-size:18px">🎤 <b>${esc(starter.name)}</b> nói trước</div>
      <div class="order">${ucSpeakingOrder().map((p, i) => `<span class="${i === 0 ? 'first' : ''}">${i + 1}. ${esc(p.name)}</span>`).join('<i>›</i>')}</div>
      <div class="small muted" style="margin-top:6px">Mỗi người nói 1 câu mô tả từ của mình. Xong thì tranh luận và bỏ phiếu.</div></div>
    <div class="card stack">
      <div class="timer" id="ucTime">${fmtTime(debate)}</div>
      <div class="row"><button class="btn primary grow" id="tStart">▶ Bắt đầu tranh luận</button><button class="btn ghost" id="tAdd">+30s</button><button class="btn ghost" id="tReset">↺</button></div>
    </div>
    <div class="card"><h2>Bỏ phiếu loại · chạm vào người bị loại</h2>
      <div class="list">${alive.map((p) => `<button class="btn block" data-kill="${p.id}" style="justify-content:flex-start">${esc(p.name)}</button>`).join('')}</div>
      ${dead.length ? `<div class="sep" style="margin-top:12px">Đã bị loại</div><div class="list" style="margin-top:6px">${dead.map((p) => `<div class="item dead"><div class="name">${esc(p.name)}</div><span class="badge ${ROLE[p.role].cls}">${CONFIG.undercover.revealRoleOnElimination ? ROLE[p.role].emoji + ' ' + ROLE[p.role].label : 'Vòng ' + p.outRound}</span></div>`).join('')}</div>` : ''}
    </div>
    <button class="btn ghost block" id="btnQuit">Hủy ván</button>
  `);
  const timeEl = $('#ucTime'); const startBtn = $('#tStart');
  ucTimer = new Countdown(debate, {
    onTick: (s) => { timeEl.textContent = fmtTime(s); timeEl.className = timerClass(s); },
    onEnd: () => { startBtn.textContent = '⏰ Hết giờ — bỏ phiếu!'; startBtn.disabled = true; },
  });
  onLeave(() => ucTimer.stop());
  startBtn.onclick = () => {
    if (ucTimer.running) { ucTimer.pause(); startBtn.textContent = '▶ Tiếp tục'; }
    else { ucTimer.start(); startBtn.textContent = '⏸ Tạm dừng'; }
  };
  timeEl.onclick = () => startBtn.click();
  $('#tAdd').onclick = () => { ucTimer.add(30); startBtn.disabled = false; if (!ucTimer.running) startBtn.textContent = '▶ Tiếp tục'; };
  $('#tReset').onclick = () => { ucTimer.reset(debate); startBtn.disabled = false; startBtn.textContent = '▶ Bắt đầu tranh luận'; };
  $('#btnQuit').onclick = confirmQuitGame;
  $('#btnPeek').onclick = async () => {
    const pid = await modal({
      msg: 'Ai cần xem lại từ?',
      html: `<div class="list">${UC.players.filter((p) => p.alive).map((p) => `<button class="btn block" data-peek="${p.id}">${esc(p.name)}</button>`).join('')}</div>`,
      buttons: [{ label: 'Đóng', cls: 'ghost', value: null }],
    });
    if (pid) go('ucPeek', pid);
  };
  // nút trong modal "xem lại"
  document.body.addEventListener('click', peekHandler);
  onLeave(() => document.body.removeEventListener('click', peekHandler));
  $$('[data-kill]').forEach((b) => b.onclick = () => ucEliminate(b.dataset.kill));
};
function peekHandler(e) {
  const b = e.target.closest('[data-peek]');
  if (b && activeModal) activeModal.done(b.dataset.peek);
}

async function ucEliminate(pid) {
  const p = UC.players.find((x) => x.id === pid);
  if (!await ask(`Cả nhóm đã thống nhất loại <b>${esc(p.name)}</b>?`, 'Loại', 'bad')) return;
  ucTimer && ucTimer.stop();
  p.alive = false; p.outRound = UC.round; UC.eliminated.push(p.id);
  Current.save('uc', 'ucPlay');
  if (CONFIG.undercover.revealRoleOnElimination) {
    const R = ROLE[p.role];
    await modal({
      html: `<div class="banner ${R.cls}"><div class="big">${R.emoji}</div><h2>${esc(p.name)} là ${R.label}</h2></div>`,
      buttons: [{ label: 'Tiếp', cls: 'primary', value: true }], dismiss: false,
    });
  } else {
    await tell(`<b>${esc(p.name)}</b> đã bị loại.`, 'Tiếp');
  }
  if (p.role === 'white' && CONFIG.undercover.mrWhiteGuessOnElimination) {
    Current.save('uc', 'ucWhiteGuess', pid);
    go('ucWhiteGuess', pid);
    return;
  }
  ucAfterElimination();
}

function ucCheckWin() {
  const alive = UC.players.filter((p) => p.alive);
  const civ = alive.filter((p) => p.role === 'civ').length;
  const inf = alive.length - civ;
  if (inf === 0) return 'civ';
  if (civ <= CONFIG.undercover.infiltratorsWinWhenCiviliansAtMost) return 'inf';
  return null;
}
function ucAfterElimination() {
  const w = ucCheckWin();
  if (w) { UC.winner = w; Current.save('uc', 'ucResult'); go('ucResult'); return; }
  UC.round++;
  UC.starter = ucPickStarter(UC);
  Current.save('uc', 'ucPlay');
  go('ucPlay');
}

SCREENS.ucWhiteGuess = (pid) => {
  nav.back = confirmQuitGame;
  const p = UC.players.find((x) => x.id === pid);
  render(`
    ${topbar('Mr. White đoán từ')}
    <div class="pass-to"><div class="label">Đưa máy cho</div><div class="who">👻 ${esc(p.name)}</div></div>
    <div class="card stack">
      <p>Bạn có <b>một lần</b> đoán từ của <b>Dân thường</b>. Đoán đúng là thắng luôn!</p>
      <input type="text" id="guess" placeholder="Nhập từ bạn đoán..." autocomplete="off" maxlength="60">
      <button class="btn primary" id="btnGuess">Chốt đáp án</button>
      <button class="btn ghost" id="btnSkip">Không đoán</button>
    </div>
  `);
  setTimeout(() => $('#guess') && $('#guess').focus(), 100);
  const submit = async () => {
    const g = $('#guess').value.trim();
    if (!g) { toast('Nhập từ trước đã'); return; }
    const ok = CONFIG.undercover.guessIgnoreAccents ? norm(g) === norm(UC.civWord)
      : g.toLowerCase() === UC.civWord.toLowerCase();
    UC.whiteGuess = { pid, guess: g, ok };
    if (ok) {
      UC.winner = 'white'; UC.whiteWinner = pid;
      Current.save('uc', 'ucResult'); go('ucResult');
    } else {
      await modal({ html: `<div class="banner neutral"><div class="big">❌</div><h2>Sai rồi!</h2><div class="muted">Trò chơi tiếp tục.</div></div>`, buttons: [{ label: 'Tiếp', cls: 'primary', value: true }], dismiss: false });
      ucAfterElimination();
    }
  };
  $('#btnGuess').onclick = submit;
  $('#guess').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
  $('#btnSkip').onclick = () => ucAfterElimination();
};

function ucScore() {
  const C = CONFIG.undercover; const pts = {}; const winners = [];
  UC.players.forEach((p) => {
    let win = false;
    if (UC.winner === 'civ') win = p.role === 'civ' && (C.pointsIncludeEliminated || p.alive);
    else if (UC.winner === 'inf') {
      if (p.role === 'spy') win = C.pointsIncludeEliminated || p.alive;
      if (p.role === 'white') win = p.alive; // Mr. White chỉ thắng nếu còn sống
    } else if (UC.winner === 'white') win = p.id === UC.whiteWinner;
    if (win) {
      winners.push(p.id);
      pts[p.id] = p.role === 'civ' ? C.points.civilian : p.role === 'spy' ? C.points.spy : C.points.white;
    }
  });
  return { pts, winners };
}

SCREENS.ucResult = () => {
  nav.back = () => go('home');
  const { pts, winners } = ucScore();
  const B = {
    civ: { cls: 'civ', emoji: '🎉', title: 'Dân thường thắng!' },
    inf: { cls: 'spy', emoji: '🕵️', title: 'Phe Gián điệp thắng!' },
    white: { cls: 'white', emoji: '👻', title: 'Mr. White đoán đúng!' },
  }[UC.winner];
  if (!UC.saved) {
    UC.saved = true;
    addHistory({
      game: 'undercover', title: `Undercover · ${B.title}`,
      detail: `Dân: ${UC.civWord} · Gián điệp: ${UC.spyWord} (${UC.topic})`,
      players: UC.players.map((p) => ({ id: p.id, name: p.name })), points: pts, winners,
    });
    Current.clear(); Wake.off();
    Sound.go(); vibrate([100, 60, 100]);
  }
  render(`
    ${topbar('Kết quả')}
    <div class="banner ${B.cls}"><div class="big">${B.emoji}</div><h2>${B.title}</h2>
      ${UC.whiteGuess ? `<div class="small">Mr. White đoán: “${esc(UC.whiteGuess.guess)}”</div>` : ''}</div>
    <div class="card"><div class="row"><span class="badge civ">Dân</span><b style="font-size:20px">${esc(UC.civWord)}</b></div>
      <div class="row" style="margin-top:8px"><span class="badge spy">Gián điệp</span><b style="font-size:20px">${esc(UC.spyWord)}</b></div>
      <div class="small muted" style="margin-top:8px">Chủ đề: ${esc(UC.topic)}</div></div>
    <div class="card"><table class="score"><tr><th>Người chơi</th><th>Vai</th><th class="num">Điểm</th></tr>
      ${UC.players.map((p) => `<tr class="${winners.includes(p.id) ? 'top' : ''}"><td>${esc(p.name)}${p.alive ? '' : ` <span class="muted small">(loại v${p.outRound})</span>`}</td><td>${ROLE[p.role].emoji} ${ROLE[p.role].label}</td><td class="num">${pts[p.id] ? '+' + pts[p.id] : 0}</td></tr>`).join('')}
    </table></div>
    <button class="btn primary block" id="btnAgain">🔁 Ván mới (cùng người)</button>
    <div class="row"><button class="btn ghost grow" id="btnSetup">Đổi người/chủ đề</button><button class="btn ghost grow" id="btnBoard">🏆 Bảng điểm</button></div>
    <button class="btn ghost block" id="btnHome">Trang chủ</button>
  `);
  $('#btnAgain').onclick = () => {
    const n = activePlayers().length;
    if (n < CONFIG.undercover.minPlayers || n > CONFIG.undercover.maxPlayers) { go('ucSetup'); return; }
    ucStart();
  };
  $('#btnSetup').onclick = () => go('ucSetup');
  $('#btnBoard').onclick = () => go('history');
  $('#btnHome').onclick = () => go('home');
};

/* ---------------------------------------------------------------------
 * 13. HEADS UP
 * ------------------------------------------------------------------- */
let HU = null;          // trạng thái ván Heads Up
let huTeamMode = null;  // null = tự động theo số người

function huTeamCountFor(n) { return Math.max(2, Math.min(CONFIG.headsUp.maxTeamCount, Math.floor(n / 2))); }
function huEnsureTeams(count) {
  const ids = activePlayers().map((p) => p.id);
  const T = D.huTeams;
  const valid = T && T.length === count && T.flat().length === ids.length && ids.every((id) => T.flat().includes(id));
  if (!valid) huShuffleTeams(count);
}
function huShuffleTeams(count) {
  const ids = shuffle(activePlayers().map((p) => p.id));
  D.huTeams = Array.from({ length: count }, () => []);
  ids.forEach((id, i) => D.huTeams[i % count].push(id));
  save('huTeams');
}

SCREENS.huSetup = () => {
  const H = CONFIG.headsUp; const S = D.settings;
  const n = activePlayers().length;
  const teamMode = huTeamMode ?? (n >= H.teamModeFromPlayers);
  const maxTeams = Math.max(2, Math.min(H.maxTeamCount, Math.floor(n / 2)));
  let teamCount = D.huTeams ? Math.min(D.huTeams.length, maxTeams) : Math.min(H.defaultTeamCount, maxTeams);
  if (teamMode && n >= 4) huEnsureTeams(teamCount);
  const wordCount = huAllWords().length;
  let err = '';
  if (n < H.minPlayers) err = `Cần ít nhất ${H.minPlayers} người.`;
  else if (teamMode && n < 4) err = 'Chia đội cần ít nhất 4 người.';
  else if (!wordCount) err = 'Kho từ Heads Up đang trống.';
  const teamsHtml = teamMode && n >= 4 ? `
    <div class="seg">${Array.from({ length: maxTeams - 1 }, (_, i) => i + 2).map((c) => `<button data-tc="${c}" class="${c === teamCount ? 'on' : ''}">${c} đội</button>`).join('')}</div>
    ${D.huTeams.map((t, i) => `<div class="item"><span class="badge" style="background:${H.teamColors[i]}33;color:${H.teamColors[i]}">${H.teamNames[i]}</span><div class="grow small">${t.map((id) => esc(playerName(id))).join(', ')}</div></div>`).join('')}
    <button class="btn sm ghost" id="btnShuffleTeams">🔀 Xáo đội</button>` : '';
  render(`
    ${topbar('Heads Up')}
    <div class="card"><h2>Người chơi · ${n}</h2>${playerChips()}
      <div class="row" style="margin-top:10px"><button class="btn sm ghost" id="btnAddPlayer">+ Thêm</button><span class="muted small">Chạm tên để bật/tắt</span></div></div>
    <div class="card stack"><h2>Chế độ</h2>
      <div class="seg"><button data-mode="solo" class="${!teamMode ? 'on' : ''}">Cá nhân</button><button data-mode="team" class="${teamMode ? 'on' : ''}">Chia đội</button></div>
      ${teamsHtml}
    </div>
    <div class="card stack"><h2>Thời gian mỗi lượt</h2>
      <div class="seg">${H.durationOptions.map((o) => `<button data-dur="${o}" class="${S.huRoundSeconds === o ? 'on' : ''}">${o}s</button>`).join('')}</div>
      <h2 style="margin-top:6px">Mỗi người đoán</h2>
      <div class="seg">${H.turnsOptions.map((o) => `<button data-turns="${o}" class="${S.huTurnsPerPlayer === o ? 'on' : ''}">${o} lượt</button>`).join('')}</div>
    </div>
    <p class="small muted center">Từ lấy ngẫu nhiên trong toàn bộ kho (${wordCount} từ), ưu tiên từ chưa gặp.</p>
    <details class="card"><summary><b>Cách chơi</b></summary>
      <p class="small">Người đoán cầm máy nằm ngang, áp lên trán (màn hình hướng ra ngoài). ${teamMode ? 'Đồng đội' : 'Mọi người'} diễn tả từ trên màn hình (không nói chính từ đó).</p>
      <p class="small">Đoán đúng: <b>cúi đầu</b> (úp màn hình xuống). Bỏ qua: <b>ngửa đầu</b>. Hoặc chạm nửa phải = Đúng, nửa trái = Bỏ qua.</p>
    </details>
    ${err ? `<p class="center" style="color:var(--warn)">${err}</p>` : ''}
    <button class="btn primary block" id="btnStart" ${err ? 'disabled' : ''}>Bắt đầu</button>
  `);
  const re = () => go('huSetup');
  bindPlayerChips(re);
  $$('[data-mode]').forEach((b) => b.onclick = () => { huTeamMode = b.dataset.mode === 'team'; re(); });
  $$('[data-tc]').forEach((b) => b.onclick = () => { huShuffleTeams(+b.dataset.tc); re(); });
  $$('[data-dur]').forEach((b) => b.onclick = () => { S.huRoundSeconds = +b.dataset.dur; save('settings'); re(); });
  $$('[data-turns]').forEach((b) => b.onclick = () => { S.huTurnsPerPlayer = +b.dataset.turns; save('settings'); re(); });
  const st = $('#btnShuffleTeams'); if (st) st.onclick = () => { huShuffleTeams(teamCount); re(); };
  $('#btnStart').onclick = () => huStart(teamMode && n >= 4);
};

// Bộ bài: từ chưa gặp xếp trước (xáo trộn), từ đã gặp xếp sau
function huBuildDeck() {
  const used = new Set(D.usedWords);
  const all = shuffle(huAllWords());
  const fresh = all.filter((w) => !used.has(norm(w)));
  if (!fresh.length) { D.usedWords = []; save('usedWords'); return all; }
  return [...fresh, ...all.filter((w) => used.has(norm(w)))];
}
function huStart(teamMode) {
  const H = CONFIG.headsUp; const S = D.settings;
  const players = activePlayers();
  const turns = [];
  let teams = [];
  if (teamMode) {
    teams = D.huTeams.map((ids, i) => ({ name: H.teamNames[i], color: H.teamColors[i], ids: ids.slice(), score: 0 }));
    const maxSize = Math.max(...teams.map((t) => t.ids.length));
    for (let r = 0; r < S.huTurnsPerPlayer; r++)
      for (let i = 0; i < maxSize; i++)
        teams.forEach((t, ti) => turns.push({ pid: t.ids[i % t.ids.length], team: ti }));
  } else {
    for (let r = 0; r < S.huTurnsPerPlayer; r++) players.forEach((p) => turns.push({ pid: p.id, team: null }));
  }
  HU = {
    id: uid(), teamMode, teams, turns, turnIdx: 0, seconds: S.huRoundSeconds,
    deck: huBuildDeck(), deckIdx: 0, saved: false,
    players: players.map((p) => ({ id: p.id, name: p.name })),
    scores: Object.fromEntries(players.map((p) => [p.id, 0])),
    results: [],
  };
  Wake.on();
  Current.save('hu', 'huIntro');
  go('huIntro');
}
function huDraw() {
  if (HU.deckIdx >= HU.deck.length) { HU.deck = huBuildDeck(); HU.deckIdx = 0; }
  const w = HU.deck[HU.deckIdx++];
  D.usedWords.push(norm(w)); save('usedWords');
  return w;
}
const huName = (pid) => (HU.players.find((p) => p.id === pid) || {}).name || '?';
function huMiniBoard() {
  if (HU.teamMode) {
    return `<div class="comp">${HU.teams.map((t) => `<span class="badge" style="background:${t.color}33;color:${t.color}">${t.name}: ${t.score}</span>`).join('')}</div>`;
  }
  return `<div class="comp">${HU.players.map((p) => `<span class="badge">${esc(p.name)}: ${HU.scores[p.id]}</span>`).join('')}</div>`;
}

function enterFullscreenLandscape() {
  const el = document.documentElement;
  if (el.requestFullscreen && !document.fullscreenElement) {
    el.requestFullscreen({ navigationUI: 'hide' }).then(() => {
      if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
    }).catch(() => {});
  }
}
function exitFullscreen() {
  try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) { /* bỏ qua */ }
  if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
}

SCREENS.huIntro = () => {
  nav.back = confirmQuitGame;
  const turn = HU.turns[HU.turnIdx];
  const team = turn.team != null ? HU.teams[turn.team] : null;
  render(`
    ${topbar(`Lượt ${HU.turnIdx + 1}/${HU.turns.length}`)}
    ${huMiniBoard()}
    <div class="pass-to">
      ${team ? `<div><span class="badge" style="background:${team.color}33;color:${team.color};font-size:18px">${team.name}</span></div>` : ''}
      <div class="label" style="margin-top:8px">Người đoán</div><div class="who">${esc(huName(turn.pid))}</div>
    </div>
    <div class="card small">
      📱 Cầm máy <b>nằm ngang</b>, áp lên trán, màn hình hướng về phía ${team ? 'đồng đội' : 'mọi người'}.<br>
      ⬇️ <b>Cúi đầu</b> = Đúng · ⬆️ <b>Ngửa đầu</b> = Bỏ qua<br>
      👆 Hoặc chạm: nửa phải = Đúng, nửa trái = Bỏ qua<br>
      ⏱ ${HU.seconds} giây
    </div>
    <button class="btn primary block" id="btnGo" style="min-height:70px;font-size:22px">Sẵn sàng!</button>
    <button class="btn ghost block" id="btnQuit">Kết thúc ván</button>
  `);
  $('#btnGo').onclick = async () => {
    Sound.unlock();
    await requestMotionPermission();
    enterFullscreenLandscape();
    go('huPlay');
  };
  $('#btnQuit').onclick = async () => {
    if (HU.results.length && await ask('Kết thúc ván ngay và tính điểm các lượt đã chơi?', 'Kết thúc')) { go('huResult'); return; }
    if (!HU.results.length) confirmQuitGame();
  };
};

SCREENS.huPlay = () => {
  const H = CONFIG.headsUp;
  const turn = HU.turns[HU.turnIdx];
  const words = [];
  let current = null; let phase = 'countdown'; let busy = false; let correct = 0;
  nav.back = async () => {
    timer.pause();
    if (await ask('Dừng lượt này?\nLượt sẽ được chơi lại từ đầu.', 'Dừng', 'bad')) { exitFullscreen(); go('huIntro'); }
    else if (phase === 'play') timer.start();
  };
  render(`
    <div class="hu-screen" id="hu">
      <div class="hu-top"><div class="timer" id="huTime">${fmtTime(HU.seconds)}</div><div class="muted">${esc(huName(turn.pid))}</div><div class="score" id="huScore">✓ 0</div></div>
      <div class="hu-word" id="huWord"><div>Áp lên trán!<span class="sub" id="huSub">Chuẩn bị...</span></div></div>
      <div class="hu-tap"><button class="pass" id="huPass">↶ Bỏ qua</button><button class="ok" id="huOk">Đúng ✓</button></div>
    </div>
  `);
  const wordEl = $('#huWord'); const hu = $('#hu');
  const timeEl = $('#huTime');
  const show = (w, sub = '') => { wordEl.innerHTML = `<div>${esc(w)}${sub ? `<span class="sub">${esc(sub)}</span>` : ''}</div>`; };
  const timer = new Countdown(HU.seconds, {
    onTick: (s) => { timeEl.textContent = fmtTime(s); timeEl.className = timerClass(s); },
    onEnd: () => {
      phase = 'end';
      if (current && !busy) words.push({ w: current, ok: false, timeout: true });
      hu.classList.remove('flash-good', 'flash-pass');
      show('HẾT GIỜ!', `Đúng ${correct} từ`);
      setTimeout(() => { exitFullscreen(); HU.pendingWords = words; Current.save('hu', 'huReview'); go('huReview'); }, 1800);
    },
  });
  const next = () => { current = huDraw(); show(current); };
  const mark = (ok) => {
    if (phase !== 'play' || busy || !current) return;
    busy = true;
    words.push({ w: current, ok });
    if (ok) { correct++; Sound.good(); vibrate(80); } else { Sound.pass(); vibrate([40, 40, 40]); }
    $('#huScore').textContent = `✓ ${correct}`;
    hu.classList.add(ok ? 'flash-good' : 'flash-pass');
    show(ok ? 'ĐÚNG!' : 'BỎ QUA', current);
    current = null;
    setTimeout(() => {
      hu.classList.remove('flash-good', 'flash-pass');
      busy = false;
      if (phase === 'play') next();
    }, H.feedbackMs);
  };
  $('#huOk').onclick = () => mark(true);
  $('#huPass').onclick = () => mark(false);
  // Chạm vào nửa màn hình (ngoài nút)
  wordEl.addEventListener('click', (e) => {
    // Máy dựng đứng thì màn chơi được xoay ngang bằng CSS: nửa "phải" nằm ở nửa dưới
    const portrait = window.innerHeight > window.innerWidth;
    mark(portrait ? e.clientY > window.innerHeight / 2 : e.clientX > window.innerWidth / 2);
  });
  const stopTilt = listenTilt((r) => mark(r === 'ok'));
  onLeave(() => { stopTilt(); timer.stop(); });
  // Đếm ngược 3-2-1
  let c = H.countdownSeconds;
  const sub = () => $('#huSub');
  const step = () => {
    if (nav.name !== 'huPlay') return;
    if (c > 0) { sub() && (sub().textContent = String(c)); Sound.tick(); c--; setTimeout(step, 1000); }
    else { phase = 'play'; Sound.go(); vibrate(150); next(); timer.start(); }
  };
  setTimeout(step, 400);
};

SCREENS.huReview = () => {
  nav.back = confirmQuitGame;
  const turn = HU.turns[HU.turnIdx];
  const words = HU.pendingWords || [];
  const draw = () => {
    const n = words.filter((w) => w.ok).length;
    const isLast = HU.turnIdx + 1 >= HU.turns.length;
    const nt = !isLast ? HU.turns[HU.turnIdx + 1] : null;
    render(`
      ${topbar('Kết quả lượt')}
      <div class="banner neutral"><div class="big">${n}</div><h2>${esc(huName(turn.pid))} đoán đúng ${n} từ</h2>
        <div class="small muted">Chạm vào từ để sửa Đúng/Sai nếu lỡ tay</div></div>
      <div class="list review">${words.map((w, i) => `<div class="item" data-w="${i}"><div class="mark ${w.ok ? 'ok' : 'no'}">${w.ok ? '✓' : '✗'}</div><div class="name">${esc(w.w)}</div>${w.timeout ? '<span class="small muted">hết giờ</span>' : ''}</div>`).join('') || '<p class="muted center">Không có từ nào.</p>'}</div>
      <button class="btn primary block" id="btnNext">${isLast ? '🏁 Xem kết quả' : `Lượt tiếp: ${esc(huName(nt.pid))}${nt.team != null ? ` (${HU.teams[nt.team].name})` : ''}`}</button>
    `);
    $$('[data-w]').forEach((el) => el.onclick = () => { const w = words[+el.dataset.w]; w.ok = !w.ok; draw(); });
    $('#btnNext').onclick = () => {
      const pts = words.filter((w) => w.ok).length * CONFIG.headsUp.pointsCorrect;
      HU.scores[turn.pid] += pts;
      if (turn.team != null) HU.teams[turn.team].score += pts;
      HU.results.push({ pid: turn.pid, team: turn.team, words: words.slice() });
      HU.pendingWords = null;
      HU.turnIdx++;
      if (isLast) { Current.save('hu', 'huResult'); go('huResult'); }
      else { Current.save('hu', 'huIntro'); go('huIntro'); }
    };
  };
  draw();
};

SCREENS.huResult = () => {
  nav.back = () => go('home');
  const H = CONFIG.headsUp;
  const pts = { ...HU.scores }; let winners = []; let title = ''; let table = '';
  if (HU.teamMode) {
    const best = Math.max(...HU.teams.map((t) => t.score));
    const winTeams = HU.teams.filter((t) => t.score === best);
    winTeams.forEach((t) => t.ids.forEach((id) => { winners.push(id); pts[id] = (pts[id] || 0) + H.teamWinBonus; }));
    title = winTeams.length > 1 ? 'Hòa!' : `${winTeams[0].name} thắng!`;
    table = HU.teams.slice().sort((a, b) => b.score - a.score).map((t) => `
      <div class="card"><div class="row"><span class="badge" style="background:${t.color}33;color:${t.color};font-size:18px">${t.name}</span><div class="spacer"></div><b style="font-size:26px">${t.score}</b></div>
      <div class="small muted" style="margin-top:8px">${t.ids.map((id) => `${esc(huName(id))} (${HU.scores[id]})`).join(' · ')}</div></div>`).join('');
  } else {
    const best = Math.max(...HU.players.map((p) => HU.scores[p.id]));
    winners = HU.players.filter((p) => HU.scores[p.id] === best).map((p) => p.id);
    winners.forEach((id) => { pts[id] += H.individualWinBonus; });
    title = winners.length > 1 ? 'Đồng hạng nhất!' : `${esc(huName(winners[0]))} thắng!`;
    const rows = HU.players.slice().sort((a, b) => HU.scores[b.id] - HU.scores[a.id]);
    table = `<div class="card"><table class="score"><tr><th>#</th><th>Người chơi</th><th class="num">Đúng</th></tr>
      ${rows.map((p, i) => `<tr class="${winners.includes(p.id) ? 'top' : ''}"><td>${i + 1}</td><td>${esc(p.name)}</td><td class="num">${HU.scores[p.id]}</td></tr>`).join('')}</table></div>`;
  }
  Object.keys(pts).forEach((k) => { if (!pts[k]) delete pts[k]; });
  if (!HU.saved) {
    HU.saved = true;
    addHistory({
      game: 'headsup', title: `Heads Up · ${title.replace(/<[^>]+>/g, '')}`,
      detail: HU.teamMode ? HU.teams.map((t) => `${t.name} ${t.score}`).join(' · ') : `${HU.results.length} lượt`,
      players: HU.players.map((p) => ({ id: p.id, name: p.name })), points: pts, winners,
    });
    Current.clear(); Wake.off();
    Sound.go(); vibrate([100, 60, 100]);
  }
  render(`
    ${topbar('Kết quả Heads Up')}
    <div class="banner neutral"><div class="big">🏆</div><h2>${title}</h2></div>
    ${table}
    <p class="small muted center">Bảng điểm buổi: mỗi từ đúng +${H.pointsCorrect} · ${HU.teamMode ? `đội thắng mỗi người +${H.teamWinBonus}` : `người thắng +${H.individualWinBonus}`}</p>
    <button class="btn primary block" id="btnAgain">🔁 Chơi lại</button>
    <div class="row"><button class="btn ghost grow" id="btnSetup">Đổi cài đặt</button><button class="btn ghost grow" id="btnBoard">🏆 Bảng điểm</button></div>
    <button class="btn ghost block" id="btnHome">Trang chủ</button>
  `);
  $('#btnAgain').onclick = () => huStart(HU.teamMode);
  $('#btnSetup').onclick = () => go('huSetup');
  $('#btnBoard').onclick = () => go('history');
  $('#btnHome').onclick = () => go('home');
};

/* ---------------------------------------------------------------------
 * 14. KHỞI ĐỘNG
 * ------------------------------------------------------------------- */
function boot() {
  loadData();
  document.title = CONFIG.appName;
  go('home');
  registerSW();
}
// Chạy offline: service worker lưu sẵn app.
// Bản mới KHÔNG tự hiện thông báo: người dùng tự kiểm tra ở Cài đặt › Phiên bản.
// App chỉ âm thầm kiểm tra lúc mở và đánh dấu chấm đỏ ở nút Cài đặt nếu có bản mới.
const Upd = {
  reg: null,
  available: false,
  supported() { return 'serviceWorker' in navigator && location.protocol !== 'file:'; },
  // Hỏi một service worker xem nó là bản nào
  versionOf(worker) {
    return new Promise((resolve) => {
      if (!worker) { resolve(null); return; }
      const ch = new MessageChannel();
      const t = setTimeout(() => resolve(null), 3000);
      ch.port1.onmessage = (e) => { clearTimeout(t); resolve(e.data); };
      worker.postMessage('VERSION', [ch.port2]);
    });
  },
  // Chờ bản mới tải xong (trạng thái installed)
  waitInstalled(worker, ms = 30000) {
    return new Promise((resolve) => {
      if (!worker) { resolve(null); return; }
      if (worker.state === 'installed') { resolve(worker); return; }
      const t = setTimeout(() => resolve(null), ms);
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed') { clearTimeout(t); resolve(worker); }
        if (worker.state === 'redundant') { clearTimeout(t); resolve(null); }
      });
    });
  },
  // Kiểm tra trên mạng. Trả về { worker, version } nếu có bản mới, null nếu đang mới nhất. Lỗi mạng thì ném lỗi.
  async check() {
    if (!this.reg) this.reg = await navigator.serviceWorker.getRegistration();
    if (!this.reg) throw new Error('chưa cài');
    if (!this.reg.waiting) {
      await this.reg.update();
      const w = this.reg.installing ? await this.waitInstalled(this.reg.installing) : null;
      if (!w && !this.reg.waiting) { this.setAvailable(false); return null; }
    }
    const worker = this.reg.waiting;
    if (!worker || !navigator.serviceWorker.controller) { this.setAvailable(false); return null; }
    this.setAvailable(true);
    return { worker, version: await this.versionOf(worker) };
  },
  setAvailable(v) {
    this.available = v;
    const b = $('#mSettings'); if (b) b.classList.toggle('has-dot', v);
  },
  apply(worker) {
    Store.flush();
    this.reloading = true;
    worker.postMessage('SKIP_WAITING');
  },
};
function registerSW() {
  if (!Upd.supported()) return;
  // Chỉ tải lại khi đang chạy bản cũ và người dùng bấm "Cập nhật" (lần cài đầu tiên thì không)
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if ((hadController || Upd.reloading) && !reloaded) { reloaded = true; location.reload(); }
  });
  // updateViaCache 'none': luôn hỏi máy chủ bản sw.js mới nhất, không dùng bản trình duyệt nhớ tạm
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    Upd.reg = reg;
    if (reg.waiting && navigator.serviceWorker.controller) Upd.setAvailable(true);
    reg.addEventListener('updatefound', () => {
      Upd.waitInstalled(reg.installing).then((w) => { if (w && navigator.serviceWorker.controller) Upd.setAvailable(true); });
    });
  }).catch(() => {});
  // App mở lại từ nền (không tải lại trang) thì cũng âm thầm hỏi bản mới, tối đa 1 lần / 30 phút
  let lastCheck = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !Upd.reg || !navigator.onLine || Date.now() - lastCheck < 30 * 60 * 1000) return;
    lastCheck = Date.now(); Upd.reg.update().catch(() => {});
  });
}
async function checkForUpdate(btn) {
  if (!Upd.supported()) { tell('Bản đang chạy không cài dạng app nên không cần cập nhật: chỉ cần tải lại trang.'); return; }
  if (!navigator.onLine) { tell('Cần kết nối mạng để kiểm tra bản cập nhật.'); return; }
  const label = btn.innerHTML;
  btn.disabled = true; btn.innerHTML = '⏳ Đang kiểm tra…';
  let res = null;
  try { res = await Upd.check(); }
  catch (e) { btn.disabled = false; btn.innerHTML = label; tell('Không kiểm tra được. Kiểm tra lại kết nối mạng rồi thử lại.'); return; }
  btn.disabled = false; btn.innerHTML = label;
  if (!res) { toast(`✅ Bạn đang dùng bản mới nhất (${CONFIG.version})`); return; }
  const ok = await ask(`<b>Có bản mới${res.version ? ' ' + esc(res.version) : ''}</b>\nBạn đang dùng bản ${esc(CONFIG.version)}.\nCập nhật ngay? App sẽ tải lại trong giây lát, người chơi, lịch sử và ván đang chơi dở vẫn được giữ.`, 'Cập nhật');
  if (ok) { btn.disabled = true; btn.innerHTML = '⏳ Đang cập nhật…'; Upd.apply(res.worker); }
}
// Chờ các file trò chơi (js/games/*.js) nạp xong rồi mới khởi động
document.addEventListener('DOMContentLoaded', boot);
