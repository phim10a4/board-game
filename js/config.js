/* =====================================================================
 *  CONFIG — TOÀN BỘ LUẬT & THAM SỐ CỦA APP NẰM Ở ĐÂY
 *  Muốn chỉnh luật, thời gian, điểm số... chỉ cần sửa file này.
 *  (Bộ từ mặc định nằm ở js/words.js, sửa được ngay trong app.)
 * ===================================================================== */
const CONFIG = {
  appName: 'Party Games',
  version: '1.1.0',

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

  // ---------- Lịch sử ----------
  history: {
    maxEntries: 300,
  },
};
