'use strict';
/* =====================================================================
 *  AI LÀ ĐIỆP VIÊN? — trò hỏi đáp, chuyền tay 1 máy
 *  Luật & tham số: CONFIG.spy (js/config.js) · Địa điểm: js/spy-locations.js
 *
 *  Mọi người cùng ở 1 địa điểm (mỗi người 1 vai), điệp viên không biết là đâu.
 *  Hỏi đáp lẫn nhau để tìm điệp viên; điệp viên tìm cách đoán ra địa điểm.
 * ===================================================================== */
let SP = null;              // trạng thái ván
let spySpiesOverride = null; // { n, spies }

const SPC = () => CONFIG.spy;
function spyLocations() {
  return SPY_LOCATIONS_TEXT.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const i = l.indexOf(':');
    return { name: l.slice(0, i).trim(), roles: l.slice(i + 1).split(',').map((x) => x.trim()).filter(Boolean) };
  });
}
function spySuggested(n) {
  const S = SPC().suggestedSpies;
  const k = Object.keys(S).map(Number).sort((a, b) => a - b).filter((x) => x <= n).pop();
  return k ? S[k] : 1;
}
function spyCount(n) {
  if (spySpiesOverride && spySpiesOverride.n === n) return { spies: spySpiesOverride.spies, custom: true };
  spySpiesOverride = null;
  return { spies: spySuggested(n), custom: false };
}

SCREENS.spySetup = () => {
  const C = SPC(); const S = D.settings;
  const n = activePlayers().length;
  const okN = n >= C.minPlayers && n <= C.maxPlayers;
  const { spies, custom } = spyCount(n);
  const maxSp = Math.min(C.maxSpies, Math.max(1, Math.floor((n - 1) / 2)));
  const locs = spyLocations();
  const used = new Set(D.usedLocations || []);
  let err = '';
  if (n < C.minPlayers) err = `Cần ít nhất ${C.minPlayers} người (đang chọn ${n}).`;
  else if (n > C.maxPlayers) err = `Tối đa ${C.maxPlayers} người (đang chọn ${n}).`;
  render(`
    ${topbar('Ai là Điệp viên?')}
    <div class="card"><h2>Người chơi · ${n}</h2>${playerChips()}
      <div class="row" style="margin-top:10px"><button class="btn sm ghost" id="btnAddPlayer">+ Thêm</button><span class="muted small">Chạm tên để bật/tắt</span></div></div>
    <div class="card stack"><h2>Điệp viên ${custom ? '· đã chỉnh' : '· gợi ý'}</h2>
      ${okN ? `<div class="item"><div class="grow"><b>🕶️ Số điệp viên</b><div class="small muted">${spies > 1 ? 'Các điệp viên không biết nhau' : 'Một người không biết địa điểm'}</div></div>
        <button class="iconbtn" data-sp="-1" ${spies > 1 ? '' : 'disabled'}>−</button>
        <b style="min-width:24px;text-align:center;font-size:20px">${spies}</b>
        <button class="iconbtn" data-sp="1" ${spies < maxSp ? '' : 'disabled'}>+</button></div>` : '<p class="muted">—</p>'}
    </div>
    <div class="card stack"><h2>Thời gian mỗi ván</h2>
      <div class="seg">${C.roundOptions.map((o) => `<button data-rt="${o}" class="${S.spyRoundSeconds === o ? 'on' : ''}">${o / 60} phút</button>`).join('')}</div>
    </div>
    <div class="card"><div class="item" style="background:none;padding:0"><div class="grow"><b>${locs.length} địa điểm</b>
      <div class="small muted">Còn ${locs.filter((l) => !used.has(l.name)).length} nơi chưa chơi · chơi hết mới lặp lại</div></div>
      ${used.size ? '<button class="btn sm ghost" id="btnResetLoc">↺ Chơi lại từ đầu</button>' : ''}</div></div>
    <details class="card"><summary><b>Luật chơi nhanh</b></summary>
      <p class="small">Mọi người cùng ở một <b>địa điểm</b> (mỗi người một vai ở đó). Điệp viên không biết địa điểm.</p>
      <p class="small">Lần lượt hỏi nhau về địa điểm: “Ở đây bạn mặc gì?”, “Bạn đến đây lúc mấy giờ?”… Người được hỏi trả lời rồi hỏi người khác. Trả lời đủ để chứng minh mình biết, nhưng đừng để điệp viên đoán ra!</p>
      <p class="small">Bất cứ lúc nào cả nhóm có thể <b>tố cáo</b> một người. Bắt đúng điệp viên: Dân thắng. Bắt nhầm: điệp viên thắng. Điệp viên có thể lật bài và <b>đoán địa điểm</b> bất cứ lúc nào: đúng thì thắng, sai thì thua. Hết giờ mà chưa bắt được thì phải bỏ phiếu ngay.</p>
    </details>
    ${err ? `<p class="center" style="color:var(--warn)">${err}</p>` : ''}
    <button class="btn primary block" id="btnStart" ${err ? 'disabled' : ''}>Chia vai & bắt đầu</button>
  `);
  const re = () => go('spySetup');
  bindPlayerChips(re);
  $$('[data-sp]').forEach((b) => b.onclick = () => {
    const v = Math.max(1, Math.min(maxSp, spies + +b.dataset.sp));
    spySpiesOverride = v === spySuggested(n) ? null : { n, spies: v }; re();
  });
  $$('[data-rt]').forEach((b) => b.onclick = () => { S.spyRoundSeconds = +b.dataset.rt; save('settings'); re(); });
  $('#btnStart').onclick = spyStart;
  const rl = $('#btnResetLoc');
  if (rl) rl.onclick = async () => {
    if (!await ask(`Coi như chưa chơi địa điểm nào?\n${used.size} địa điểm đã chơi sẽ có thể ra lại.`, 'Đặt lại')) return;
    D.usedLocations = []; save('usedLocations'); toast('Đã đặt lại: tất cả địa điểm đều chưa chơi'); re();
  };
};

