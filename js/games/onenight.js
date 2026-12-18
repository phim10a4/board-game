'use strict';
/* =====================================================================
 *  MA SÓI MỘT ĐÊM — chuyền tay 1 máy, app đọc kịch bản bằng giọng tiếng Việt
 *  Luật & tham số: CONFIG.oneNight (js/config.js)
 *
 *  Diễn biến: chia lá (bấm giữ để xem) → đêm (app gọi từng vai dậy cầm máy)
 *  → ngày (thảo luận có đồng hồ) → bỏ phiếu → kết quả + diễn biến đêm.
 * ===================================================================== */
let ON = null;               // trạng thái ván đang chơi
let onDeckOverride = null;   // bộ lá người chơi tự chỉnh { n, counts }

const ONC = () => CONFIG.oneNight;
const onRole = (r) => ONC().roles[r];
const onRoleLabel = (r) => `${onRole(r).emoji} ${onRole(r).name}`;
const onTeamOf = (r) => onRole(r).team;

/* ---------- Bộ lá ---------- */
function onSuggested(n) {
  const S = ONC().suggested;
  const keys = Object.keys(S).map(Number).sort((a, b) => a - b);
  const k = keys.filter((x) => x <= n).pop() ?? keys[0];
  const counts = { ...S[k] };
  // Bù/bớt Dân làng nếu số người nằm ngoài bảng
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  counts.villager = Math.max(0, (counts.villager || 0) + (n + ONC().centerCards - total));
  return counts;
}
function onDeckCounts(n) {
  if (onDeckOverride && onDeckOverride.n === n) return { counts: onDeckOverride.counts, custom: true };
  onDeckOverride = null;
  return { counts: onSuggested(n), custom: false };
}
const onDeckTotal = (c) => Object.values(c).reduce((a, b) => a + b, 0);
const onDeckList = (c) => Object.keys(ONC().roles).flatMap((r) => Array(c[r] || 0).fill(r));

