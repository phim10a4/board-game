'use strict';
/* =====================================================================
 *  MA SÓI — nhiều đêm, app làm quản trò (đọc kịch bản bằng giọng nói)
 *  Luật & tham số: CONFIG.werewolf (js/config.js)
 *
 *  Diễn biến: chia vai (bấm giữ để xem) → [Đêm: app gọi từng vai dậy cầm máy
 *  → Sáng: công bố người chết → Ngày: thảo luận, bỏ phiếu treo cổ] lặp lại
 *  cho đến khi có phe thắng (xem wwWinner).
 *
 *  Vai: Sói, Sói đầu đàn, Sói trắng, Tiên tri, Bảo vệ, Phù thủy, Thợ săn,
 *  Cupid, Bán sói, Thằng ngốc, Già làng, Cáo, Dân làng.
 * ===================================================================== */
let WW = null;               // trạng thái ván
let wwDeckOverride = null;   // bộ vai tự chỉnh { n, counts }

const WWC = () => CONFIG.werewolf;
const wwRole = (r) => WWC().roles[r];
const wwRoleLabel = (r) => `${wwRole(r).emoji} ${wwRole(r).name}`;
const wwP = (id) => WW.players.find((p) => p.id === id);
const wwName = (id) => (wwP(id) || {}).name || '?';
const wwAlive = () => WW.players.filter((p) => p.alive);
const wwWait = (ms) => new Promise((r) => setTimeout(r, ms));
const wwLog = (s) => WW.log.push({ when: WW.phaseName, s });
// Phe hiện tại (Bán sói / người bị Sói đầu đàn biến thì thành phe Sói)
const wwTeam = (p) => (p.converted ? 'wolf' : wwRole(p.role).team);
// Thức cùng bầy Sói, Tiên tri/Cáo soi ra là Sói
const wwIsWolfish = (p) => wwTeam(p) === 'wolf' || wwTeam(p) === 'white';
// Nhãn vai hiện tại (có ghi chú nếu đã hóa Sói)
const wwRoleNow = (p) => wwRoleLabel(p.role) + (p.converted ? ' → 🐺 Sói' : '');
const wwWolfCount = (c) => (c.wolf || 0) + (c.alpha || 0) + (c.white || 0);

/* ---------- Bộ vai ---------- */
function wwSuggested(n) {
  const S = WWC().suggested;
  const keys = Object.keys(S).map(Number).sort((a, b) => a - b);
  const k = keys.filter((x) => x <= n).pop() ?? keys[0];
  const c = { ...S[k] };
  const total = Object.values(c).reduce((a, b) => a + b, 0);
  c.villager = Math.max(0, (c.villager || 0) + (n - total));
  return c;
}
function wwDeckCounts(n) {
  if (wwDeckOverride && wwDeckOverride.n === n) return { counts: wwDeckOverride.counts, custom: true };
  wwDeckOverride = null;
  return { counts: wwSuggested(n), custom: false };
}
const wwTotal = (c) => Object.values(c).reduce((a, b) => a + b, 0);
function wwDeckError(n, c) {
  const C = WWC();
  if (n < C.minPlayers) return `Cần ít nhất ${C.minPlayers} người (đang chọn ${n}).`;
  if (n > C.maxPlayers) return `Tối đa ${C.maxPlayers} người (đang chọn ${n}).`;
  if (wwTotal(c) !== n) return `Số vai (${wwTotal(c)}) phải bằng số người (${n}).`;
  if (!((c.wolf || 0) + (c.alpha || 0))) return 'Cần ít nhất 1 Sói thường hoặc Sói đầu đàn.';
  if (wwWolfCount(c) >= n - wwWolfCount(c)) return 'Số Sói phải ít hơn số người phe Dân.';
  return '';
}

/* ---------- Thiết lập ---------- */
SCREENS.wwSetup = () => {
  const C = WWC(); const S = D.settings;
  const n = activePlayers().length;
  const okN = n >= C.minPlayers && n <= C.maxPlayers;
  const { counts, custom } = wwDeckCounts(n);
  const total = wwTotal(counts);
  const err = wwDeckError(n, counts);
  render(`
    ${topbar('Ma Sói')}
    <div class="card"><h2>Người chơi · ${n}</h2>${playerChips()}
      <div class="row" style="margin-top:10px"><button class="btn sm ghost" id="btnAddPlayer">+ Thêm</button><span class="muted small">Chạm tên để bật/tắt · thứ tự = thứ tự ngồi</span></div></div>
    <div class="card stack"><h2>Bộ vai ${custom ? '· đã chỉnh' : '· gợi ý'} · ${total}/${n}</h2>
      ${okN ? Object.keys(C.roles).map((r) => `
        <div class="item"><div class="grow"><b>${wwRoleLabel(r)}</b><div class="small muted">${esc(wwRole(r).desc)}</div></div>
          <button class="iconbtn" data-rc="${r}" data-d="-1" ${(counts[r] || 0) > 0 ? '' : 'disabled'}>−</button>
          <b style="min-width:24px;text-align:center;font-size:20px">${counts[r] || 0}</b>
          <button class="iconbtn" data-rc="${r}" data-d="1" ${(counts[r] || 0) < wwRole(r).max && total < n ? '' : 'disabled'}>+</button></div>`).join('')
        + (custom ? '<button class="btn sm ghost" id="btnSuggest">↺ Về bộ vai gợi ý</button>' : '')
      : '<p class="muted">—</p>'}
    </div>
    <div class="card stack"><h2>Thời gian</h2>
      <div><b>Mỗi vai thức dậy (tối đa)</b></div>
      <div class="seg">${C.phaseOptions.map((o) => `<button data-ph="${o}" class="${S.wwPhaseSeconds === o ? 'on' : ''}">${o}s</button>`).join('')}</div>
      <div><b>Thảo luận mỗi ngày</b></div>
      <div class="seg">${C.discussionOptions.map((o) => `<button data-ds="${o}" class="${S.wwDiscussionSeconds === o ? 'on' : ''}">${fmtTime(o)}</button>`).join('')}</div>
    </div>
    <div class="card stack"><h2>Giọng quản trò</h2>
      <div class="item"><div class="grow"><b>Đọc kịch bản bằng giọng nói</b></div>
        <label class="switch"><input type="checkbox" id="swVoice" ${S.voiceOn ? 'checked' : ''}><span></span></label></div>
      <div><b>Tốc độ đọc</b></div>
      ${voiceRateSeg()}
    </div>
    <details class="card"><summary><b>Luật chơi nhanh</b></summary>
      <p class="small">Mỗi người nhận 1 vai bí mật. Ban đêm cả làng nhắm mắt, đặt điện thoại giữa bàn. App gọi từng vai dậy: người đó mở mắt, cầm máy làm hành động rồi đặt lại. Vai đã chết vẫn được gọi để không ai đoán ra.</p>
      <p class="small">Sáng ra app công bố ai đã chết (không lộ vai, cuối ván mới lật bài). Cả làng thảo luận rồi bỏ phiếu treo cổ 1 người hoặc không treo ai. Người chết không được nói nữa.</p>
      <p class="small">Dân thắng khi hết Sói. Sói thắng khi số Sói bằng hoặc nhiều hơn số người còn lại. Sói trắng thắng khi là người cuối cùng. Đôi tình nhân khác phe thắng khi chỉ còn lại hai người.</p>
    </details>
    ${err ? `<p class="center" style="color:var(--warn)">${err}</p>` : ''}
    <button class="btn primary block" id="btnStart" ${err ? 'disabled' : ''}>Chia vai & bắt đầu</button>
  `);
  const re = () => go('wwSetup');
  bindPlayerChips(re);
  $$('[data-rc]').forEach((b) => b.onclick = () => {
    const c = { ...counts }; const r = b.dataset.rc;
    c[r] = Math.max(0, Math.min(wwRole(r).max, (c[r] || 0) + +b.dataset.d));
    const sug = wwSuggested(n);
    const same = Object.keys(C.roles).every((k) => (c[k] || 0) === (sug[k] || 0));
    wwDeckOverride = same ? null : { n, counts: c };
    re();
  });
  const bs = $('#btnSuggest'); if (bs) bs.onclick = () => { wwDeckOverride = null; re(); };
  $$('[data-ph]').forEach((b) => b.onclick = () => { S.wwPhaseSeconds = +b.dataset.ph; save('settings'); re(); });
  $$('[data-ds]').forEach((b) => b.onclick = () => { S.wwDiscussionSeconds = +b.dataset.ds; save('settings'); re(); });
  $('#swVoice').onchange = (e) => { S.voiceOn = e.target.checked; save('settings'); };
  bindVoiceRate();
  $('#btnStart').onclick = wwStart;
};

