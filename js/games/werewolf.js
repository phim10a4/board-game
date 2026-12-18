'use strict';
/* =====================================================================
 *  MA SÓI ĐẦY ĐỦ — nhiều đêm, app làm quản trò (đọc kịch bản bằng giọng nói)
 *  Luật & tham số: CONFIG.werewolf (js/config.js)
 *
 *  Diễn biến: chia vai (bấm giữ để xem) → [Đêm: app gọi từng vai dậy cầm máy
 *  → Sáng: công bố người chết → Ngày: thảo luận, bỏ phiếu treo cổ] lặp lại
 *  cho đến khi hết Sói (Dân thắng) hoặc Sói bằng/nhiều hơn số còn lại (Sói thắng).
 * ===================================================================== */
let WW = null;               // trạng thái ván
let wwDeckOverride = null;   // bộ vai tự chỉnh { n, counts }

const WWC = () => CONFIG.werewolf;
const wwRole = (r) => WWC().roles[r];
const wwRoleLabel = (r) => `${wwRole(r).emoji} ${wwRole(r).name}`;
const wwP = (id) => WW.players.find((p) => p.id === id);
const wwName = (id) => (wwP(id) || {}).name || '?';
const wwAlive = () => WW.players.filter((p) => p.alive);
const wwIsWolf = (p) => wwRole(p.role).team === 'wolf';
const wwWait = (ms) => new Promise((r) => setTimeout(r, ms));
const wwLog = (s) => WW.log.push({ when: WW.phaseName, s });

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
  if (!c.wolf) return 'Cần ít nhất 1 Sói.';
  if (c.wolf >= n - c.wolf) return 'Số Sói phải ít hơn số người phe Dân.';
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
      <div class="row" style="margin-top:10px"><button class="btn sm ghost" id="btnAddPlayer">+ Thêm</button><span class="muted small">Chạm tên để bật/tắt</span></div></div>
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
      <p class="small">Mỗi người nhận 1 vai bí mật. Ban đêm, cả làng nhắm mắt, đặt điện thoại giữa bàn. App gọi từng vai dậy: người đó mở mắt, cầm máy làm hành động rồi đặt lại.</p>
      <p class="small">Thứ tự đêm: ${C.nightOrder.map(wwRoleLabel).join(' → ')}. Người bị Sói cắn sẽ chết, trừ khi được Bảo vệ hoặc Phù thủy cứu.</p>
      <p class="small">Sáng ra app công bố ai đã chết${C.rules.revealRoleOnDeath ? ' (lộ vai)' : ''}. Cả làng thảo luận rồi bỏ phiếu treo cổ 1 người (hoặc không treo ai). Người chết không được nói nữa.</p>
      <p class="small">Dân thắng khi hết Sói. Sói thắng khi số Sói bằng hoặc nhiều hơn số người còn lại.</p>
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
    players: players.map((p, i) => ({ id: p.id, name: p.name, role: deck[i], alive: true, cause: null })),
    potions: { heal: true, poison: true }, lastGuard: null, hunterUsed: false, hunterPending: null,
    acts: null, lastDeaths: [], log: [], winner: null, saved: false,
  };
  Wake.on();
  Current.save('ww', 'wwDeal', 0);
  go('wwDeal', 0);
}

