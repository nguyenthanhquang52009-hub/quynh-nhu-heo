/**
 * stubs.js — Local config + tự động đọc ảnh từ image/photos/
 */

// ── Stubs cần thiết ──────────────────────────────────────────────────────────
window.birthdayAPI = {
    getWebsiteIdFromURL:           () => null,
    getCurrentWebsiteId:           () => null,
    createShareableURL:            (id) => '?websiteId=' + id,
    clearWebsiteId:                () => {},
    createBirthdayWebsite:         async () => ({ success: false }),
    getBirthdayWebsiteByWebsiteId: async () => ({ success: false }),
};
window.initializePricingCalculator = () => {};
window.pricingCalculator           = null;
window.initWebSocket               = () => {};
window.cleanupPaymentState         = () => {};
window.socketManager               = { isSocketConnected: () => false, cleanup: () => {} };
localStorage.setItem('user_uid',   'local-user');
localStorage.setItem('user_email', 'local@test.com');

// ── Tự động đọc danh sách ảnh từ image/photos/ ──────────────────────────────
// Nếu dùng Firebase (có FIREBASE_IMAGES), không cần PHOTO_FILES
// Vercel/static hosting không hỗ trợ directory listing,
// nên cần liệt kê tên file ảnh trực tiếp ở đây.
window.PHOTO_FILES = (window.FIREBASE_IMAGES && window.FIREBASE_IMAGES.length)
    ? [] // Firebase cung cấp ảnh → bỏ qua local photos
    : ['1.jpg', '2.jpg', '3.jpg', '4.jpg', '5.jpg', '6.jpg'];

window._photosPromise = Promise.resolve();