/* ---------- Thiết lập ---------- */
SCREENS.onSetup = () => {
  const C = ONC(); const S = D.settings;
  const n = activePlayers().length;
  const need = n + C.centerCards;
  const okN = n >= C.minPlayers && n <= C.maxPlayers;
  const { counts, custom } = onDeckCounts(n);
  const total = onDeckTotal(counts);
  let err = '';
  if (n < C.minPlayers) err = `Cần ít nhất ${C.minPlayers} người (đang chọn ${n}).`;
  else if (n > C.maxPlayers) err = `Tối đa ${C.maxPlayers} người (đang chọn ${n}).`;
  else if (total !== need) err = `Cần đúng ${need} lá (${n} người + ${C.centerCards} lá giữa bàn), đang có ${total}.`;
  else if (!counts.wolf) err = 'Cần ít nhất 1 Sói.';
  const voiceNote = Voice.supported()
    ? (Voice.hasVietnamese() ? '✅ Máy có giọng đọc tiếng Việt.' : '⚠️ Chưa thấy giọng tiếng Việt trên máy. App vẫn hiện chữ to để một người đọc to lên, hoặc cài giọng Việt trong Cài đặt điện thoại › Chuyển văn bản thành giọng nói.')
    : '⚠️ Máy không hỗ trợ giọng đọc. App sẽ hiện chữ to để một người đọc to.';
  render(`
    ${topbar('Ma Sói Một Đêm')}
    <div class="card"><h2>Người chơi · ${n}</h2>${playerChips()}
      <div class="row" style="margin-top:10px"><button class="btn sm ghost" id="btnAddPlayer">+ Thêm</button><span class="muted small">Chạm tên để bật/tắt</span></div></div>
    <div class="card stack"><h2>Bộ lá ${custom ? '· đã chỉnh' : '· gợi ý'} · ${total}/${need}</h2>
      ${okN ? Object.keys(C.roles).map((r) => `
        <div class="item"><div class="grow"><b>${onRoleLabel(r)}</b><div class="small muted">${esc(onRole(r).desc)}</div></div>
          <button class="iconbtn" data-rc="${r}" data-d="-1" ${(counts[r] || 0) > 0 ? '' : 'disabled'}>−</button>
          <b style="min-width:24px;text-align:center;font-size:20px">${counts[r] || 0}</b>
          <button class="iconbtn" data-rc="${r}" data-d="1" ${(counts[r] || 0) < onRole(r).max && total < need ? '' : 'disabled'}>+</button></div>`).join('')
        + (custom ? '<button class="btn sm ghost" id="btnSuggest">↺ Về bộ lá gợi ý</button>' : '')
      : '<p class="muted">—</p>'}
    </div>
    <div class="card stack"><h2>Thời gian</h2>
      <div><b>Mỗi vai thức dậy</b></div>
      <div class="seg">${C.phaseOptions.map((o) => `<button data-ph="${o}" class="${S.onPhaseSeconds === o ? 'on' : ''}">${o}s</button>`).join('')}</div>
      <div><b>Thảo luận ban ngày</b></div>
      <div class="seg">${C.discussionOptions.map((o) => `<button data-ds="${o}" class="${S.onDiscussionSeconds === o ? 'on' : ''}">${fmtTime(o)}</button>`).join('')}</div>
    </div>
    <div class="card stack"><h2>Giọng quản trò</h2>
      <div class="item"><div class="grow"><b>Đọc kịch bản bằng giọng nói</b></div>
        <label class="switch"><input type="checkbox" id="swVoice" ${S.voiceOn ? 'checked' : ''}><span></span></label></div>
      <div class="small muted">${voiceNote}</div>
      <div><b>Tốc độ đọc</b></div>
      ${voiceRateSeg()}
      <button class="btn sm ghost" id="btnTestVoice">🔊 Nghe thử</button>
    </div>
    <details class="card"><summary><b>Luật chơi nhanh</b></summary>
      <p class="small">Mỗi người nhận 1 lá, ${C.centerCards} lá úp giữa bàn. Chỉ có <b>một đêm</b>: app gọi từng vai dậy, người đó cầm máy làm hành động rồi đặt xuống. Lá có thể bị đổi trong đêm — cuối cùng bạn thuộc phe của <b>lá bạn đang giữ</b>.</p>
      <p class="small">Ban ngày cả nhóm thảo luận rồi cùng chỉ tay bỏ phiếu. Ai có nhiều phiếu nhất (ít nhất ${C.minVotesToDie} phiếu) bị treo cổ; bằng phiếu thì cùng chết.</p>
      <p class="small">Phe Dân thắng nếu treo cổ được ít nhất 1 Sói. Phe Sói thắng nếu không Sói nào chết. Kẻ chán đời thắng nếu chính mình bị treo cổ.</p>
    </details>
    ${err ? `<p class="center" style="color:var(--warn)">${err}</p>` : ''}
    <button class="btn primary block" id="btnStart" ${err ? 'disabled' : ''}>Chia lá & bắt đầu</button>
  `);
  const re = () => go('onSetup');
  bindPlayerChips(re);
  $$('[data-rc]').forEach((b) => b.onclick = () => {
    const c = { ...counts }; const r = b.dataset.rc;
    c[r] = Math.max(0, Math.min(onRole(r).max, (c[r] || 0) + +b.dataset.d));
    const sug = onSuggested(n);
    const same = Object.keys(C.roles).every((k) => (c[k] || 0) === (sug[k] || 0));
    onDeckOverride = same ? null : { n, counts: c };
    re();
  });
  const bs = $('#btnSuggest'); if (bs) bs.onclick = () => { onDeckOverride = null; re(); };
  $$('[data-ph]').forEach((b) => b.onclick = () => { S.onPhaseSeconds = +b.dataset.ph; save('settings'); re(); });
  $$('[data-ds]').forEach((b) => b.onclick = () => { S.onDiscussionSeconds = +b.dataset.ds; save('settings'); re(); });
  $('#swVoice').onchange = (e) => { S.voiceOn = e.target.checked; save('settings'); };
  bindVoiceRate();
  $('#btnTestVoice').onclick = () => Voice.speak(VOICE_SAMPLE, true);
  $('#btnStart').onclick = onStart;
};