function spyStart() {
  const C = SPC();
  const players = activePlayers();
  const n = players.length;
  if (n < C.minPlayers || n > C.maxPlayers) { go('spySetup'); return; }
  const { spies } = spyCount(n);
  const locs = spyLocations();
  const used = new Set(D.usedLocations || []);
  let fresh = locs.filter((l) => !used.has(l.name));
  if (!fresh.length) { fresh = locs; D.usedLocations = []; toast('Đã chơi hết địa điểm — bắt đầu vòng mới!'); }
  const loc = pick(fresh);
  D.usedLocations = [...(D.usedLocations || []), loc.name]; save('usedLocations');
  const spyIdx = new Set(shuffle(players.map((_, i) => i)).slice(0, spies));
  const roles = shuffle(loc.roles);
  let r = 0;
  SP = {
    id: uid(), location: loc.name, saved: false, result: null,
    players: players.map((p, i) => ({ id: p.id, name: p.name, spy: spyIdx.has(i), role: spyIdx.has(i) ? null : roles[r++ % roles.length] })),
  };
  SP.first = pick(SP.players).id;
  SP.endAt = null; SP.remaining = D.settings.spyRoundSeconds;
  Wake.on();
  Current.save('spy', 'spyReveal', 0);
  go('spyReveal', 0);
}