function wwStart() {
  const players = activePlayers();
  const { counts } = wwDeckCounts(players.length);
  if (wwDeckError(players.length, counts)) { go('wwSetup'); return; }
  const deck = shuffle(Object.keys(WWC().roles).flatMap((r) => Array(counts[r] || 0).fill(r)));
  WW = {
    id: uid(), counts, night: 1, day: 0, phaseName: 'Đêm 1',
    players: players.map((p, i) => ({
      id: p.id, name: p.name, role: deck[i], alive: true, cause: null,
      converted: false, extraLives: deck[i] === 'elder' ? WWC().rules.elderExtraLives : 0, idiotRevealed: false,
    })),
    potions: { heal: true, poison: true }, lastGuard: null, hunterUsed: false, hunterPending: null,
    lovers: null, alphaUsed: false, foxLost: false, powersLost: false,
    acts: null, lastDeaths: [], log: [], winner: null, saved: false, dayLeft: null,
  };
  Wake.on();
  Current.save('ww', 'wwDeal', 0);
  go('wwDeal', 0);
}

/* ---------- Chia vai & xem lại vai ---------- */
function wwSecretHtml(p) {
  const R = wwRole(p.role);
  const team = { village: 'Phe Dân', wolf: 'Phe Sói', white: 'Phe riêng' }[wwRole(p.role).team];
  const lover = WW.lovers && WW.lovers.includes(p.id) ? `<div class="hint">💘 Người yêu của bạn: <b>${esc(wwName(WW.lovers.find((x) => x !== p.id)))}</b></div>` : '';
  const conv = p.converted ? '<div class="hint"><b>🐺 Bạn đã hóa Sói!</b> Giờ bạn thuộc phe Sói và thức dậy cùng bầy Sói.</div>' : '';
  return `<div class="secret"><div style="font-size:64px">${R.emoji}</div><div class="word">${esc(R.name)}</div>
    <div class="hint">${team}</div>${conv}${lover}<div class="hint">${esc(R.desc)}</div></div>`;
}
SCREENS.wwDeal = (idx) => {
  nav.back = confirmQuitGame;
  const p = WW.players[idx]; const next = WW.players[idx + 1];
  render(`
    ${topbar('Xem vai')}
    <div class="pass-to"><div class="label">Người ${idx + 1}/${WW.players.length} · Đưa máy cho</div><div class="who">${esc(p.name)}</div></div>
    <div class="reveal-pad" id="pad"><div class="cover"><span class="big">👆</span>Bấm <b>giữ</b> để xem vai của bạn<br>Thả tay ra là ẩn</div>${wwSecretHtml(p)}</div>
    <button class="btn primary block" id="btnNext" disabled>${next ? `Đã nhớ → đưa máy cho ${esc(next.name)}` : 'Mọi người đã xem → Vào đêm'}</button>
  `);
  bindHold($('#pad'), () => { $('#btnNext').disabled = false; });
  $('#btnNext').onclick = () => {
    if (next) { Current.save('ww', 'wwDeal', idx + 1); go('wwDeal', idx + 1); }
    else { Current.save('ww', 'wwNightReady'); go('wwNightReady'); }
  };
};

// Ai quên vai thì xem lại (chọn tên → bấm giữ)
SCREENS.wwPeek = (pid) => {
  const back = () => go(WW.returnTo || 'wwDay');
  nav.back = pid ? () => go('wwPeek') : back;
  if (!pid) {
    render(`
      ${topbar('Xem lại vai')}
      <p class="muted">Chọn tên của bạn. Những người khác đừng nhìn màn hình.</p>
      <div class="list">${wwAlive().map((p) => `<button class="btn block" data-pk="${p.id}">${esc(p.name)}</button>`).join('')}</div>
      <button class="btn ghost block" id="btnPeekBack">Quay lại</button>
    `);
    $$('[data-pk]').forEach((b) => b.onclick = () => go('wwPeek', b.dataset.pk));
    $('#btnPeekBack').onclick = back;
    return;
  }
  const p = wwP(pid);
  render(`
    ${topbar('Xem lại vai')}
    <div class="pass-to"><div class="label">Vai của</div><div class="who">${esc(p.name)}</div></div>
    <div class="reveal-pad" id="pad"><div class="cover"><span class="big">👆</span>Bấm <b>giữ</b> để xem<br>Thả tay ra là ẩn</div>${wwSecretHtml(p)}</div>
    <button class="btn primary block" id="btnPeekDone">Xong · quay lại ${WW.returnTo === 'wwNightReady' ? 'màn đêm' : 'ban ngày'}</button>
  `);
  bindHold($('#pad'), () => {});
  // Mã nút riêng: không trùng với nút ‹ ở thanh trên (trùng mã thì nút Xong bấm không ăn)
  $('#btnPeekDone').onclick = () => { vibrate(20); toast('Đã ẩn vai'); back(); };
};