function onStart() {
  const C = ONC();
  const players = activePlayers();
  const { counts } = onDeckCounts(players.length);
  const deck = shuffle(onDeckList(counts));
  if (deck.length !== players.length + C.centerCards || !counts.wolf) { go('onSetup'); return; }
  ON = {
    id: uid(),
    players: players.map((p, i) => ({ id: p.id, name: p.name, orig: deck[i] })),
    initialCards: deck.slice(),
    cards: deck.slice(),               // 0..n-1: lá của người chơi · n..n+2: lá giữa bàn
    counts, log: [], hanged: [], hunterShot: null, saved: false,
  };
  Wake.on();
  Current.save('on', 'onDeal', 0);
  go('onDeal', 0);
}
const onCenterIdx = (k) => ON.players.length + k;
const onPlayerIdx = (pid) => ON.players.findIndex((p) => p.id === pid);
const onCardOf = (pid) => ON.cards[onPlayerIdx(pid)];
const onHolders = (role) => ON.players.filter((p) => p.orig === role);

/* ---------- Chia lá ---------- */
SCREENS.onDeal = (idx) => {
  nav.back = confirmQuitGame;
  if (idx === 0) ON.cards = ON.initialCards.slice(); // chơi tiếp sau khi mở lại: chia lại từ đầu
  const p = ON.players[idx]; const next = ON.players[idx + 1]; const R = onRole(p.orig);
  render(`
    ${topbar('Xem lá bài')}
    <div class="pass-to"><div class="label">Người ${idx + 1}/${ON.players.length} · Đưa máy cho</div><div class="who">${esc(p.name)}</div></div>
    <div class="reveal-pad" id="pad"><div class="cover"><span class="big">👆</span>Bấm <b>giữ</b> để xem lá của bạn<br>Thả tay ra là ẩn</div>
      <div class="secret"><div style="font-size:64px">${R.emoji}</div><div class="word">${esc(R.name)}</div>
        <div class="hint">${R.team === 'wolf' ? 'Phe Sói' : R.team === 'tanner' ? 'Phe riêng' : 'Phe Dân'}</div>
        <div class="hint">${esc(R.desc)}</div></div></div>
    <button class="btn primary block" id="btnNext" disabled>${next ? `Đã nhớ → đưa máy cho ${esc(next.name)}` : 'Mọi người đã xem → Sang đêm'}</button>
  `);
  bindHold($('#pad'), () => { $('#btnNext').disabled = false; });
  $('#btnNext').onclick = () => {
    if (next) { Current.save('on', 'onDeal', idx + 1); go('onDeal', idx + 1); }
    else { Current.save('on', 'onDeal', 0); go('onNightReady'); }
  };
};

SCREENS.onNightReady = () => {
  nav.back = confirmQuitGame;
  render(`
    ${topbar('Chuẩn bị vào đêm')}
    <div class="banner neutral"><div class="big">🌙</div><h2>Đặt điện thoại giữa bàn</h2>
      <div class="muted">Khi app gọi đúng vai của bạn, hãy mở mắt, cầm máy làm hành động rồi đặt lại. Những người khác nhắm mắt.</div></div>
    <div class="card small">
      🔊 Mở to âm lượng để mọi người nghe rõ giọng quản trò.<br>
      ⏱ Mỗi vai có ${D.settings.onPhaseSeconds} giây — kể cả vai đang nằm giữa bàn, để không ai đoán được.<br>
      🤫 Không nói chuyện trong đêm.
    </div>
    <button class="btn primary block" id="btnNight" style="min-height:70px;font-size:22px">🌙 Bắt đầu đêm</button>
  `);
  $('#btnNight').onclick = () => { Sound.unlock(); go('onNight'); };
};

/* ---------- Đêm ---------- */
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
SCREENS.onNight = () => {
  const token = { cancel: false };
  onLeave(() => { token.cancel = true; Voice.stop(); });
  nav.back = async () => { if (await ask('Dừng đêm và thoát ván?', 'Thoát', 'bad')) { Current.clear(); Wake.off(); go('home'); } };
  ON.cards = ON.initialCards.slice(); ON.log = [];
  render(`
    <div class="night">
      <div class="night-top"><div class="night-moon">🌙</div><div class="timer" id="nTime"></div></div>
      <div class="night-say" id="nSay">Màn đêm buông xuống…</div>
      <div class="night-box" id="nBox"></div>
    </div>
  `);
  onRunNight(token);
};