SCREENS.spyReveal = (idx) => {
  nav.back = confirmQuitGame;
  const p = SP.players[idx]; const next = SP.players[idx + 1];
  const secret = p.spy
    ? `<div class="secret white"><div style="font-size:60px">🕶️</div><div class="word">Bạn là ĐIỆP VIÊN</div><div class="hint">Bạn không biết địa điểm. Nghe kỹ câu hỏi để đoán ra, và đừng để bị lộ!</div></div>`
    : `<div class="secret"><div class="hint">Địa điểm</div><div class="word">${esc(SP.location)}</div>${CONFIG.spy.showRoles ? `<div class="hint">Vai của bạn: <b>${esc(p.role)}</b></div>` : ''}</div>`;
  render(`
    ${topbar('Xem vai bí mật')}
    <div class="pass-to"><div class="label">Người ${idx + 1}/${SP.players.length} · Đưa máy cho</div><div class="who">${esc(p.name)}</div></div>
    <div class="reveal-pad" id="pad"><div class="cover"><span class="big">👆</span>Bấm <b>giữ</b> để xem<br>Thả tay ra là ẩn</div>${secret}</div>
    <button class="btn primary block" id="btnNext" disabled>${next ? `Đã nhớ → đưa máy cho ${esc(next.name)}` : 'Mọi người đã xem → Bắt đầu'}</button>
  `);
  bindHold($('#pad'), () => { $('#btnNext').disabled = false; });
  $('#btnNext').onclick = () => {
    if (next) { Current.save('spy', 'spyReveal', idx + 1); go('spyReveal', idx + 1); }
    else { Current.save('spy', 'spyPlay'); go('spyPlay'); }
  };
};

function spyLocationsModal() {
  return modal({
    msg: '<b>Các địa điểm có thể</b>',
    html: `<div class="loc-grid">${spyLocSorted().map((l) => `<span>${esc(l.name)}</span>`).join('')}</div>`,
    buttons: [{ label: 'Đóng', cls: 'primary', value: true }],
  });
}

SCREENS.spyPlay = () => {
  nav.back = confirmQuitGame;
  const first = SP.players.find((p) => p.id === SP.first);
  const secs = SP.remaining ?? D.settings.spyRoundSeconds;
  render(`
    ${topbar('Ai là Điệp viên?', '<button class="iconbtn" id="btnLocs" title="Danh sách địa điểm">📋</button>')}
    <div class="card"><div style="font-size:18px">🎤 <b>${esc(first.name)}</b> hỏi trước</div>
      <div class="small muted" style="margin-top:6px">Hỏi một người bất kỳ về địa điểm. Người trả lời sẽ hỏi tiếp người khác (không hỏi ngược lại người vừa hỏi mình).</div></div>
    <div class="card stack">
      <div class="timer" id="sTime">${fmtTime(secs)}</div>
      <div class="row"><button class="btn primary grow" id="tStart">▶ Bắt đầu</button><button class="btn ghost" id="tAdd">+1 phút</button></div>
    </div>
    <button class="btn block" id="btnAccuse" style="min-height:60px">🗳 Tố cáo một người</button>
    <button class="btn block" id="btnGuess" style="min-height:60px">🕶️ Điệp viên lật bài & đoán địa điểm</button>
    <button class="btn ghost block" id="btnQuit">Hủy ván</button>
  `);
  const timeEl = $('#sTime'); const startBtn = $('#tStart');
  const timer = new Countdown(secs, {
    onTick: (s) => { timeEl.textContent = fmtTime(s); timeEl.className = timerClass(s); SP.remaining = s; },
    onEnd: async () => {
      startBtn.textContent = '⏰ Hết giờ'; startBtn.disabled = true; SP.remaining = 0;
      await tell('<b>⏰ Hết giờ!</b>\nCả nhóm phải bỏ phiếu tố cáo ngay bây giờ.', 'Bỏ phiếu');
      go('spyAccuse', true);
    },
  });
  onLeave(() => { timer.stop(); Current.save('spy', 'spyPlay'); });
  startBtn.onclick = () => {
    if (timer.running) { timer.pause(); startBtn.textContent = '▶ Tiếp tục'; }
    else { timer.start(); startBtn.textContent = '⏸ Tạm dừng'; }
  };
  timeEl.onclick = () => startBtn.click();
  $('#tAdd').onclick = () => { timer.add(60); startBtn.disabled = false; if (!timer.running) startBtn.textContent = '▶ Tiếp tục'; };
  $('#btnLocs').onclick = spyLocationsModal;
  $('#btnAccuse').onclick = () => go('spyAccuse', false);
  $('#btnGuess').onclick = () => go('spyGuess');
  $('#btnQuit').onclick = confirmQuitGame;
};