/* ---------- Đêm ---------- */
SCREENS.wwNightReady = () => {
  nav.back = confirmQuitGame;
  WW.phaseName = `Đêm ${WW.night}`;
  WW.returnTo = 'wwNightReady';
  Current.save('ww', 'wwNightReady');
  render(`
    ${topbar(`🌙 Đêm ${WW.night}`)}
    <div class="banner neutral"><div class="big">🌙</div><h2>Đặt điện thoại giữa bàn</h2>
      <div class="muted">Cả làng nhắm mắt. Khi app gọi đúng vai của bạn thì mở mắt, cầm máy làm hành động rồi đặt lại.</div></div>
    <div class="card"><h2>Còn sống · ${wwAlive().length}</h2><div class="comp">${wwAlive().map((p) => `<span class="badge">${esc(p.name)}</span>`).join('')}</div></div>
    ${WW.night === 1 ? '<p class="small muted center">🔊 Mở to âm lượng. Không nói chuyện trong đêm.</p>' : ''}
    <button class="btn primary block" id="btnNight" style="min-height:70px;font-size:22px">🌙 Bắt đầu đêm ${WW.night}</button>
    ${WW.night === 1 ? '' : '<button class="btn ghost block" id="btnPeek">👁 Xem lại vai</button>'}
  `);
  $('#btnNight').onclick = () => { Sound.unlock(); go('wwNight'); };
  const pk = $('#btnPeek'); if (pk) pk.onclick = () => go('wwPeek');
};

SCREENS.wwNight = () => {
  const token = { cancel: false };
  onLeave(() => { token.cancel = true; Voice.stop(); });
  nav.back = async () => { if (await ask('Dừng đêm và thoát ván?', 'Thoát', 'bad')) { Current.clear(); Wake.off(); go('home'); } };
  // Chụp lại trạng thái đầu đêm: mở lại app giữa đêm thì làm lại đêm này từ đầu
  const { nightSnap, ...rest } = WW;
  WW.nightSnap = JSON.stringify(rest);
  WW.acts = { guard: null, wolf: null, heal: false, poison: null, white: null };
  Current.save('ww', 'wwNight');
  render(`
    <div class="night">
      <div class="night-top"><div class="night-moon">🌙 <span class="small muted">Đêm ${WW.night}</span></div><div class="timer" id="nTime"></div></div>
      <div class="night-say" id="nSay">Màn đêm buông xuống…</div>
      <div class="night-box" id="nBox"></div>
    </div>
  `);
  wwRunNight(token);
};

async function wwSay(text, token) {
  if (token.cancel) return;
  const el = $('#nSay'); if (el) el.textContent = text;
  await Voice.speak(text);
}
// Đêm nay pha này có diễn ra không, và ai đang giữ vai (còn sống)
function wwPhaseInfo(role) {
  const c = WW.counts; const R = WWC().rules;
  const alive = wwAlive();
  switch (role) {
    case 'cupid': return { on: !!c.cupid && WW.night === 1, holders: alive.filter((p) => p.role === 'cupid') };
    case 'lovers': return { on: !!c.cupid && WW.night === 1, holders: WW.lovers ? alive.filter((p) => WW.lovers.includes(p.id)) : [] };
    case 'wolf': return { on: true, holders: alive.filter(wwIsWolfish) };
    case 'white': return { on: !!c.white && WW.night % R.whiteKillEvery === 0, holders: alive.filter((p) => p.role === 'white') };
    default: return { on: !!c[role], holders: alive.filter((p) => p.role === role) };
  }
}
async function wwRunNight(token) {
  const C = WWC();
  await wwSay(C.script.intro, token);
  await wwWait(2000);
  for (const role of C.nightOrder) {
    if (token.cancel) return;
    const { on, holders } = wwPhaseInfo(role);
    if (!on) continue;
    if (!holders.length && !C.callDeadRoles) continue;
    await wwSay(C.script[role].wake, token);
    if (token.cancel) return;
    if (holders.length) await wwPhase(role, holders, token, D.settings.wwPhaseSeconds);
    else {
      // Vai đã chết: giả vờ như có người đang làm, để không ai đoán ra
      const [a, b] = C.deadRoleSeconds;
      await wwPhase(null, [], token, D.settings.wwPhaseSeconds, (a + Math.random() * (b - a)) * 1000);
    }
    if (token.cancel) return;
    const box = $('#nBox'); if (box) box.innerHTML = '';
    const t = $('#nTime'); if (t) t.textContent = '';
    vibrate(60);
    await wwSay(C.script[role].sleep, token);
    await wwWait(C.pauseBetweenMs);
  }
  if (token.cancel) return;
  WW.lastDeaths = wwResolveNight();
  WW.nightSnap = null;
  Sound.go(); vibrate([100, 60, 100]);
  Current.save('ww', 'wwDawn');
  go('wwDawn');
}

// Một vai thức dậy: hiện giao diện hành động, chờ bấm "Xong" hoặc hết giờ
function wwPhase(role, holders, token, seconds, fakeMs = 0) {
  return new Promise((resolve) => {
    let finished = false;
    const finish = () => { if (!finished) { finished = true; resolve(); } };
    const box = $('#nBox');
    const end = Date.now() + seconds * 1000;
    (async () => {
      while (!finished && Date.now() < end) {
        if (token.cancel) { finish(); return; }
        const t = $('#nTime'); if (t) t.textContent = Math.ceil((end - Date.now()) / 1000) + 's';
        await wwWait(200);
      }
      finish();
    })();
    if (!role) {
      box.innerHTML = '<div class="center muted">Đặt máy xuống và nhắm mắt lại.</div>';
      setTimeout(finish, Math.min(fakeMs, seconds * 1000));
      return;
    }
    wwPhaseUI(role, holders, box, finish);
  });
}