async function onSay(text, token) {
  if (token.cancel) return;
  const el = $('#nSay'); if (el) el.textContent = text;
  await Voice.speak(text);
}
async function onRunNight(token) {
  const C = ONC();
  const order = C.nightOrder.filter((r) => ON.counts[r]);
  await onSay(C.script.intro, token);
  await wait(2500);
  for (const role of order) {
    if (token.cancel) return;
    await onSay(C.script[role].wake, token);
    if (token.cancel) return;
    onShowPhase(role);
    const end = Date.now() + D.settings.onPhaseSeconds * 1000;
    while (Date.now() < end) {
      if (token.cancel) return;
      const t = $('#nTime'); if (t) t.textContent = Math.ceil((end - Date.now()) / 1000) + 's';
      await wait(200);
    }
    const box = $('#nBox'); if (box) box.innerHTML = '';
    const t = $('#nTime'); if (t) t.textContent = '';
    vibrate(60);
    await onSay(C.script[role].sleep, token);
    await wait(C.pauseBetweenMs);
  }
  if (token.cancel) return;
  await onSay(C.script.dawn, token);
  Sound.go(); vibrate([100, 60, 100]);
  Current.save('on', 'onDay');
  go('onDay');
}

// Giao diện hành động cho vai đang thức. Chọn xong là che màn hình lại.
function onShowPhase(role) {
  const box = $('#nBox'); if (!box) return;
  const holders = onHolders(role);
  const holderIds = holders.map((p) => p.id);
  const others = ON.players.filter((p) => !holderIds.includes(p.id));
  const who = holders.map((p) => p.name).join(', ') || '(lá đang nằm giữa bàn)';
  const cardBig = (r) => `<div class="night-card">${onRole(r).emoji}<b>${esc(onRole(r).name)}</b></div>`;
  const done = (html = '') => {
    box.innerHTML = `${html}<button class="btn ghost block" id="nHide" style="margin-top:12px">Xong · che màn hình</button>`;
    $('#nHide').onclick = () => { box.innerHTML = '<div class="center muted">Đặt máy xuống và nhắm mắt lại.</div>'; };
  };
  const pickPlayers = (list, count, label, cb) => {
    const sel = [];
    box.innerHTML = `<div class="night-role">${onRoleLabel(role)}</div><div class="muted small">${label}</div><div class="list" style="margin-top:8px">${list.map((p) => `<button class="btn block" data-np="${p.id}">${esc(p.name)}</button>`).join('')}</div>`;
    $$('[data-np]', box).forEach((b) => b.onclick = () => {
      if (sel.includes(b.dataset.np)) return;
      sel.push(b.dataset.np); b.classList.add('primary'); vibrate(30);
      if (sel.length === count) cb(sel);
    });
  };
  const head = `<div class="night-role">${onRoleLabel(role)}</div>`;
  switch (role) {
    case 'wolf': {
      if (holders.length >= 2) {
        done(head + `<p>Các Sói nhận mặt nhau:</p><div class="night-names">${holders.map((p) => esc(p.name)).join(' · ')}</div>`);
        ON.log.push(`🐺 Các Sói (${who}) nhận mặt nhau.`);
      } else {
        box.innerHTML = head + `<p>Bạn là <b>Sói duy nhất</b>. Được xem 1 lá giữa bàn:</p>
          <div class="row">${[0, 1, 2].map((k) => `<button class="btn grow" data-nc="${k}">Lá ${k + 1}</button>`).join('')}</div>`;
        $$('[data-nc]', box).forEach((b) => b.onclick = () => {
          const k = +b.dataset.nc; const r = ON.cards[onCenterIdx(k)];
          ON.log.push(`🐺 Sói đơn độc (${who}) xem lá giữa bàn số ${k + 1}: ${onRoleLabel(r)}.`);
          done(head + `<p>Lá giữa bàn số ${k + 1}:</p>${cardBig(r)}`);
        });
      }
      break;
    }
    case 'minion': {
      const wolves = onHolders('wolf');
      done(head + (wolves.length
        ? `<p>Sói là:</p><div class="night-names">${wolves.map((p) => esc(p.name)).join(' · ')}</div>`
        : '<p>Không có Sói nào trong số người chơi: cả 2 lá Sói đang nằm giữa bàn!</p>'));
      ON.log.push(`🦹 Tay sai (${who}) biết Sói là: ${wolves.map((p) => p.name).join(', ') || 'không ai'}.`);
      break;
    }
    case 'seer': {
      box.innerHTML = head + `<div class="stack"><button class="btn block" id="nSeerP">Xem lá của 1 người</button><button class="btn block" id="nSeerC">Xem 2 lá giữa bàn</button></div>`;
      $('#nSeerP').onclick = () => pickPlayers(others, 1, 'Chọn người muốn xem:', ([pid]) => {
        const r = onCardOf(pid); const nm = ON.players[onPlayerIdx(pid)].name;
        ON.log.push(`🔮 Tiên tri (${who}) xem lá của ${nm}: ${onRoleLabel(r)}.`);
        done(head + `<p>Lá của <b>${esc(nm)}</b>:</p>${cardBig(r)}`);
      });
      $('#nSeerC').onclick = () => {
        const sel = [];
        box.innerHTML = head + `<p>Chọn 2 lá giữa bàn:</p><div class="row">${[0, 1, 2].map((k) => `<button class="btn grow" data-nc="${k}">Lá ${k + 1}</button>`).join('')}</div>`;
        $$('[data-nc]', box).forEach((b) => b.onclick = () => {
          if (sel.includes(+b.dataset.nc)) return;
          sel.push(+b.dataset.nc); b.classList.add('primary');
          if (sel.length === 2) {
            const rs = sel.map((k) => ON.cards[onCenterIdx(k)]);
            ON.log.push(`🔮 Tiên tri (${who}) xem 2 lá giữa bàn: ${rs.map(onRoleLabel).join(', ')}.`);
            done(head + `<div class="row">${rs.map(cardBig).join('')}</div>`);
          }
        });
      };
      break;
    }
    case 'robber': {
      pickPlayers(others, 1, 'Chọn người để đổi lá:', ([pid]) => {
        const nm = ON.players[onPlayerIdx(pid)].name;
        if (holders[0]) {
          const a = onPlayerIdx(holders[0].id); const b = onPlayerIdx(pid);
          [ON.cards[a], ON.cards[b]] = [ON.cards[b], ON.cards[a]];
          ON.log.push(`🦝 Đạo chích (${who}) đổi lá với ${nm} và trở thành ${onRoleLabel(ON.cards[a])}.`);
          done(head + `<p>Bạn đã lấy lá của <b>${esc(nm)}</b>. Giờ bạn là:</p>${cardBig(ON.cards[a])}`);
        } else done(head + '<p>Đã xong.</p>');
      });
      break;
    }
    case 'troublemaker': {
      pickPlayers(others, 2, 'Chọn 2 người để tráo lá:', (ids) => {
        const [a, b] = ids.map(onPlayerIdx);
        if (holders[0]) {
          [ON.cards[a], ON.cards[b]] = [ON.cards[b], ON.cards[a]];
          ON.log.push(`🌀 Kẻ gây rối (${who}) tráo lá của ${ON.players[a].name} và ${ON.players[b].name}.`);
        }
        done(head + `<p>Đã tráo lá của <b>${esc(ON.players[a].name)}</b> và <b>${esc(ON.players[b].name)}</b>.</p>`);
      });
      break;
    }
    case 'drunk': {
      box.innerHTML = head + `<p>Chọn 1 lá giữa bàn để đổi (không được xem):</p><div class="row">${[0, 1, 2].map((k) => `<button class="btn grow" data-nc="${k}">Lá ${k + 1}</button>`).join('')}</div>`;
      $$('[data-nc]', box).forEach((b) => b.onclick = () => {
        const k = +b.dataset.nc;
        if (holders[0]) {
          const a = onPlayerIdx(holders[0].id); const c = onCenterIdx(k);
          [ON.cards[a], ON.cards[c]] = [ON.cards[c], ON.cards[a]];
          ON.log.push(`🍺 Bợm nhậu (${who}) đổi lá với lá giữa bàn số ${k + 1} và trở thành ${onRoleLabel(ON.cards[a])} (không biết).`);
        }
        done(head + '<p>Đã đổi. Bạn không biết mình là ai nữa! 🍺</p>');
      });
      break;
    }
    case 'insomniac': {
      if (holders[0]) {
        const r = onCardOf(holders[0].id);
        ON.log.push(`🦉 Kẻ mất ngủ (${who}) xem lại lá của mình: ${onRoleLabel(r)}.`);
        done(head + `<p>Lá của bạn bây giờ:</p>${cardBig(r)}`);
      } else done(head + '<p>Lá của bạn bây giờ:</p>');
      break;
    }
    default: done(head);
  }
}