/* ---------- Chia vai ---------- */
function wwSecretHtml(p) {
  const R = wwRole(p.role);
  return `<div class="secret"><div style="font-size:64px">${R.emoji}</div><div class="word">${esc(R.name)}</div>
    <div class="hint">${R.team === 'wolf' ? 'Phe Sói' : 'Phe Dân'}</div><div class="hint">${esc(R.desc)}</div></div>`;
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
  nav.back = () => go(WW.returnTo || 'wwDay');
  if (!pid) {
    render(`
      ${topbar('Xem lại vai')}
      <p class="muted">Chọn tên của bạn. Những người khác đừng nhìn màn hình.</p>
      <div class="list">${WW.players.map((p) => `<button class="btn block" data-pk="${p.id}" ${p.alive ? '' : 'disabled'}>${esc(p.name)}${p.alive ? '' : ' 💀'}</button>`).join('')}</div>
    `);
    $$('[data-pk]').forEach((b) => b.onclick = () => go('wwPeek', b.dataset.pk));
    return;
  }
  const p = wwP(pid);
  render(`
    ${topbar('Xem lại vai')}
    <div class="pass-to"><div class="label">Vai của</div><div class="who">${esc(p.name)}</div></div>
    <div class="reveal-pad" id="pad"><div class="cover"><span class="big">👆</span>Bấm <b>giữ</b> để xem<br>Thả tay ra là ẩn</div>${wwSecretHtml(p)}</div>
    <button class="btn primary block" id="btnBack">Xong</button>
  `);
  bindHold($('#pad'), () => {});
  $('#btnBack').onclick = () => go(WW.returnTo || 'wwDay');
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
  WW.acts = { guard: null, wolf: null, heal: false, poison: null };
  WW.logMark = WW.log.length;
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
async function wwRunNight(token) {
  const C = WWC();
  await wwSay(C.script.intro, token);
  await wwWait(2000);
  for (const role of C.nightOrder) {
    if (token.cancel) return;
    if (!WW.counts[role]) continue;
    const holders = WW.players.filter((p) => p.role === role && p.alive);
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
  const R = WWC().rules; const A = WW.acts;
  const head = `<div class="night-role">${wwRoleLabel(role)}</div>`;
  const who = holders.map((p) => p.name).join(', ');
  const done = (html) => {
    box.innerHTML = `${head}${html}<button class="btn primary block" id="nDone" style="margin-top:12px">Xong · đặt máy xuống</button>`;
    $('#nDone').onclick = () => { box.innerHTML = '<div class="center muted">Đặt máy xuống và nhắm mắt lại.</div>'; setTimeout(finish, 800); };
  };
  // Danh sách chọn 1 người, bấm 2 lần (chọn rồi xác nhận) để tránh bấm nhầm trong bóng tối
  const pick = (label, list, confirmLabel, cb, extra = '') => {
    let sel = null;
    box.innerHTML = `${head}<div class="muted small">${label}</div>
      <div class="list" style="margin-top:8px">${list.map((p) => `<button class="btn block" data-np="${p.id}">${esc(p.name)}</button>`).join('')}</div>
      <button class="btn primary block" id="nOk" disabled style="margin-top:10px">${confirmLabel}</button>${extra}`;
    $$('[data-np]', box).forEach((b) => b.onclick = () => {
      sel = b.dataset.np; vibrate(30);
      $$('[data-np]', box).forEach((x) => x.classList.toggle('primary', x === b));
      $('#nOk', box).disabled = false; $('#nOk', box).textContent = `${confirmLabel}: ${wwName(sel)}`;
    });
    $('#nOk', box).onclick = () => { if (sel) cb(sel); };
  };
  const alive = wwAlive();
  switch (role) {
    case 'guard': {
      const list = alive.filter((p) => (R.guardSelf || p.id !== holders[0].id) && (R.guardSameTwice || p.id !== WW.lastGuard));
      const note = WW.lastGuard && !R.guardSameTwice ? `<div class="small muted" style="margin-top:6px">Đêm trước đã bảo vệ ${esc(wwName(WW.lastGuard))} nên đêm nay không chọn lại được.</div>` : '';
      pick('Chọn người muốn bảo vệ đêm nay:', list, 'Bảo vệ', (id) => {
        A.guard = id; wwLog(`🛡️ Bảo vệ (${who}) bảo vệ ${wwName(id)}.`);
        done(`<p>Đêm nay bạn bảo vệ <b>${esc(wwName(id))}</b>.</p>`);
      }, note);
      break;
    }
    case 'wolf': {
      const mates = `<p>Đồng bọn: <b>${holders.map((p) => esc(p.name)).join(' · ')}</b></p>`;
      if (WW.night === 1 && !R.firstNightKill) {
        wwLog(`🐺 Các Sói (${who}) nhận mặt nhau.`);
        done(mates + '<p>Đêm đầu chỉ nhận mặt nhau, chưa cắn ai.</p>');
        break;
      }
      pick('', alive.filter((p) => !wwIsWolf(p)), 'Cắn', (id) => {
        A.wolf = id; wwLog(`🐺 Sói (${who}) cắn ${wwName(id)}.`);
        done(mates + `<p>Đêm nay các bạn cắn <b>${esc(wwName(id))}</b>.</p>`);
      });
      box.querySelector('.muted.small').innerHTML = mates + 'Thống nhất chọn 1 người để cắn:';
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
        }, '<button class="btn ghost block" id="nSkip" style="margin-top:8px">Không dùng bình độc</button>');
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
        const info = !WW.potions.heal ? 'Bạn đã dùng bình cứu.' : victim ? `Đêm nay Sói cắn: <b>${esc(wwName(victim))}</b> (bạn không được tự cứu mình)` : 'Đêm nay Sói không cắn ai.';
        box.innerHTML = `${head}${status}<p>${info}</p>
          <button class="btn primary block" id="nNext">Tiếp</button>`;
        $('#nNext', box).onclick = poisonStep;
      }
      break;
    }
    case 'seer': {
      pick('Chọn người muốn soi:', alive.filter((p) => p.id !== holders[0].id), 'Soi', (id) => {
        const wolf = wwIsWolf(wwP(id));
        wwLog(`🔮 Tiên tri (${who}) soi ${wwName(id)}: ${wolf ? 'là Sói' : 'không phải Sói'}.`);
        done(`<p><b>${esc(wwName(id))}</b></p><div class="night-card" style="width:100%">${wolf ? '🐺<b>LÀ SÓI</b>' : '🙂<b>Không phải Sói</b>'}</div>`);
      });
      break;
    }
    default: done('');
  }
}