function wwPhaseUI(role, holders, box, finish) {
  const C = WWC(); const R = C.rules; const A = WW.acts;
  const head = `<div class="night-role">${role === 'lovers' ? '💘 Đôi tình nhân' : role === 'wolf' ? '🐺 Bầy Sói' : wwRoleLabel(role)}</div>`;
  const who = holders.map((p) => p.name).join(', ');
  const done = (html) => {
    box.innerHTML = `${head}${html}<button class="btn primary block" id="nDone" style="margin-top:12px">Xong · đặt máy xuống</button>`;
    $('#nDone').onclick = () => { vibrate(20); box.innerHTML = '<div class="center muted">Đặt máy xuống và nhắm mắt lại.</div>'; setTimeout(finish, 800); };
  };
  // Danh sách chọn người: chạm để chọn, rồi bấm xác nhận (tránh bấm nhầm trong bóng tối)
  const pick = (label, list, confirmLabel, cb, { count = 1, extra = '' } = {}) => {
    const sel = [];
    box.innerHTML = `${head}<div class="muted small ww-label">${label}</div>
      <div class="list" style="margin-top:8px">${list.map((p) => `<button class="btn block" data-np="${p.id}">${esc(p.name)}</button>`).join('')}</div>
      <button class="btn primary block" id="nOk" disabled style="margin-top:10px">${confirmLabel}</button>${extra}`;
    const ok = $('#nOk', box);
    $$('[data-np]', box).forEach((b) => b.onclick = () => {
      const id = b.dataset.np; vibrate(20);
      if (sel.includes(id)) sel.splice(sel.indexOf(id), 1);
      else { sel.push(id); if (sel.length > count) sel.shift(); }
      $$('[data-np]', box).forEach((x) => x.classList.toggle('primary', sel.includes(x.dataset.np)));
      ok.disabled = sel.length !== count;
      ok.textContent = sel.length ? `${confirmLabel}: ${sel.map(wwName).join(' & ')}` : confirmLabel;
    });
    ok.onclick = () => { if (sel.length === count) cb(count === 1 ? sel[0] : sel.slice()); };
  };
  const alive = wwAlive();
  // Già làng bị treo cổ → các vai đặc biệt phe Dân mất năng lực (vẫn được gọi dậy cho kín)
  if (WW.powersLost && C.powerRoles.includes(role)) { done('<p>Già làng đã bị dân làng treo cổ: bạn đã <b>mất năng lực</b>.</p>'); return; }
  switch (role) {
    case 'cupid': {
      pick('Chọn 2 người để ghép đôi:', R.cupidSelf ? alive : alive.filter((p) => p.id !== holders[0].id), 'Ghép đôi', (ids) => {
        WW.lovers = ids; wwLog(`💘 Cupid (${who}) ghép đôi ${wwName(ids[0])} & ${wwName(ids[1])}.`);
        done(`<p>Đã ghép đôi <b>${esc(wwName(ids[0]))}</b> 💘 <b>${esc(wwName(ids[1]))}</b>.</p>`);
      }, { count: 2 });
      break;
    }
    case 'lovers': {
      const [a, b] = WW.lovers.map(wwP);
      const cross = wwTeam(a) !== wwTeam(b);
      done(`<div class="night-names">${esc(a.name)} 💘 ${esc(b.name)}</div>
        <p>Hai bạn là một cặp. Một người chết thì người kia chết theo.</p>
        <p>${cross ? '<b>Hai bạn khác phe!</b> Từ giờ hai bạn là phe riêng: thắng khi chỉ còn lại hai người.' : 'Hai bạn cùng phe.'}</p>`);
      break;
    }
    case 'halfwolf': {
      const p = holders[0];
      done(p.converted
        ? `<div class="night-card" style="width:100%">🐺<b>Bạn đã hóa Sói!</b></div><p>Từ giờ bạn thuộc phe Sói. Khi app gọi Sói, hãy mở mắt cùng bầy Sói.</p>`
        : '<p>Bạn vẫn là <b>Dân làng</b> (chưa bị Sói cắn).</p>');
      break;
    }
    case 'guard': {
      const list = alive.filter((p) => (R.guardSelf || p.id !== holders[0].id) && (R.guardSameTwice || p.id !== WW.lastGuard));
      const note = WW.lastGuard && !R.guardSameTwice ? `<div class="small muted" style="margin-top:6px">Đêm trước đã bảo vệ ${esc(wwName(WW.lastGuard))} nên đêm nay không chọn lại được.</div>` : '';
      pick('Chọn người muốn bảo vệ đêm nay:', list, 'Bảo vệ', (id) => {
        A.guard = id; wwLog(`🛡️ Bảo vệ (${who}) bảo vệ ${wwName(id)}.`);
        done(`<p>Đêm nay bạn bảo vệ <b>${esc(wwName(id))}</b>.</p>`);
      }, { extra: note });
      break;
    }
    case 'wolf': {
      const mates = `<p>Bầy Sói: <b>${holders.map((p) => esc(p.name) + (p.role === 'alpha' ? ' 👑' : '')).join(' · ')}</b></p>`;
      if (WW.night === 1 && !R.firstNightKill) {
        wwLog(`🐺 Bầy Sói (${who}) nhận mặt nhau.`);
        done(mates + '<p>Đêm đầu chỉ nhận mặt nhau, chưa cắn ai.</p>');
        break;
      }
      const alpha = holders.find((p) => p.role === 'alpha');
      pick('', alive.filter((p) => !wwIsWolfish(p)), 'Cắn', (id) => {
        const bite = () => {
          A.wolf = id; wwLog(`🐺 Bầy Sói (${who}) cắn ${wwName(id)}.`);
          done(mates + `<p>Đêm nay các bạn cắn <b>${esc(wwName(id))}</b>.</p>`);
        };
        if (!alpha || WW.alphaUsed) { bite(); return; }
        box.innerHTML = `${head}${mates}<p>Cắn <b>${esc(wwName(id))}</b>. Sói đầu đàn có muốn dùng năng lực (1 lần cả ván)?</p>
          <div class="stack"><button class="btn bad block" id="nBite">🩸 Cắn chết</button><button class="btn primary block" id="nTurn">👑 Biến ${esc(wwName(id))} thành Sói</button></div>`;
        $('#nBite', box).onclick = bite;
        $('#nTurn', box).onclick = () => {
          WW.alphaUsed = true; wwP(id).converted = true;
          wwLog(`👑 Sói đầu đàn (${alpha.name}) biến ${wwName(id)} thành Sói.`);
          // Người bị biến được đánh thức ngay để biết mình đã thành Sói
          done(`<div class="night-names">👑 ${esc(wwName(id))} đã thành Sói!</div>
            <p>Chạm nhẹ vai <b>${esc(wwName(id))}</b> để bạn ấy mở mắt xem màn hình.</p>
            <p><b>${esc(wwName(id))}</b> ơi: từ giờ bạn thuộc phe Sói. Bầy Sói: ${holders.map((p) => esc(p.name)).join(' · ')} · ${esc(wwName(id))}.</p>`);
        };
      });
      box.querySelector('.ww-label').innerHTML = mates + 'Thống nhất chọn 1 người để cắn:';
      break;
    }
    case 'white': {
      const me = holders[0];
      const list = alive.filter((p) => wwIsWolfish(p) && p.id !== me.id);
      if (!list.length) { done('<p>Không còn con Sói nào khác.</p>'); break; }
      pick('Chọn 1 con Sói để giết, hoặc bỏ qua:', list, 'Giết', (id) => {
        A.white = id; wwLog(`🤍 Sói trắng (${who}) giết ${wwName(id)}.`);
        done(`<p>Đêm nay bạn giết <b>${esc(wwName(id))}</b>.</p>`);
      }, { extra: '<button class="btn ghost block" id="nSkip" style="margin-top:8px">Không giết ai</button>' });
      $('#nSkip', box).onclick = () => done('<p>Đêm nay bạn không giết ai.</p>');
      break;
    }
    case 'witch': {
      const me = holders[0];
      const victim = A.wolf;
      const poisonStep = () => {
        if (!WW.potions.poison || (A.heal && !R.witchBothSameNight)) {
          done(A.heal ? `<p>Bạn đã cứu <b>${esc(wwName(victim))}</b>.</p>` : `<p>${WW.potions.poison ? '' : 'Bình độc đã dùng hết.'}</p>`);
          return;
        }
        pick('🧪 Dùng bình độc (1 lần cả ván)? Chọn người, hoặc bỏ qua:', alive.filter((p) => p.id !== me.id), 'Đầu độc', (id) => {
          A.poison = id; wwLog(`🧪 Phù thủy (${who}) đầu độc ${wwName(id)}.`);
          done(`<p>${A.heal ? `Đã cứu <b>${esc(wwName(victim))}</b>. ` : ''}Đã đầu độc <b>${esc(wwName(id))}</b>.</p>`);
        }, { extra: '<button class="btn ghost block" id="nSkip" style="margin-top:8px">Không dùng bình độc</button>' });
        $('#nSkip', box).onclick = () => done(A.heal ? `<p>Đã cứu <b>${esc(wwName(victim))}</b>.</p>` : '<p>Đêm nay bạn không dùng bình nào.</p>');
      };
      const status = `<div class="small muted">Bình cứu: ${WW.potions.heal ? 'còn' : 'hết'} · Bình độc: ${WW.potions.poison ? 'còn' : 'hết'}</div>`;
      const canSave = WW.potions.heal && victim && (R.witchSaveSelf || victim !== me.id);
      if (canSave) {
        box.innerHTML = `${head}${status}<p>Đêm nay Sói cắn: <b style="font-size:22px">${esc(wwName(victim))}</b></p>
          <p>Dùng bình cứu?</p><div class="row"><button class="btn good grow" id="nHeal">💚 Cứu</button><button class="btn ghost grow" id="nNoHeal">Không cứu</button></div>`;
        $('#nHeal', box).onclick = () => { A.heal = true; wwLog(`💚 Phù thủy (${who}) cứu ${wwName(victim)}.`); poisonStep(); };
        $('#nNoHeal', box).onclick = poisonStep;
      } else {
        // Hết bình cứu thì không được biết Sói cắn ai
        const info = !WW.potions.heal ? 'Bạn đã dùng bình cứu.' : victim ? `Đêm nay Sói cắn: <b>${esc(wwName(victim))}</b> (bạn không được tự cứu mình)` : 'Đêm nay không ai bị Sói cắn chết.';
        box.innerHTML = `${head}${status}<p>${info}</p><button class="btn primary block" id="nNext">Tiếp</button>`;
        $('#nNext', box).onclick = poisonStep;
      }
      break;
    }
    case 'seer': {
      pick('Chọn người muốn soi:', alive.filter((p) => p.id !== holders[0].id), 'Soi', (id) => {
        const wolf = wwIsWolfish(wwP(id));
        wwLog(`🔮 Tiên tri (${who}) soi ${wwName(id)}: ${wolf ? 'là Sói' : 'không phải Sói'}.`);
        done(`<p><b>${esc(wwName(id))}</b></p><div class="night-card" style="width:100%">${wolf ? '🐺<b>LÀ SÓI</b>' : '🙂<b>Không phải Sói</b>'}</div>`);
      });
      break;
    }
    case 'fox': {
      if (WW.foxLost) { done('<p>Bạn đã <b>mất năng lực</b> (lần trước đánh hơi không thấy Sói).</p>'); break; }
      pick('Chọn 1 người: app cho biết trong người đó và 2 người ngồi hai bên (còn sống) có Sói không.', alive, 'Đánh hơi', (id) => {
        const trio = wwNeighbors(id);
        const found = trio.some(wwIsWolfish);
        const names = trio.map((p) => esc(p.name)).join(' · ');
        if (!found && R.foxLosesPowerOnMiss) WW.foxLost = true;
        wwLog(`🦊 Cáo (${who}) đánh hơi ${trio.map((p) => p.name).join(', ')}: ${found ? 'có Sói' : 'không có Sói'}.`);
        done(`<p>${names}</p><div class="night-card" style="width:100%">${found ? '🐺<b>CÓ SÓI</b>' : '🙂<b>Không có Sói</b>'}</div>
          ${!found && R.foxLosesPowerOnMiss ? '<p class="small muted">Bạn đã mất năng lực từ đêm sau.</p>' : ''}`);
      });
      break;
    }
    default: done('');
  }
}
// Người được chọn và 2 người còn sống ngồi hai bên (theo thứ tự danh sách người chơi, vòng tròn)
function wwNeighbors(id) {
  const alive = wwAlive();
  const i = alive.findIndex((p) => p.id === id);
  const n = alive.length;
  const set = [alive[(i - 1 + n) % n], alive[i], alive[(i + 1) % n]];
  return set.filter((p, k) => set.indexOf(p) === k);
}