/* ---------- Ngày: thảo luận ---------- */
SCREENS.onDay = () => {
  nav.back = confirmQuitGame;
  const secs = D.settings.onDiscussionSeconds;
  render(`
    ${topbar('☀️ Ban ngày')}
    <div class="card"><h2>Bộ lá trong ván (${ON.players.length} người + ${ONC().centerCards} giữa bàn)</h2>
      <div class="comp">${Object.keys(ON.counts).filter((r) => ON.counts[r]).map((r) => `<span class="badge">${onRoleLabel(r)}${ON.counts[r] > 1 ? ' ×' + ON.counts[r] : ''}</span>`).join('')}</div></div>
    <div class="card stack">
      <div class="timer" id="dTime">${fmtTime(secs)}</div>
      <div class="row"><button class="btn primary grow" id="tStart">▶ Bắt đầu thảo luận</button><button class="btn ghost" id="tAdd">+1 phút</button></div>
    </div>
    <p class="small muted center">Lá có thể đã bị đổi trong đêm. Bạn thuộc phe của lá bạn đang giữ lúc này.</p>
    <button class="btn primary block" id="btnVote" style="min-height:64px">🗳 Bỏ phiếu</button>
    <button class="btn ghost block" id="btnQuit">Hủy ván</button>
  `);
  const timeEl = $('#dTime'); const startBtn = $('#tStart');
  const timer = new Countdown(secs, {
    onTick: (s) => { timeEl.textContent = fmtTime(s); timeEl.className = timerClass(s); },
    onEnd: () => { startBtn.textContent = '⏰ Hết giờ'; startBtn.disabled = true; Voice.speak(ONC().script.vote); },
  });
  onLeave(() => timer.stop());
  startBtn.onclick = () => {
    if (timer.running) { timer.pause(); startBtn.textContent = '▶ Tiếp tục'; }
    else { timer.start(); startBtn.textContent = '⏸ Tạm dừng'; }
  };
  timeEl.onclick = () => startBtn.click();
  $('#tAdd').onclick = () => { timer.add(60); startBtn.disabled = false; if (!timer.running) startBtn.textContent = '▶ Tiếp tục'; };
  $('#btnVote').onclick = () => { timer.stop(); Current.save('on', 'onVote'); go('onVote'); };
  $('#btnQuit').onclick = confirmQuitGame;
};

