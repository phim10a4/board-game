'use strict';
/* =====================================================================
 *  BỘ NHỚ TẬP TRUNG — mọi dữ liệu của app nằm trong MỘT khối duy nhất
 *  (một khóa localStorage: CONFIG.storage.key), thuộc riêng app này.
 *
 *  Các mục được lưu (Store.SCHEMA):
 *    players      danh sách người chơi
 *    settings     cài đặt
 *    ucTopics     kho từ Undercover (đã gộp phần bạn sửa)
 *    huTopics     kho từ Heads Up
 *    wordsVersion phiên bản kho từ mặc định đã nạp
 *    usedPairs    các cặp Undercover đã chơi (chống lặp)
 *    usedWords    các từ Heads Up đã ra (chống lặp)
 *    usedLocations địa điểm "Ai là Điệp viên?" đã chơi (chống lặp)
 *    history      lịch sử ván
 *    session      buổi chơi hiện tại (bảng điểm)
 *    huTeams      cách chia đội Heads Up gần nhất
 *    current      ván đang chơi dở (để mở lại app chơi tiếp)
 *
 *  Ghi xuống máy có gom nhịp (debounce) để thao tác nhanh không bị giật,
 *  và luôn ghi ngay khi app bị ẩn/đóng.
 * ===================================================================== */
const Store = {
  SCHEMA: ['players', 'settings', 'ucTopics', 'huTopics', 'wordsVersion', 'usedPairs', 'usedWords', 'usedLocations', 'history', 'session', 'huTeams', 'current'],
  data: {},
  timer: null,

  load() {
    try {
      const raw = localStorage.getItem(CONFIG.storage.key);
      const parsed = raw ? JSON.parse(raw) : null;
      this.data = (parsed && parsed.data) || {};
    } catch (e) { this.data = {}; }
    // Xin trình duyệt giữ dữ liệu lâu dài (không tự dọn khi máy đầy bộ nhớ)
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  },
  get(key, def) {
    const v = this.data[key];
    return v === undefined ? JSON.parse(JSON.stringify(def ?? null)) : JSON.parse(JSON.stringify(v));
  },
  set(key, val) { this.data[key] = val; this.schedule(); },
  del(key) { delete this.data[key]; this.schedule(); },
  keys() { return Object.keys(this.data); },

  schedule() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), CONFIG.storage.writeDelayMs);
  },
  flush() {
    clearTimeout(this.timer); this.timer = null;
    try {
      localStorage.setItem(CONFIG.storage.key, JSON.stringify({ app: 'party-games', schema: CONFIG.storage.schemaVersion, savedAt: Date.now(), data: this.data }));
    } catch (e) {
      if (typeof toast === 'function') toast('Không lưu được dữ liệu (bộ nhớ máy đầy?)');
    }
  },
  // Sao lưu / khôi phục / xóa: cũng chỉ thao tác trên một khối này
  exportJSON() {
    const data = { ...this.data }; delete data.current;
    return JSON.stringify({ app: 'party-games', schema: CONFIG.storage.schemaVersion, exportedAt: Date.now(), data }, null, 1);
  },
  importJSON(text) {
    const json = JSON.parse(text);
    if (json.app !== 'party-games' || !json.data || typeof json.data !== 'object') throw new Error('bad file');
    this.data = json.data; this.flush();
  },
  wipe() { clearTimeout(this.timer); this.data = {}; localStorage.removeItem(CONFIG.storage.key); },
  // Dung lượng đang dùng (KB) — hiện ở màn Cài đặt
  sizeKB() { try { return Math.round((localStorage.getItem(CONFIG.storage.key) || '').length * 2 / 1024); } catch (e) { return 0; } },
};
window.addEventListener('pagehide', () => Store.flush());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') Store.flush(); });