/* ---------- Chết, Thợ săn, kiểm tra thắng ---------- */
function wwKill(id, cause) {
  const C = WWC(); const p = wwP(id);
  if (!p || !p.alive) return;
  p.alive = false; p.cause = cause; p.diedAt = WW.phaseName;
  if (p.role === 'hunter' && !WW.hunterUsed && !WW.powersLost && !(cause === 'poison' && !C.rules.hunterShootsWhenPoisoned)) WW.hunterPending = p.id;
  if (p.role === 'elder' && cause === 'vote' && C.rules.elderHangedPenalty) {
    WW.powersLost = true; wwLog('👴 Già làng bị treo cổ: các vai đặc biệt phe Dân mất năng lực.');
  }
  // Người yêu chết theo
  if (WW.lovers && WW.lovers.includes(id)) {
    const other = WW.lovers.find((x) => x !== id);
    if (wwP(other).alive) { wwLog(`💔 ${wwName(other)} chết theo người yêu ${p.name}.`); wwKill(other, 'love'); }
  }
}
function wwResolveNight() {
  const A = WW.acts; const C = WWC();
  const before = new Set(wwAlive().map((p) => p.id));
  WW.lastGuard = A.guard;
  if (A.heal) WW.potions.heal = false;
  if (A.poison) WW.potions.poison = false;
  const kills = [];
  if (A.wolf) {
    const t = wwP(A.wolf);
    if (A.wolf === A.guard || A.heal) wwLog(`✨ ${t.name} bị cắn nhưng được ${A.wolf === A.guard ? 'Bảo vệ' : 'Phù thủy'} cứu.`);
    else if (t.role === 'halfwolf' && !t.converted) { t.converted = true; wwLog(`🌗 Bán sói ${t.name} bị cắn và hóa Sói.`); }
    else if (t.role === 'elder' && t.extraLives > 0 && !WW.powersLost) { t.extraLives -= 1; wwLog(`👴 Già làng ${t.name} bị cắn nhưng vẫn sống (còn ${t.extraLives} mạng dự phòng).`); }
    else kills.push([A.wolf, 'wolf']);
  }
  if (A.white) kills.push([A.white, 'white']);
  if (A.poison) kills.push([A.poison, 'poison']);
  kills.forEach(([id, cause]) => wwKill(id, cause));
  return WW.players.filter((p) => before.has(p.id) && !p.alive).map((p) => ({ id: p.id, cause: p.cause }));
}
const wwCrossLovers = () => {
  if (!WW.lovers) return false;
  const [a, b] = WW.lovers.map(wwP);
  return wwTeam(a) !== wwTeam(b);
};
function wwWinner() {
  const alive = wwAlive();
  if (!alive.length) return 'nobody';
  const loversAlive = WW.lovers && WW.lovers.every((id) => wwP(id).alive);
  if (loversAlive && wwCrossLovers() && alive.length === 2) return 'lovers';
  const wolfish = alive.filter(wwIsWolfish);
  if (!wolfish.length) return 'village';
  const whiteAlive = alive.some((p) => wwTeam(p) === 'white');
  if (whiteAlive && alive.length === 1) return 'white';
  // Chỉ còn Sói (kể cả Sói trắng): Sói thường thắng, Sói trắng thua
  if (wolfish.length === alive.length) return 'wolf';
  const wolves = alive.filter((p) => wwTeam(p) === 'wolf').length;
  if (!whiteAlive && !(loversAlive && wwCrossLovers()) && wolves >= alive.length - wolves) return 'wolf';
  return null;
}
// Danh sách người thắng theo phe thắng
function wwWinners(team) {
  const cross = wwCrossLovers();
  const inLove = (p) => cross && WW.lovers.includes(p.id);
  if (team === 'lovers') return WW.players.filter((p) => WW.lovers.includes(p.id) || p.role === 'cupid');
  if (team === 'nobody') return [];
  return WW.players.filter((p) => wwTeam(p) === team && !inLove(p));
}
// Sau khi có người chết: Thợ săn bắn (nếu có) → kiểm tra thắng → sang bước tiếp
function wwAfterDeaths(next) {
  if (WW.hunterPending) { WW.afterHunter = next; Current.save('ww', 'wwHunter'); go('wwHunter'); return; }
  const w = wwWinner();
  if (w) { WW.winner = w; Current.save('ww', 'wwResult'); go('wwResult'); return; }
  if (next === 'day') { WW.day = WW.night; WW.dayLeft = null; Current.save('ww', 'wwDay'); go('wwDay'); }
  else { WW.night += 1; go('wwNightReady'); }
}
const wwCauseText = { wolf: 'chết trong đêm', poison: 'chết trong đêm', white: 'chết trong đêm', vote: 'bị treo cổ', hunter: 'bị Thợ săn bắn', love: 'chết theo người yêu' };
// showLove: chỉ ban ngày mới nói rõ "chết theo người yêu" (ban đêm chỉ công bố tên, không lộ đôi tình nhân)
const wwDeathLine = (p, showLove = true) => `<div class="item"><div style="font-size:26px">💀</div><div class="grow"><b style="font-size:20px">${esc(p.name)}</b>
  ${p.cause === 'love' && showLove ? '<div class="small muted">💔 chết theo người yêu</div>' : ''}
  ${WWC().rules.revealRoleOnDeath ? `<div class="small muted">là ${wwRoleLabel(p.role)}</div>` : ''}</div></div>`;