/* ---------- Bỏ phiếu ---------- */
// Cả nhóm đếm 3-2-1 rồi cùng chỉ tay, đếm số tay, chạm vào (các) người bị treo cổ.
SCREENS.onVote = () => {
  nav.back = () => go('onDay');
  const C = ONC();
  const sel = new Set(ON.hanged || []);
  const draw = () => {
    render(`
      ${topbar('🗳 Bỏ phiếu')}
      <button class="btn block" id="btnCount" style="min-height:60px">🔊 Đếm 3-2-1 · chỉ tay!</button>
      <p class="small muted">Người nhiều phiếu nhất (ít nhất ${C.minVotesToDie} phiếu) bị treo cổ. Hòa phiếu thì cùng bị treo. Ai cũng chỉ có 1 phiếu thì không ai chết. Chạm vào người bị treo:</p>
      <div class="list">${ON.players.map((p) => `<button class="btn block vote-pick ${sel.has(p.id) ? 'on' : ''}" data-hang="${p.id}" style="justify-content:flex-start">${sel.has(p.id) ? '🪢 ' : ''}${esc(p.name)}</button>`).join('')}</div>
      <button class="btn bad block" id="btnHang" ${sel.size ? '' : 'disabled'}>${sel.size ? `Treo cổ: ${[...sel].map((id) => esc(ON.players[onPlayerIdx(id)].name)).join(', ')}` : 'Chọn người bị treo cổ'}</button>
      <button class="btn ghost block" id="btnNobody">Không ai bị treo cổ</button>
    `);
    $('#btnCount').onclick = () => { Sound.go(); Voice.speak('Ba, hai, một, chỉ tay!', true); };
    $$('[data-hang]').forEach((b) => b.onclick = () => {
      const id = b.dataset.hang;
      if (sel.has(id)) sel.delete(id); else sel.add(id);
      vibrate(20); draw();
    });
    $('#btnHang').onclick = () => onFinishVote([...sel]);
    $('#btnNobody').onclick = async () => { if (await ask('Không ai bị treo cổ?', 'Đồng ý')) onFinishVote([]); };
  };
  draw();
};
function onFinishVote(ids) {
  ON.hanged = ids; ON.hunterShot = null;
  // Thợ săn bị treo cổ: người Thợ săn chỉ tay vào cũng chết theo
  const hunter = ids.find((id) => onCardOf(id) === 'hunter');
  if (hunter) { Current.save('on', 'onHunter', hunter); go('onHunter', hunter); return; }
  Current.save('on', 'onResult'); go('onResult');
}
SCREENS.onHunter = (hid) => {
  nav.back = () => go('onVote');
  const h = ON.players[onPlayerIdx(hid)];
  render(`
    ${topbar('🏹 Thợ săn')}
    <div class="banner spy"><div class="big">🏹</div><h2>${esc(h.name)} là Thợ săn!</h2><div class="small">Người mà ${esc(h.name)} chỉ tay vào cũng chết theo</div></div>
    <p class="muted">${esc(h.name)} đã chỉ tay vào ai?</p>
    <div class="list">${ON.players.filter((p) => p.id !== hid).map((p) => `<button class="btn block" data-shot="${p.id}">${esc(p.name)}</button>`).join('')}</div>
  `);
  Sound.end(); vibrate([200, 80, 200]);
  $$('[data-shot]').forEach((b) => b.onclick = () => { ON.hunterShot = b.dataset.shot; Current.save('on', 'onResult'); go('onResult'); });
};