/* ---------- Chết, Thợ săn, kiểm tra thắng ---------- */
function wwKill(id, cause) {
  const p = wwP(id); if (!p || !p.alive) return;
  p.alive = false; p.cause = cause; p.diedAt = WW.phaseName;
  if (p.role === 'hunter' && !WW.hunterUsed && !(cause === 'poison' && !WWC().rules.hunterShootsWhenPoisoned)) WW.hunterPending = p.id;
}
function wwResolveNight() {
  const A = WW.acts; const deaths = [];
  WW.lastGuard = A.guard;
  if (A.heal) WW.potions.heal = false;
  if (A.poison) WW.potions.poison = false;
  if (A.wolf && A.wolf !== A.guard && !A.heal) deaths.push({ id: A.wolf, cause: 'wolf' });
  if (A.wolf && (A.wolf === A.guard || A.heal)) wwLog(`✨ ${wwName(A.wolf)} bị cắn nhưng được ${A.wolf === A.guard ? 'Bảo vệ' : 'Phù thủy'} cứu.`);
  if (A.poison && !deaths.some((d) => d.id === A.poison)) deaths.push({ id: A.poison, cause: 'poison' });
  deaths.forEach((d) => wwKill(d.id, d.cause));
  return deaths;
}
function wwWinner() {
  const alive = wwAlive();
  const wolves = alive.filter(wwIsWolf).length;
  if (!wolves) return 'village';
  if (wolves >= alive.length - wolves) return 'wolf';
  return null;
}
// Sau khi có người chết: Thợ săn bắn (nếu có) → kiểm tra thắng → sang bước tiếp
function wwAfterDeaths(next) {
  if (WW.hunterPending) { WW.afterHunter = next; Current.save('ww', 'wwHunter'); go('wwHunter'); return; }
  const w = wwWinner();
  if (w) { WW.winner = w; Current.save('ww', 'wwResult'); go('wwResult'); return; }
  if (next === 'day') { WW.day = WW.night; Current.save('ww', 'wwDay'); go('wwDay'); }
  else { WW.night += 1; go('wwNightReady'); }
}
const wwDeathLine = (p) => `<div class="item"><div style="font-size:26px">💀</div><div class="grow"><b style="font-size:20px">${esc(p.name)}</b>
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
    ${dead.length ? `<div class="list">${dead.map(wwDeathLine).join('')}</div>` : ''}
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
    wwKill(t.id, 'hunter'); wwLog(`🏹 Thợ săn (${h.name}) bắn ${t.name}.`);
    Sound.end(); vibrate([200, 80, 200]);
    await tell(`💥 <b>${esc(t.name)}</b> bị bắn chết${WWC().rules.revealRoleOnDeath ? ` — là ${wwRoleLabel(t.role)}` : ''}.`);
    after();
  });
  $('#btnNoShoot').onclick = after;
};

/* ---------- Ngày: thảo luận & bỏ phiếu ---------- */
SCREENS.wwDay = () => {
  nav.back = confirmQuitGame;
  WW.returnTo = 'wwDay';
  const secs = D.settings.wwDiscussionSeconds;
  const dead = WW.players.filter((p) => !p.alive);
  render(`
    ${topbar(`☀️ Ngày ${WW.day}`)}
    <div class="card"><h2>Còn sống · ${wwAlive().length}</h2><div class="comp">${wwAlive().map((p) => `<span class="badge">${esc(p.name)}</span>`).join('')}</div>
      ${dead.length ? `<div class="small muted" style="margin-top:10px">💀 ${dead.map((p) => esc(p.name) + (WWC().rules.revealRoleOnDeath ? ` (${wwRole(p.role).name})` : '')).join(' · ')}</div>` : ''}</div>
    <div class="card stack">
      <div class="timer" id="dTime">${fmtTime(secs)}</div>
      <div class="row"><button class="btn primary grow" id="tStart">▶ Bắt đầu thảo luận</button><button class="btn ghost" id="tAdd">+1 phút</button></div>
    </div>
    <button class="btn primary block" id="btnVote" style="min-height:64px">🗳 Bỏ phiếu treo cổ</button>
    <div class="row"><button class="btn ghost grow" id="btnPeek">👁 Xem lại vai</button><button class="btn ghost grow" id="btnLog">📜 Diễn biến</button></div>
    <button class="btn ghost block" id="btnQuit">Hủy ván</button>
  `);
  const timeEl = $('#dTime'); const startBtn = $('#tStart');
  const timer = new Countdown(secs, {
    onTick: (s) => { timeEl.textContent = fmtTime(s); timeEl.className = timerClass(s); },
    onEnd: () => { startBtn.textContent = '⏰ Hết giờ'; startBtn.disabled = true; Voice.speak(WWC().script.vote); },
  });
  onLeave(() => timer.stop());
  startBtn.onclick = () => {
    if (timer.running) { timer.pause(); startBtn.textContent = '▶ Tiếp tục'; }
    else { timer.start(); startBtn.textContent = '⏸ Tạm dừng'; }
  };
  timeEl.onclick = () => startBtn.click();
  $('#tAdd').onclick = () => { timer.add(60); startBtn.disabled = false; if (!timer.running) startBtn.textContent = '▶ Tiếp tục'; };
  $('#btnVote').onclick = () => { timer.stop(); Current.save('ww', 'wwVote'); go('wwVote'); };
  $('#btnPeek').onclick = () => go('wwPeek');
  // Diễn biến công khai: chỉ ai đã chết, không lộ hành động ban đêm
  $('#btnLog').onclick = () => tell(WW.players.filter((p) => !p.alive).map((p) => `💀 ${esc(p.name)} · ${p.diedAt} · ${({ wolf: 'chết trong đêm', poison: 'chết trong đêm', vote: 'bị treo cổ', hunter: 'bị Thợ săn bắn' })[p.cause]}`).join('\n') || 'Chưa ai chết.');
  $('#btnQuit').onclick = confirmQuitGame;
};

SCREENS.wwVote = () => {
  nav.back = () => go('wwDay');
  render(`
    ${topbar(`🗳 Bỏ phiếu · Ngày ${WW.day}`)}
    <p class="muted">Chỉ người còn sống được bỏ phiếu. Người nhiều phiếu nhất bị treo cổ; hòa phiếu thì không treo ai. Chạm vào tên người bị treo:</p>
    <div class="list">${wwAlive().map((p) => `<button class="btn block" data-hang="${p.id}" style="justify-content:flex-start">${esc(p.name)}</button>`).join('')}</div>
    <button class="btn ghost block" id="btnNoHang">Không treo ai (hòa phiếu / bỏ qua)</button>
  `);
  $$('[data-hang]').forEach((b) => b.onclick = async () => {
    const p = wwP(b.dataset.hang);
    if (!await ask(`Treo cổ <b>${esc(p.name)}</b>?`, 'Treo cổ', 'bad')) return;
    wwKill(p.id, 'vote'); wwLog(`⚖️ Cả làng treo cổ ${p.name} (${wwRole(p.role).name}).`);
    Sound.end(); vibrate([200, 80, 200]);
    Current.save('ww', 'wwHanged', p.id); go('wwHanged', p.id);
  });
  $('#btnNoHang').onclick = async () => {
    if (!await ask('Hôm nay không treo cổ ai?', 'Đồng ý')) return;
    wwLog('⚖️ Không ai bị treo cổ.');
    wwAfterDeaths('night');
  };
};

SCREENS.wwHanged = (pid) => {
  nav.back = confirmQuitGame;
  const p = wwP(pid); const reveal = WWC().rules.revealRoleOnDeath;
  render(`
    ${topbar('⚖️ Treo cổ')}
    <div class="banner spy"><div class="big">🪢</div><h2>${esc(p.name)} bị treo cổ</h2>
      ${reveal ? `<div style="font-size:20px;margin-top:6px">${wwRoleLabel(p.role)}</div>` : ''}</div>
    <button class="btn primary block" id="btnNext">Tiếp tục</button>
  `);
  Voice.speak(`${p.name} bị treo cổ${reveal ? ', là ' + wwRole(p.role).name : ''}.`);
  $('#btnNext').onclick = () => { Voice.stop(); wwAfterDeaths('night'); };
};

/* ---------- Kết quả ---------- */
SCREENS.wwResult = () => {
  nav.back = () => go('home');
  const C = WWC();
  const team = WW.winner;
  const winners = WW.players.filter((p) => wwRole(p.role).team === team);
  const pts = {};
  winners.forEach((p) => { pts[p.id] = C.points.win + (p.alive ? C.points.survive : 0); });
  if (!WW.saved) {
    WW.saved = true;
    addHistory({
      game: 'werewolf', title: `Ma Sói · ${team === 'village' ? 'Phe Dân thắng' : 'Phe Sói thắng'}`,
      detail: `${WW.players.length} người · ${WW.night} đêm · Sói: ${WW.players.filter(wwIsWolf).map((p) => p.name).join(', ')}`,
      players: WW.players.map((p) => ({ id: p.id, name: p.name })), points: pts, winners: winners.map((p) => p.id),
    });
    Current.clear(); Wake.off(); Sound.go(); vibrate([100, 60, 100]);
    Voice.speak(team === 'village' ? C.script.villageWins : C.script.wolfWins);
  }
  const groups = [];
  WW.log.forEach((l) => { const g = groups[groups.length - 1]; if (g && g.when === l.when) g.items.push(l.s); else groups.push({ when: l.when, items: [l.s] }); });
  render(`
    ${topbar('Kết quả')}
    <div class="banner ${team === 'village' ? 'civ' : 'spy'}"><div class="big">${team === 'village' ? '🎉' : '🐺'}</div>
      <h2>${team === 'village' ? 'Phe Dân làng thắng!' : 'Phe Sói thắng!'}</h2><div class="small">Sau ${WW.night} đêm</div></div>
    <div class="card"><table class="score"><tr><th>Người chơi</th><th>Vai</th><th class="num">Điểm</th></tr>
      ${WW.players.map((p) => `<tr class="${pts[p.id] ? 'top' : ''}"><td>${p.alive ? '' : '💀 '}${esc(p.name)}${p.alive ? '' : `<div class="small muted">${p.diedAt}</div>`}</td>
        <td>${wwRoleLabel(p.role)}</td><td class="num">${pts[p.id] ? '+' + pts[p.id] : 0}</td></tr>`).join('')}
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