/* ---------- Sáng: công bố ---------- */
SCREENS.wwDawn = () => {
  nav.back = confirmQuitGame;
  const C = WWC();
  const dead = WW.lastDeaths.map((d) => wwP(d.id));
  WW.phaseName = `Ngày ${WW.night}`;
  render(`
    ${topbar(`☀️ Sáng ngày ${WW.night}`)}
    <div class="banner ${dead.length ? 'spy' : 'civ'}"><div class="big">${dead.length ? '🪦' : '🌤'}</div>
      <h2>${dead.length ? `${dead.length} người đã chết` : 'Đêm bình yên'}</h2><div class="small">${dead.length ? 'Đêm qua có người đã ra đi' : 'Không ai chết cả'}</div></div>
    ${dead.length ? `<div class="list">${dead.map((p) => wwDeathLine(p, false)).join('')}</div>` : ''}
    <button class="btn primary block" id="btnNext">Tiếp tục</button>
  `);
  const names = dead.map((p) => p.name + (C.rules.revealRoleOnDeath ? ', là ' + wwRole(p.role).name : '')).join('. ');
  Voice.speak(`${C.script.dawn} ${dead.length ? C.script.deaths + ' ' + names + '.' : C.script.noDeath}`);
  $('#btnNext').onclick = () => { Voice.stop(); wwAfterDeaths('day'); };
};

SCREENS.wwHunter = () => {
  nav.back = confirmQuitGame;
  const h = wwP(WW.hunterPending);
  render(`
    ${topbar('🏹 Thợ săn')}
    <div class="banner spy"><div class="big">🏹</div><h2>${esc(h.name)} là Thợ săn!</h2><div class="small">Trước khi chết được bắn 1 người</div></div>
    <p class="muted">Thợ săn chọn người để bắn:</p>
    <div class="list">${wwAlive().map((p) => `<button class="btn block" data-shoot="${p.id}">${esc(p.name)}</button>`).join('')}</div>
    <button class="btn ghost block" id="btnNoShoot">Không bắn ai</button>
  `);
  Voice.speak(WWC().script.hunter);
  const after = () => { WW.hunterUsed = true; WW.hunterPending = null; wwAfterDeaths(WW.afterHunter); };
  $$('[data-shoot]').forEach((b) => b.onclick = async () => {
    const t = wwP(b.dataset.shoot);
    if (!await ask(`Thợ săn bắn <b>${esc(t.name)}</b>?`, 'Bắn', 'bad')) return;
    WW.hunterUsed = true; WW.hunterPending = null;
    const before = new Set(wwAlive().map((p) => p.id));
    wwKill(t.id, 'hunter'); wwLog(`🏹 Thợ săn (${h.name}) bắn ${t.name}.`);
    const died = WW.players.filter((p) => before.has(p.id) && !p.alive);
    Sound.end(); vibrate([200, 80, 200]);
    await tell(died.map((p) => `💥 <b>${esc(p.name)}</b> ${p.cause === 'love' ? 'chết theo người yêu' : 'bị bắn chết'}${WWC().rules.revealRoleOnDeath ? ` (${wwRoleLabel(p.role)})` : ''}.`).join('\n'));
    after();
  });
  $('#btnNoShoot').onclick = after;
};