/* ---------- Kết quả ---------- */
function onResolve() {
  const dead = new Set(ON.hanged || []);
  if (ON.hunterShot && [...dead].some((id) => onCardOf(id) === 'hunter')) dead.add(ON.hunterShot);
  const final = (p) => onCardOf(p.id);
  const deadWolf = ON.players.some((p) => dead.has(p.id) && final(p) === 'wolf');
  const deadTanner = ON.players.some((p) => dead.has(p.id) && final(p) === 'tanner');
  const wolvesIn = ON.players.some((p) => final(p) === 'wolf');
  const minionIn = ON.players.find((p) => final(p) === 'minion');
  const villageTeam = (p) => onTeamOf(final(p)) === 'village';
  let winners = []; let title = ''; let cls = 'neutral'; let emoji = '🏆';
  if (deadTanner) {
    winners = ON.players.filter((p) => dead.has(p.id) && final(p) === 'tanner');
    title = 'Kẻ chán đời thắng!'; emoji = '🥀';
    if (deadWolf) { winners = winners.concat(ON.players.filter(villageTeam)); title = 'Kẻ chán đời & phe Dân thắng!'; }
  } else if (deadWolf) {
    winners = ON.players.filter(villageTeam); title = 'Phe Dân thắng!'; cls = 'civ'; emoji = '🎉';
  } else if (wolvesIn) {
    winners = ON.players.filter((p) => onTeamOf(final(p)) === 'wolf'); title = 'Phe Sói thắng!'; cls = 'spy'; emoji = '🐺';
  } else if (dead.size === 0) {
    winners = ON.players.filter(villageTeam); title = 'Phe Dân thắng! (không có Sói, không ai chết)'; cls = 'civ'; emoji = '🎉';
  } else if (minionIn && !dead.has(minionIn.id)) {
    winners = [minionIn]; title = 'Tay sai thắng!'; cls = 'spy'; emoji = '🦹';
  } else if (minionIn && dead.has(minionIn.id)) {
    winners = ON.players.filter(villageTeam); title = 'Phe Dân thắng!'; cls = 'civ'; emoji = '🎉';
  } else {
    title = 'Không ai thắng: treo cổ nhầm người khi không có Sói!'; emoji = '😵';
  }
  return { dead, winners: winners.map((p) => p.id), title, cls, emoji };
}