SCREENS.spyAccuse = (timeUp) => {
  nav.back = timeUp ? confirmQuitGame : () => go('spyPlay');
  render(`
    ${topbar(timeUp ? 'Hết giờ · Bỏ phiếu' : 'Tố cáo')}
    <p class="muted">Cả nhóm thống nhất chọn <b>một người</b> bị nghi là điệp viên:</p>
    <div class="list">${SP.players.map((p) => `<button class="btn block" data-acc="${p.id}" style="justify-content:flex-start">${esc(p.name)}</button>`).join('')}</div>
    ${timeUp ? '<button class="btn ghost block" id="btnNoAgree">Không thống nhất được → điệp viên thắng</button>' : ''}
  `);
  $$('[data-acc]').forEach((b) => b.onclick = async () => {
    const p = SP.players.find((x) => x.id === b.dataset.acc);
    if (!await ask(`Cả nhóm tố cáo <b>${esc(p.name)}</b>?`, 'Tố cáo', 'bad')) return;
    SP.result = p.spy ? { winner: 'civ', how: 'caught', accused: p.id } : { winner: 'spy', how: 'wrongAccuse', accused: p.id };
    Current.save('spy', 'spyResult'); go('spyResult');
  });
  const na = $('#btnNoAgree'); if (na) na.onclick = () => { SP.result = { winner: 'spy', how: 'time' }; Current.save('spy', 'spyResult'); go('spyResult'); };
};

// Danh sách địa điểm xếp theo A–Z cho dễ tìm
const spyLocSorted = () => spyLocations().slice().sort((a, b) => a.name.localeCompare(b.name, 'vi'));

SCREENS.spyGuess = () => {
  nav.back = () => go('spyPlay');
  const spies = SP.players.filter((p) => p.spy);
  const draw = (spyId) => {
    render(`
      ${topbar('Điệp viên đoán')}
      ${spies.length > 1 && !spyId ? `<p>Điệp viên nào lật bài?</p><div class="list">${spies.map((p) => `<button class="btn block" data-who="${p.id}">${esc(p.name)}</button>`).join('')}</div>
        <p class="small muted">(Chỉ người thật sự là điệp viên mới được đoán.)</p>` : `
      <p>Chọn địa điểm bạn đoán. <b>Chỉ một lần</b> — sai là thua!</p>
      <div class="loc-search"><input id="locQ" type="search" placeholder="🔍 Gõ vài chữ, VD: bien, cho, hoc…" autocomplete="off"></div>
      <div class="loc-grid pick">${spyLocSorted().map((l) => `<button data-loc="${esc(l.name)}" data-key="${esc(norm(l.name))}">${esc(l.name)}</button>`).join('')}</div>
      <p class="muted center" id="locNone" hidden>Không có địa điểm nào khớp.</p>`}
    `);
    const q = $('#locQ');
    if (q) q.oninput = () => {
      // Tìm không cần dấu, khớp mọi từ đã gõ ("cho dem" → "Chợ đêm")
      const words = norm(q.value).split(' ').filter(Boolean);
      let shown = 0;
      $$('[data-loc]').forEach((b) => { const ok = words.every((w) => b.dataset.key.includes(w)); b.hidden = !ok; if (ok) shown++; });
      $('#locNone').hidden = shown > 0;
    };
    $$('[data-who]').forEach((b) => b.onclick = () => draw(b.dataset.who));
    $$('[data-loc]').forEach((b) => b.onclick = async () => {
      if (!await ask(`Chốt đáp án: <b>${esc(b.dataset.loc)}</b>?`, 'Chốt')) return;
      const ok = b.dataset.loc === SP.location;
      SP.result = { winner: ok ? 'spy' : 'civ', how: ok ? 'guess' : 'wrongGuess', guess: b.dataset.loc, guesser: spyId || spies[0].id };
      Current.save('spy', 'spyResult'); go('spyResult');
    });
  };
  // Người không phải điệp viên bấm nhầm vào đây: không lộ ai là điệp viên, cứ để chọn tên
  draw(spies.length === 1 ? spies[0].id : null);
};