/* ---------- Ngày: thảo luận & bỏ phiếu ---------- */
SCREENS.wwDay = () => {
  nav.back = confirmQuitGame;
  WW.returnTo = 'wwDay';
  // Rời màn (vd. mở Xem lại vai) thì đồng hồ vẫn chạy tiếp; quay về thấy đúng thời gian còn lại
  const wasRunning = !!WW.dayEndAt;
  if (wasRunning) WW.dayLeft = Math.max(0, Math.ceil((WW.dayEndAt - Date.now()) / 1000));
  const secs = WW.dayLeft ?? D.settings.wwDiscussionSeconds;
  const dead = WW.players.filter((p) => !p.alive);
  const noVote = wwAlive().filter((p) => p.idiotRevealed);
  render(`
    ${topbar(`☀️ Ngày ${WW.day}`)}
    <div class="card"><h2>Còn sống · ${wwAlive().length}</h2><div class="comp">${wwAlive().map((p) => `<span class="badge">${esc(p.name)}${p.idiotRevealed ? ' 🤪' : ''}</span>`).join('')}</div>
      ${dead.length ? `<div class="small muted" style="margin-top:10px">💀 ${dead.map((p) => esc(p.name) + (WWC().rules.revealRoleOnDeath ? ` (${wwRole(p.role).name})` : '')).join(' · ')}</div>` : ''}
      ${WW.powersLost ? '<div class="small" style="margin-top:8px;color:var(--warn)">👴 Già làng đã bị treo cổ: vai đặc biệt phe Dân mất năng lực.</div>' : ''}
      ${noVote.length ? `<div class="small muted" style="margin-top:6px">🤪 Không được bỏ phiếu: ${noVote.map((p) => esc(p.name)).join(', ')}</div>` : ''}</div>
    <div class="card stack">
      <div class="timer" id="dTime">${fmtTime(secs)}</div>
      <div class="row"><button class="btn primary grow" id="tStart">▶ ${WW.dayLeft != null ? 'Tiếp tục' : 'Bắt đầu thảo luận'}</button><button class="btn ghost" id="tAdd">+1 phút</button></div>
    </div>
    <button class="btn primary block" id="btnVote" style="min-height:64px">🗳 Bỏ phiếu treo cổ</button>
    <div class="row"><button class="btn ghost grow" id="btnPeek">👁 Xem lại vai</button><button class="btn ghost grow" id="btnLog">📜 Ai đã chết</button></div>
    <button class="btn ghost block" id="btnQuit">Hủy ván</button>
  `);
  const timeEl = $('#dTime'); const startBtn = $('#tStart');
  const timer = new Countdown(secs, {
    onTick: (s) => { timeEl.textContent = fmtTime(s); timeEl.className = timerClass(s); WW.dayLeft = s; },
    onEnd: () => { startBtn.textContent = '⏰ Hết giờ'; startBtn.disabled = true; WW.dayLeft = 0; WW.dayEndAt = null; Voice.speak(WWC().script.vote); },
  });
  const mark = () => { WW.dayEndAt = timer.running ? Date.now() + timer.seconds * 1000 : null; };
  if (secs <= 0) {
    startBtn.textContent = '⏰ Hết giờ'; startBtn.disabled = true; WW.dayEndAt = null;
    if (wasRunning) Voice.speak(WWC().script.vote);
  } else if (wasRunning) { timer.start(); startBtn.textContent = '⏸ Tạm dừng'; }
  onLeave(() => { WW.dayLeft = timer.seconds; mark(); timer.stop(); });
  startBtn.onclick = () => {
    if (timer.running) { timer.pause(); startBtn.textContent = '▶ Tiếp tục'; }
    else { timer.start(); startBtn.textContent = '⏸ Tạm dừng'; }
    mark();
  };
  timeEl.onclick = () => { if (!startBtn.disabled) startBtn.click(); };
  $('#tAdd').onclick = () => { timer.add(60); startBtn.disabled = false; if (!timer.running) startBtn.textContent = '▶ Tiếp tục'; mark(); };
  $('#btnVote').onclick = () => { timer.stop(); WW.dayEndAt = null; Current.save('ww', 'wwVote'); go('wwVote'); };
  $('#btnPeek').onclick = () => go('wwPeek');
  // Chỉ thông tin công khai: ai đã chết, lúc nào, vì sao (không lộ vai, không lộ hành động đêm)
  // Chết theo người yêu trong đêm thì chỉ ghi "chết trong đêm"
  const publicCause = (p) => (p.cause === 'love' && p.diedAt.startsWith('Đêm') ? 'chết trong đêm' : wwCauseText[p.cause]);
  $('#btnLog').onclick = () => tell(WW.players.filter((p) => !p.alive).map((p) => `💀 ${esc(p.name)} · ${p.diedAt} · ${publicCause(p)}`).join('\n') || 'Chưa ai chết.');
  $('#btnQuit').onclick = confirmQuitGame;
};