SCREENS.onResult = () => {
  nav.back = () => go('home');
  const C = ONC();
  const R = onResolve();
  const pts = {};
  R.winners.forEach((id) => { pts[id] = onCardOf(id) === 'tanner' ? C.points.tannerWin : C.points.win; });
  if (!ON.saved) {
    ON.saved = true;
    addHistory({
      game: 'onenight', title: `Ma Sói Một Đêm · ${R.title}`,
      detail: `Treo cổ: ${[...R.dead].map((id) => ON.players[onPlayerIdx(id)].name).join(', ') || 'không ai'}`,
      players: ON.players.map((p) => ({ id: p.id, name: p.name })), points: pts, winners: R.winners,
    });
    Current.clear(); Wake.off(); Sound.go(); vibrate([100, 60, 100]);
  }
  const center = [0, 1, 2].map((k) => ON.cards[onCenterIdx(k)]);
  render(`
    ${topbar('Kết quả')}
    <div class="banner ${R.cls}"><div class="big">${R.emoji}</div><h2>${esc(R.title)}</h2>
      <div class="small">Bị treo cổ: <b>${[...R.dead].map((id) => esc(ON.players[onPlayerIdx(id)].name)).join(', ') || 'không ai'}</b></div></div>
    <div class="card"><table class="score"><tr><th>Người chơi</th><th>Lá cuối</th><th class="num">Điểm</th></tr>
      ${ON.players.map((p) => {
        const fin = onCardOf(p.id);
        return `<tr class="${R.winners.includes(p.id) ? 'top' : ''}"><td>${R.dead.has(p.id) ? '💀 ' : ''}${esc(p.name)}
          ${fin !== p.orig ? `<div class="small muted">lá đầu: ${onRoleLabel(p.orig)}</div>` : ''}${ON.hunterShot === p.id && R.dead.has(p.id) ? '<div class="small muted">bị Thợ săn kéo theo</div>' : ''}</td>
          <td>${onRoleLabel(fin)}</td><td class="num">${pts[p.id] ? '+' + pts[p.id] : 0}</td></tr>`;
      }).join('')}
    </table></div>
    <div class="card"><h2>Lá giữa bàn</h2><div class="comp">${center.map((r) => `<span class="badge">${onRoleLabel(r)}</span>`).join('')}</div></div>
    <div class="card"><h2>Diễn biến đêm</h2><div class="stack small">${ON.log.map((l) => `<div>${esc(l)}</div>`).join('') || '<div class="muted">Không có hành động nào.</div>'}</div></div>
    <button class="btn primary block" id="btnAgain">🔁 Ván mới (cùng người)</button>
    <div class="row"><button class="btn ghost grow" id="btnSetup">Đổi người/bộ lá</button><button class="btn ghost grow" id="btnBoard">🏆 Bảng điểm</button></div>
    <button class="btn ghost block" id="btnHome">Trang chủ</button>
  `);
  $('#btnAgain').onclick = onStart;
  $('#btnSetup').onclick = () => go('onSetup');
  $('#btnBoard').onclick = () => go('history');
  $('#btnHome').onclick = () => go('home');
};