SCREENS.spyResult = () => {
  nav.back = () => go('home');
  const P = SPC().points; const R = SP.result;
  const spies = SP.players.filter((p) => p.spy);
  const pts = {}; let winners = [];
  const name = (id) => (SP.players.find((p) => p.id === id) || {}).name || '?';
  let title = ''; let sub = '';
  if (R.winner === 'civ') {
    winners = SP.players.filter((p) => !p.spy).map((p) => p.id);
    winners.forEach((id) => { pts[id] = P.spyCaughtCivilian; });
    title = 'Dân thường thắng!';
    sub = R.how === 'caught' ? `Bắt đúng điệp viên: ${esc(name(R.accused))}` : `Điệp viên đoán sai: “${esc(R.guess)}”`;
  } else {
    winners = spies.map((p) => p.id);
    const p = R.how === 'guess' ? P.spyWinsByGuess : R.how === 'wrongAccuse' ? P.spyWinsByWrongAccuse : P.spyWinsByTime;
    winners.forEach((id) => { pts[id] = p; });
    title = spies.length > 1 ? 'Các điệp viên thắng!' : 'Điệp viên thắng!';
    sub = R.how === 'guess' ? 'Đoán đúng địa điểm!' : R.how === 'wrongAccuse' ? `Cả nhóm tố cáo nhầm ${esc(name(R.accused))}` : 'Hết giờ mà không bắt được';
  }
  if (!SP.saved) {
    SP.saved = true;
    addHistory({
      game: 'spy', title: `Ai là Điệp viên? · ${title}`,
      detail: `Địa điểm: ${SP.location} · Điệp viên: ${spies.map((p) => p.name).join(', ')}`,
      players: SP.players.map((p) => ({ id: p.id, name: p.name })), points: pts, winners,
    });
    Current.clear(); Wake.off(); Sound.go(); vibrate([100, 60, 100]);
  }
  render(`
    ${topbar('Kết quả')}
    <div class="banner ${R.winner === 'civ' ? 'civ' : 'spy'}"><div class="big">${R.winner === 'civ' ? '🎉' : '🕶️'}</div><h2>${title}</h2><div class="small">${sub}</div></div>
    <div class="card"><div class="row"><span class="badge civ">Địa điểm</span><b style="font-size:20px">${esc(SP.location)}</b></div></div>
    <div class="card"><table class="score"><tr><th>Người chơi</th><th>Vai</th><th class="num">Điểm</th></tr>
      ${SP.players.map((p) => `<tr class="${winners.includes(p.id) ? 'top' : ''}"><td>${esc(p.name)}</td><td>${p.spy ? '🕶️ Điệp viên' : esc(p.role)}</td><td class="num">${pts[p.id] ? '+' + pts[p.id] : 0}</td></tr>`).join('')}
    </table></div>
    <button class="btn primary block" id="btnAgain">🔁 Ván mới (cùng người)</button>
    <div class="row"><button class="btn ghost grow" id="btnSetup">Đổi cài đặt</button><button class="btn ghost grow" id="btnBoard">🏆 Bảng điểm</button></div>
    <button class="btn ghost block" id="btnHome">Trang chủ</button>
  `);
  $('#btnAgain').onclick = spyStart;
  $('#btnSetup').onclick = () => go('spySetup');
  $('#btnBoard').onclick = () => go('history');
  $('#btnHome').onclick = () => go('home');
};