SCREENS.wwVote = () => {
  nav.back = () => go('wwDay');
  const noVote = wwAlive().filter((p) => p.idiotRevealed);
  render(`
    ${topbar(`🗳 Bỏ phiếu · Ngày ${WW.day}`)}
    <p class="muted">Người còn sống giơ tay bỏ phiếu. Người nhiều phiếu nhất bị treo cổ; hòa phiếu thì không treo ai. Chạm vào tên người bị treo:</p>
    ${noVote.length ? `<p class="small" style="color:var(--warn)">🤪 ${noVote.map((p) => esc(p.name)).join(', ')} không được bỏ phiếu.</p>` : ''}
    <div class="list">${wwAlive().map((p) => `<button class="btn block" data-hang="${p.id}" style="justify-content:flex-start">${esc(p.name)}</button>`).join('')}</div>
    <button class="btn ghost block" id="btnNoHang">Không treo ai (hòa phiếu / bỏ qua)</button>
  `);
  $$('[data-hang]').forEach((b) => b.onclick = async () => {
    const p = wwP(b.dataset.hang);
    if (!await ask(`Treo cổ <b>${esc(p.name)}</b>?`, 'Treo cổ', 'bad')) return;
    // Thằng ngốc bị treo lần đầu: lộ vai, không chết, mất quyền bỏ phiếu
    if (p.role === 'idiot' && !p.idiotRevealed && WWC().rules.idiotSurvivesHanging) {
      p.idiotRevealed = true; wwLog(`🤪 ${p.name} bị treo cổ nhưng là Thằng ngốc: không chết, mất quyền bỏ phiếu.`);
      WW.lastHanged = { id: p.id, idiot: true, died: [] };
    } else {
      const before = new Set(wwAlive().map((x) => x.id));
      wwKill(p.id, 'vote'); wwLog(`⚖️ Cả làng treo cổ ${p.name} (${wwRole(p.role).name}).`);
      WW.lastHanged = { id: p.id, idiot: false, died: WW.players.filter((x) => before.has(x.id) && !x.alive && x.id !== p.id).map((x) => x.id) };
    }
    Sound.end(); vibrate([200, 80, 200]);
    Current.save('ww', 'wwHanged'); go('wwHanged');
  });
  $('#btnNoHang').onclick = async () => {
    if (!await ask('Hôm nay không treo cổ ai?', 'Đồng ý')) return;
    wwLog('⚖️ Không ai bị treo cổ.');
    wwAfterDeaths('night');
  };
};

SCREENS.wwHanged = () => {
  nav.back = confirmQuitGame;
  const H = WW.lastHanged; const p = wwP(H.id); const reveal = WWC().rules.revealRoleOnDeath;
  const others = H.died.map(wwP);
  const elder = !H.idiot && p.role === 'elder' && WW.powersLost;
  render(`
    ${topbar('⚖️ Treo cổ')}
    ${H.idiot
      ? `<div class="banner neutral"><div class="big">🤪</div><h2>${esc(p.name)} là Thằng ngốc!</h2><div class="small">Không chết, nhưng từ giờ mất quyền bỏ phiếu</div></div>`
      : `<div class="banner spy"><div class="big">🪢</div><h2>${esc(p.name)} bị treo cổ</h2>
          ${reveal || elder ? `<div style="font-size:20px;margin-top:6px">${wwRoleLabel(p.role)}</div>` : ''}</div>`}
    ${elder ? '<div class="card" style="color:var(--warn)">👴 Già làng bị chính dân làng treo cổ: các vai đặc biệt phe Dân mất hết năng lực!</div>' : ''}
    ${others.length ? `<div class="list">${others.map(wwDeathLine).join('')}</div>` : ''}
    <button class="btn primary block" id="btnNext">Tiếp tục</button>
  `);
  Voice.speak(H.idiot ? `${p.name} là Thằng ngốc, không chết, nhưng mất quyền bỏ phiếu.`
    : `${p.name} bị treo cổ${reveal ? ', là ' + wwRole(p.role).name : ''}.${elder ? ' Già làng đã bị treo cổ, các vai đặc biệt mất hết năng lực.' : ''}${others.length ? ' ' + others.map((x) => x.name).join(', ') + ' chết theo người yêu.' : ''}`);
  $('#btnNext').onclick = () => { Voice.stop(); wwAfterDeaths('night'); };
};

/* ---------- Kết quả ---------- */
SCREENS.wwResult = () => {
  nav.back = () => go('home');
  const C = WWC();
  const team = WW.winner;
  const winners = wwWinners(team);
  const pts = {};
  winners.forEach((p) => { pts[p.id] = C.points.win + (p.alive ? C.points.survive : 0); });
  const T = {
    village: { t: 'Phe Dân làng thắng!', e: '🎉', cls: 'civ', say: C.script.villageWins },
    wolf: { t: 'Phe Sói thắng!', e: '🐺', cls: 'spy', say: C.script.wolfWins },
    white: { t: 'Sói trắng thắng!', e: '🤍', cls: 'neutral', say: C.script.whiteWins },
    lovers: { t: 'Đôi tình nhân thắng!', e: '💘', cls: 'neutral', say: C.script.loversWins },
    nobody: { t: 'Không ai thắng', e: '😵', cls: 'neutral', say: C.script.nobodyWins },
  }[team];
  if (!WW.saved) {
    WW.saved = true;
    addHistory({
      game: 'werewolf', title: `Ma Sói · ${T.t.replace('!', '')}`,
      detail: `${WW.players.length} người · ${WW.night} đêm · Sói: ${WW.players.filter((p) => wwRole(p.role).team !== 'village').map((p) => p.name).join(', ')}`,
      players: WW.players.map((p) => ({ id: p.id, name: p.name })), points: pts, winners: winners.map((p) => p.id),
    });
    Current.clear(); Wake.off(); Sound.go(); vibrate([100, 60, 100]);
    Voice.speak(T.say);
  }
  const groups = [];
  WW.log.forEach((l) => { const g = groups[groups.length - 1]; if (g && g.when === l.when) g.items.push(l.s); else groups.push({ when: l.when, items: [l.s] }); });
  render(`
    ${topbar('Kết quả')}
    <div class="banner ${T.cls}"><div class="big">${T.e}</div><h2>${T.t}</h2><div class="small">Sau ${WW.night} đêm</div></div>
    <div class="card"><table class="score"><tr><th>Người chơi</th><th>Vai</th><th class="num">Điểm</th></tr>
      ${WW.players.map((p) => `<tr class="${pts[p.id] ? 'top' : ''}"><td>${p.alive ? '' : '💀 '}${esc(p.name)}${WW.lovers && WW.lovers.includes(p.id) ? ' 💘' : ''}${p.alive ? '' : `<div class="small muted">${p.diedAt} · ${wwCauseText[p.cause]}</div>`}</td>
        <td>${wwRoleNow(p)}</td><td class="num">${pts[p.id] ? '+' + pts[p.id] : 0}</td></tr>`).join('')}
    </table></div>
    <div class="card"><h2>Diễn biến</h2><div class="stack small">${groups.map((g) => `<div><b>${g.when}</b>${g.items.map((s) => `<div>${esc(s)}</div>`).join('')}</div>`).join('') || '<div class="muted">—</div>'}</div></div>
    <button class="btn primary block" id="btnAgain">🔁 Ván mới (cùng người)</button>
    <div class="row"><button class="btn ghost grow" id="btnSetup">Đổi người/bộ vai</button><button class="btn ghost grow" id="btnBoard">🏆 Bảng điểm</button></div>
    <button class="btn ghost block" id="btnHome">Trang chủ</button>
  `);
  $('#btnAgain').onclick = wwStart;
  $('#btnSetup').onclick = () => go('wwSetup');
  $('#btnBoard').onclick = () => go('history');
  $('#btnHome').onclick = () => go('home');
};
