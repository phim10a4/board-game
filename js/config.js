/* =====================================================================
 *  CONFIG — TOÀN BỘ LUẬT & THAM SỐ CỦA APP NẰM Ở ĐÂY
 *  Muốn chỉnh luật, thời gian, điểm số... chỉ cần sửa file này.
 *  (Bộ từ mặc định nằm ở js/words.js, sửa được ngay trong app.)
 * ===================================================================== */
const CONFIG = {
  appName: 'Party Games',
  version: '1.4.1',

  // Bộ nhớ: toàn bộ dữ liệu nằm trong MỘT khối, xem js/storage.js
  storage: {
    key: 'party-games',     // tên khối dữ liệu (đổi đi = app như mới cài)
    schemaVersion: 1,
    writeDelayMs: 300,      // gom nhiều thay đổi liên tiếp thành 1 lần ghi
  },

  // ---------- Cài đặt mặc định (người dùng đổi được trong màn Cài đặt) ----------
  defaults: {
    soundOn: true,          // âm thanh báo
    vibrateOn: true,        // rung
    keepScreenOn: true,     // giữ màn hình sáng khi đang chơi
    mrWhiteOn: true,        // Undercover: gợi ý chia vai có Mr. White
    tiltInvert: false,      // Heads Up: đảo chiều nghiêng (nếu máy nhận ngược)
    huRoundSeconds: 60,     // Heads Up: thời gian mỗi lượt
    huTurnsPerPlayer: 1,    // Heads Up: mỗi người đoán mấy lượt
    ucDebateSeconds: 90,    // Undercover: thời gian tranh luận trước khi bỏ phiếu
    voiceOn: true,          // giọng đọc quản trò (Ma Sói)
    onPhaseSeconds: 15,     // Ma Sói Một Đêm: mỗi vai thức bao lâu
    onDiscussionSeconds: 300, // Ma Sói Một Đêm: thời gian thảo luận ban ngày
    spyRoundSeconds: 480,   // Điệp viên: thời gian mỗi ván
    voiceRate: 1.25,        // tốc độ giọng đọc quản trò (1 = bình thường của máy)
    wwDiscussionSeconds: 240, // Ma Sói đầy đủ: thời gian thảo luận mỗi ngày
    wwPhaseSeconds: 20,     // Ma Sói đầy đủ: thời gian tối đa mỗi vai thức dậy
  },

  // ---------- Đồng hồ đếm ngược ----------
  timer: {
    warnLastSeconds: 5,                 // mấy giây cuối thì kêu "tít" cảnh báo
    endVibratePattern: [400, 150, 400], // kiểu rung khi hết giờ (ms)
    warnVibrateMs: 60,
  },

  // ---------- UNDERCOVER ----------
  undercover: {
    minPlayers: 4,
    maxPlayers: 12,
    // Số gián điệp (spy) và Mr. White (white) theo số người.
    // Dân thường = tổng - spy - white. Tắt Mr. White thì suất đó thành Dân.
    roles: {
      4:  { spy: 1, white: 0 },   // 3 dân, 1 gián điệp
      5:  { spy: 1, white: 1 },   // 3 dân, 1 gián điệp, 1 Mr. White
      6:  { spy: 1, white: 1 },   // 4 dân, 1 gián điệp, 1 Mr. White
      7:  { spy: 2, white: 1 },   // 4 dân, 2 gián điệp, 1 Mr. White
      8:  { spy: 2, white: 1 },   // 5 dân, 2 gián điệp, 1 Mr. White
      9:  { spy: 2, white: 1 },
      10: { spy: 3, white: 1 },
      11: { spy: 3, white: 1 },
      12: { spy: 3, white: 1 },
    },
    // Giới hạn khi chỉnh tay số vai ở màn thiết lập (bảng trên chỉ là gợi ý mặc định)
    minSpies: 1,                  // ít nhất bao nhiêu gián điệp
    maxWhite: 2,                  // nhiều nhất bao nhiêu Mr. White
    minCivilianLead: 1,           // Dân phải nhiều hơn (Gián điệp + Mr. White) ít nhất bấy nhiêu người
    swapWordsRandomly: true,      // ngẫu nhiên từ nào là của dân / gián điệp
    mrWhiteCanStart: false,       // Mr. White có được nói đầu tiên không
    revealRoleOnElimination: true,// bị loại thì lộ vai
    mrWhiteGuessOnElimination: true, // Mr. White bị loại được đoán từ của dân
    guessIgnoreAccents: true,     // đoán từ không phân biệt dấu/hoa thường
    // Phe xâm nhập (gián điệp + Mr. White) thắng khi số Dân còn sống <= số này
    infiltratorsWinWhenCiviliansAtMost: 1,
    // Khi phe thắng: tính điểm cho cả người đã bị loại trong phe đó?
    pointsIncludeEliminated: true,
    points: { civilian: 2, spy: 10, white: 6 },
    // Chống lặp: app nhớ mọi cặp đã chơi, chơi hết cả kho mới quay vòng (xem màn "Bộ từ")
  },

  // ---------- HEADS UP ----------
  headsUp: {
    minPlayers: 2,
    durationOptions: [30, 45, 60, 90, 120], // lựa chọn thời gian mỗi lượt (giây)
    turnsOptions: [1, 2, 3],
    countdownSeconds: 3,          // đếm 3-2-1 trước khi hiện từ
    teamModeFromPlayers: 6,       // từ bấy nhiêu người trở lên thì mặc định chia đội
    defaultTeamCount: 2,
    maxTeamCount: 4,
    teamNames: ['Đội Đỏ', 'Đội Xanh', 'Đội Vàng', 'Đội Tím'],
    teamColors: ['#ff5c6c', '#3fa7ff', '#ffc53d', '#b47cff'],
    pointsCorrect: 1,
    teamWinBonus: 2,              // mỗi thành viên đội thắng được cộng thêm (bảng điểm buổi)
    individualWinBonus: 1,        // người thắng ở chế độ cá nhân được cộng thêm
    // Cảm biến nghiêng (đơn vị m/s², trọng lực ≈ 9.8)
    tiltThreshold: 6.5,           // nghiêng quá mức này mới tính
    neutralThreshold: 3.5,        // phải về thẳng đứng mới nhận lần nghiêng tiếp
    feedbackMs: 700,              // thời gian hiện "ĐÚNG!/BỎ QUA" giữa hai từ
  },

  // ---------- GIỌNG ĐỌC QUẢN TRÒ (giọng tiếng Việt có sẵn trên máy, không cần mạng) ----------
  voice: {
    lang: 'vi-VN',
    rateOptions: [1, 1.25, 1.5, 1.75],  // các mức tốc độ cho chọn ở Cài đặt (D.settings.voiceRate)
    rateLabels: { 1: 'Chậm', 1.25: 'Vừa', 1.5: 'Nhanh', 1.75: 'Rất nhanh' },
    pitch: 1,
  },

  // ---------- MA SÓI MỘT ĐÊM ----------
  oneNight: {
    minPlayers: 3,
    maxPlayers: 10,
    centerCards: 3,               // số lá úp giữa bàn
    // Các vai. team: village (phe Dân) · wolf (phe Sói) · tanner (phe riêng). max: tối đa bao nhiêu lá
    roles: {
      wolf:         { name: 'Sói',          emoji: '🐺', team: 'wolf',    max: 3, desc: 'Ban đêm thức dậy nhận mặt đồng bọn. Nếu là Sói duy nhất, được xem 1 lá giữa bàn. Phe Sói thắng nếu không Sói nào bị treo cổ.' },
      minion:       { name: 'Tay sai',      emoji: '🦹', team: 'wolf',    max: 1, desc: 'Biết ai là Sói (Sói không biết bạn). Thắng cùng phe Sói, kể cả khi chính bạn bị treo cổ.' },
      seer:         { name: 'Tiên tri',     emoji: '🔮', team: 'village', max: 1, desc: 'Xem lá của 1 người, hoặc 2 lá giữa bàn.' },
      robber:       { name: 'Đạo chích',    emoji: '🦝', team: 'village', max: 1, desc: 'Đổi lá của mình với 1 người khác rồi xem lá mới. Bạn thuộc phe của lá mới.' },
      troublemaker: { name: 'Kẻ gây rối',   emoji: '🌀', team: 'village', max: 1, desc: 'Tráo lá của 2 người khác (không được xem).' },
      drunk:        { name: 'Bợm nhậu',     emoji: '🍺', team: 'village', max: 1, desc: 'Đổi lá của mình với 1 lá giữa bàn mà không được xem. Bạn không biết mình là ai nữa!' },
      insomniac:    { name: 'Kẻ mất ngủ',   emoji: '🦉', team: 'village', max: 1, desc: 'Cuối đêm được xem lại lá của chính mình (có thể đã bị đổi).' },
      hunter:       { name: 'Thợ săn',      emoji: '🏹', team: 'village', max: 1, desc: 'Nếu bị treo cổ, người bạn bỏ phiếu cũng chết theo.' },
      tanner:       { name: 'Kẻ chán đời',  emoji: '🥀', team: 'tanner',  max: 1, desc: 'Bạn chỉ thắng khi chính mình bị treo cổ!' },
      villager:     { name: 'Dân làng',     emoji: '🧑‍🌾', team: 'village', max: 5, desc: 'Không có năng lực. Dùng suy luận để tìm ra Sói.' },
    },
    // Gợi ý bộ lá theo số người (tổng = số người + 3). Chỉnh tay được ở màn thiết lập.
    suggested: {
      3:  { wolf: 2, seer: 1, robber: 1, troublemaker: 1, villager: 1 },
      4:  { wolf: 2, seer: 1, robber: 1, troublemaker: 1, villager: 2 },
      5:  { wolf: 2, seer: 1, robber: 1, troublemaker: 1, drunk: 1, villager: 2 },
      6:  { wolf: 2, minion: 1, seer: 1, robber: 1, troublemaker: 1, drunk: 1, insomniac: 1, villager: 1 },
      7:  { wolf: 2, minion: 1, seer: 1, robber: 1, troublemaker: 1, drunk: 1, insomniac: 1, hunter: 1, villager: 1 },
      8:  { wolf: 2, minion: 1, seer: 1, robber: 1, troublemaker: 1, drunk: 1, insomniac: 1, hunter: 1, tanner: 1, villager: 1 },
      9:  { wolf: 2, minion: 1, seer: 1, robber: 1, troublemaker: 1, drunk: 1, insomniac: 1, hunter: 1, tanner: 1, villager: 2 },
      10: { wolf: 2, minion: 1, seer: 1, robber: 1, troublemaker: 1, drunk: 1, insomniac: 1, hunter: 1, tanner: 1, villager: 3 },
    },
    // Thứ tự gọi dậy ban đêm (vai không có trong bộ lá thì bỏ qua)
    nightOrder: ['wolf', 'minion', 'seer', 'robber', 'troublemaker', 'drunk', 'insomniac'],
    // Mỗi vai thức bao lâu. Cố định cho mọi vai, kể cả vai đang nằm giữa bàn,
    // để không ai đoán được qua thời gian.
    phaseSeconds: 15,
    phaseOptions: [10, 15, 20, 30],
    pauseBetweenMs: 1500,
    discussionSeconds: 300,
    discussionOptions: [180, 300, 420, 600],
    minVotesToDie: 2,             // cần ít nhất bấy nhiêu phiếu mới bị treo cổ
    points: { win: 3, tannerWin: 5 },
    // Kịch bản giọng đọc
    script: {
      intro: 'Màn đêm buông xuống. Mọi người hãy nhắm mắt lại, và úp tay ra giữa bàn.',
      wolf:         { wake: 'Sói, hãy mở mắt ra và cầm điện thoại.', sleep: 'Sói, hãy đặt điện thoại xuống và nhắm mắt lại.' },
      minion:       { wake: 'Tay sai, hãy mở mắt ra và cầm điện thoại để biết ai là Sói.', sleep: 'Tay sai, hãy nhắm mắt lại.' },
      seer:         { wake: 'Tiên tri, hãy mở mắt ra. Bạn được xem lá của một người, hoặc hai lá giữa bàn.', sleep: 'Tiên tri, hãy nhắm mắt lại.' },
      robber:       { wake: 'Đạo chích, hãy mở mắt ra. Bạn được đổi lá với một người, rồi xem lá mới của mình.', sleep: 'Đạo chích, hãy nhắm mắt lại.' },
      troublemaker: { wake: 'Kẻ gây rối, hãy mở mắt ra. Bạn được tráo lá của hai người khác.', sleep: 'Kẻ gây rối, hãy nhắm mắt lại.' },
      drunk:        { wake: 'Bợm nhậu, hãy mở mắt ra, và đổi lá của mình với một lá giữa bàn.', sleep: 'Bợm nhậu, hãy nhắm mắt lại.' },
      insomniac:    { wake: 'Kẻ mất ngủ, hãy mở mắt ra và xem lại lá của mình.', sleep: 'Kẻ mất ngủ, hãy nhắm mắt lại.' },
      dawn: 'Trời sáng rồi! Mọi người hãy mở mắt ra. Ai là Sói đây?',
      vote: 'Hết giờ thảo luận. Ba, hai, một, chỉ tay bỏ phiếu!',
    },
  },

  // ---------- AI LÀ ĐIỆP VIÊN? ----------
  spy: {
    minPlayers: 3,
    maxPlayers: 12,
    suggestedSpies: { 3: 1, 8: 2 },  // từ 3 người: 1 điệp viên · từ 8 người: 2 (chỉnh tay được)
    maxSpies: 2,
    roundSeconds: 480,
    roundOptions: [300, 420, 480, 600],
    showRoles: true,              // dân thường được giao thêm vai ở địa điểm
    // Bắt nhầm người thì điệp viên thắng; bắt đúng 1 điệp viên là dân thắng
    points: { spyCaughtCivilian: 2, spyWinsByGuess: 4, spyWinsByTime: 2, spyWinsByWrongAccuse: 3 },
  },

  // ---------- MA SÓI ĐẦY ĐỦ (nhiều đêm, app làm quản trò) ----------
  werewolf: {
    minPlayers: 5,
    maxPlayers: 18,
    // team: village (phe Dân) · wolf (phe Sói) · white (Sói trắng, phe riêng)
    // max: tối đa bao nhiêu người giữ vai này · wolfish: Tiên tri/Cáo soi ra là Sói
    roles: {
      wolf:     { name: 'Sói',          emoji: '🐺', team: 'wolf',    max: 5, desc: 'Mỗi đêm cùng đồng bọn chọn 1 người để cắn. Phe Sói thắng khi số Sói bằng hoặc nhiều hơn số người còn lại.' },
      alpha:    { name: 'Sói đầu đàn',  emoji: '👑', team: 'wolf',    max: 1, desc: 'Thức cùng bầy Sói. Một lần trong ván được biến người bị cắn thành Sói thay vì giết.' },
      white:    { name: 'Sói trắng',    emoji: '🤍', team: 'white',   max: 1, desc: 'Thức cùng bầy Sói nhưng là phe riêng. Cứ đêm chẵn được giết 1 con Sói. Chỉ thắng khi là người cuối cùng còn sống.' },
      seer:     { name: 'Tiên tri',     emoji: '🔮', team: 'village', max: 1, desc: 'Mỗi đêm soi 1 người, biết người đó có phải Sói không.' },
      guard:    { name: 'Bảo vệ',       emoji: '🛡️', team: 'village', max: 1, desc: 'Mỗi đêm bảo vệ 1 người khỏi bị Sói cắn (được tự bảo vệ mình). Không được bảo vệ cùng 1 người 2 đêm liền.' },
      witch:    { name: 'Phù thủy',     emoji: '🧙', team: 'village', max: 1, desc: 'Có 1 bình cứu (cứu người bị Sói cắn, kể cả chính mình) và 1 bình độc (giết 1 người). Mỗi bình dùng 1 lần cả ván.' },
      hunter:   { name: 'Thợ săn',      emoji: '🏹', team: 'village', max: 1, desc: 'Khi chết được bắn chết 1 người bất kỳ (bị đầu độc thì không được bắn).' },
      cupid:    { name: 'Cupid',        emoji: '💘', team: 'village', max: 1, desc: 'Đêm đầu ghép đôi 2 người. Một người chết thì người kia chết theo. Nếu đôi đó khác phe, họ thành phe riêng và Cupid thắng cùng họ.' },
      halfwolf: { name: 'Bán sói',      emoji: '🌗', team: 'village', max: 1, desc: 'Ban đầu là Dân. Bị Sói cắn thì không chết mà hóa thành Sói, từ đêm sau thức cùng bầy Sói.' },
      idiot:    { name: 'Thằng ngốc',   emoji: '🤪', team: 'village', max: 1, desc: 'Bị dân treo cổ thì lộ vai và không chết, nhưng từ đó mất quyền bỏ phiếu.' },
      elder:    { name: 'Già làng',     emoji: '👴', team: 'village', max: 1, desc: 'Chịu được 1 lần Sói cắn. Nếu bị dân treo cổ, mọi vai đặc biệt phe Dân mất hết năng lực.' },
      fox:      { name: 'Cáo',          emoji: '🦊', team: 'village', max: 1, desc: 'Mỗi đêm chọn 1 người, biết trong người đó và 2 người ngồi hai bên có Sói không. Không có Sói thì mất năng lực.' },
      villager: { name: 'Dân làng',     emoji: '🧑‍🌾', team: 'village', max: 12, desc: 'Không có năng lực. Ban ngày suy luận và bỏ phiếu tìm Sói.' },
    },
    // Gợi ý bộ vai theo số người (tổng = số người). Đông người thì thêm vai đặc biệt.
    // Chỉnh tay được ở màn thiết lập. Số người lớn hơn bảng: thêm Dân làng.
    suggested: {
      5:  { wolf: 1, seer: 1, guard: 1, villager: 2 },
      6:  { wolf: 2, seer: 1, guard: 1, villager: 2 },
      7:  { wolf: 2, seer: 1, guard: 1, villager: 3 },
      8:  { wolf: 2, seer: 1, guard: 1, witch: 1, villager: 3 },
      9:  { wolf: 2, seer: 1, guard: 1, witch: 1, hunter: 1, villager: 3 },
      10: { wolf: 2, seer: 1, guard: 1, witch: 1, hunter: 1, idiot: 1, cupid: 1, villager: 2 },
      11: { wolf: 2, seer: 1, guard: 1, witch: 1, hunter: 1, idiot: 1, cupid: 1, halfwolf: 1, villager: 2 },
      12: { wolf: 2, alpha: 1, seer: 1, guard: 1, witch: 1, hunter: 1, idiot: 1, cupid: 1, halfwolf: 1, villager: 2 },
      13: { wolf: 2, alpha: 1, seer: 1, guard: 1, witch: 1, hunter: 1, idiot: 1, cupid: 1, halfwolf: 1, elder: 1, villager: 2 },
      14: { wolf: 2, alpha: 1, seer: 1, guard: 1, witch: 1, hunter: 1, idiot: 1, cupid: 1, halfwolf: 1, elder: 1, fox: 1, villager: 2 },
      15: { wolf: 2, alpha: 1, white: 1, seer: 1, guard: 1, witch: 1, hunter: 1, idiot: 1, cupid: 1, halfwolf: 1, elder: 1, fox: 1, villager: 2 },
      16: { wolf: 3, alpha: 1, white: 1, seer: 1, guard: 1, witch: 1, hunter: 1, idiot: 1, cupid: 1, halfwolf: 1, elder: 1, fox: 1, villager: 2 },
      17: { wolf: 3, alpha: 1, white: 1, seer: 1, guard: 1, witch: 1, hunter: 1, idiot: 1, cupid: 1, halfwolf: 1, elder: 1, fox: 1, villager: 3 },
      18: { wolf: 4, alpha: 1, white: 1, seer: 1, guard: 1, witch: 1, hunter: 1, idiot: 1, cupid: 1, halfwolf: 1, elder: 1, fox: 1, villager: 3 },
    },
    // Thứ tự gọi dậy ban đêm. cupid & lovers: chỉ đêm đầu · white: chỉ đêm chẵn
    nightOrder: ['cupid', 'lovers', 'halfwolf', 'guard', 'wolf', 'white', 'witch', 'seer', 'fox'],
    // Vai đặc biệt phe Dân bị mất năng lực khi Già làng bị treo cổ
    powerRoles: ['seer', 'guard', 'witch', 'hunter', 'fox'],
    // Vai đã chết vẫn được gọi dậy để không ai đoán ra vai nào đã chết
    callDeadRoles: true,
    phaseSeconds: 20,             // tối đa mỗi vai thức bao lâu (làm xong sớm thì sang vai sau)
    phaseOptions: [15, 20, 30, 45],
    // Vai đã chết: đồng hồ vẫn đếm từ đủ thời gian như vai còn sống, rồi dừng ở một
    // thời điểm ngẫu nhiên trong khoảng này (giây), giống người thật làm xong rồi đặt máy
    deadRoleSeconds: [6, 12],
    pauseBetweenMs: 1200,
    discussionSeconds: 240,
    discussionOptions: [120, 180, 240, 300, 420],
    rules: {
      guardSelf: true,            // Bảo vệ được tự bảo vệ mình
      guardSameTwice: false,      // được bảo vệ cùng 1 người 2 đêm liền không
      witchSaveSelf: true,        // Phù thủy được dùng bình cứu cho chính mình
      witchBothSameNight: true,   // được dùng cả 2 bình trong cùng 1 đêm
      hunterShootsWhenPoisoned: false, // Thợ săn bị đầu độc thì không được bắn
      revealRoleOnDeath: false,   // người chết KHÔNG lộ vai; cuối ván mới lật bài tất cả
      firstNightKill: true,       // đêm đầu Sói có được cắn không
      cupidSelf: true,            // Cupid được ghép chính mình
      elderExtraLives: 1,         // Già làng chịu được bấy nhiêu lần Sói cắn
      elderHangedPenalty: true,   // Già làng bị treo cổ: vai đặc biệt phe Dân mất năng lực
      idiotSurvivesHanging: true, // Thằng ngốc bị treo lần đầu thì không chết
      foxLosesPowerOnMiss: true,  // Cáo soi không thấy Sói thì mất năng lực
      whiteKillEvery: 2,          // Sói trắng được giết Sói mỗi bấy nhiêu đêm (đêm 2, 4, …)
    },
    points: { win: 3, survive: 1 }, // thắng: +3 · thắng mà còn sống: +1 nữa
    script: {
      intro: 'Màn đêm buông xuống. Cả làng hãy nhắm mắt lại.',
      cupid:    { wake: 'Cupid, hãy mở mắt ra, cầm điện thoại và chọn hai người để ghép đôi.', sleep: 'Cupid, hãy đặt điện thoại xuống và nhắm mắt lại.' },
      lovers:   { wake: 'Hai người vừa được ghép đôi, hãy mở mắt ra, cầm điện thoại và nhìn nhau.', sleep: 'Đôi tình nhân, hãy đặt điện thoại xuống và nhắm mắt lại.' },
      halfwolf: { wake: 'Bán sói, hãy mở mắt ra và cầm điện thoại để xem mình đã hóa Sói chưa.', sleep: 'Bán sói, hãy nhắm mắt lại.' },
      guard:    { wake: 'Bảo vệ, hãy mở mắt ra, cầm điện thoại và chọn người muốn bảo vệ đêm nay.', sleep: 'Bảo vệ, hãy đặt điện thoại xuống và nhắm mắt lại.' },
      wolf:     { wake: 'Sói, hãy mở mắt ra. Các Sói hãy thống nhất chọn một người để cắn.', sleep: 'Sói, hãy đặt điện thoại xuống và nhắm mắt lại.' },
      white:    { wake: 'Sói trắng, hãy mở mắt ra. Bạn có muốn giết một con Sói không?', sleep: 'Sói trắng, hãy nhắm mắt lại.' },
      witch:    { wake: 'Phù thủy, hãy mở mắt ra và cầm điện thoại.', sleep: 'Phù thủy, hãy nhắm mắt lại.' },
      seer:     { wake: 'Tiên tri, hãy mở mắt ra và chọn một người để soi.', sleep: 'Tiên tri, hãy nhắm mắt lại.' },
      fox:      { wake: 'Cáo, hãy mở mắt ra và chọn một người để đánh hơi.', sleep: 'Cáo, hãy nhắm mắt lại.' },
      dawn: 'Trời sáng rồi! Cả làng hãy mở mắt ra.',
      noDeath: 'Đêm qua là một đêm bình yên, không ai chết cả.',
      deaths: 'Đêm qua, có người đã ra đi:',
      vote: 'Hết giờ thảo luận. Cả làng hãy bỏ phiếu chọn người bị treo cổ.',
      hunter: 'Thợ săn đã chết. Thợ săn hãy chọn một người để bắn.',
      villageWins: 'Toàn bộ Sói đã bị tiêu diệt. Phe Dân làng chiến thắng!',
      wolfWins: 'Sói đã áp đảo dân làng. Phe Sói chiến thắng!',
      whiteWins: 'Sói trắng là kẻ sống sót cuối cùng. Sói trắng chiến thắng!',
      loversWins: 'Chỉ còn lại đôi tình nhân. Tình yêu đã chiến thắng!',
      nobodyWins: 'Không còn ai sống sót. Không ai chiến thắng.',
    },
  },

  // ---------- Lịch sử ----------
  history: {
    maxEntries: 300,
  },
};
