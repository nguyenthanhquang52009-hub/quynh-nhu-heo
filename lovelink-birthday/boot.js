/* Bản sao offline của trang Happy Birthday (lovelink.art/birthday/?id=lnjejzg4ewo6)
   Dữ liệu được nhúng sẵn — không cần Firebase / mạng. */
(function () {
  window.IS_PREVIEW = false;

  /* ── Dữ liệu món quà (lấy từ Firestore customers/lnjejzg4ewo6) ── */
  window.FIREBASE_ENTER_NAME    = 'Quỳnh Như';
  window.FIREBASE_SEQUENCE_NAME = 'QUỲNH NHƯ';
  window.FIREBASE_WISHES = [
    'Happy Birthday Quỳnh Như 💗💗💗',
    'Chúc em sinh nhật vui vẻ, mãi xinh đẹp và hạnh phúc nhé!',
    'I LOVE YOU SO MUCH! 💕💕💕'
  ];
  window.FIREBASE_IMAGES = [
    './images/1.jpg',
    './images/2.jpg',
    './images/3.jpg',
    './images/4.jpg',
    './images/5.jpg',
    './images/6.jpg'
  ];
  window.FIREBASE_SONG = './audio/music.mp3';

  /* Tên hiển thị trên màn hình mở đầu */
  var esSub = document.getElementById('es-sub');
  if (esSub) esSub.textContent = window.FIREBASE_ENTER_NAME;

  function loadScripts(urls) {
    return urls.reduce(function (chain, url) {
      return chain.then(function () {
        return new Promise(function (resolve) {
          var s = document.createElement('script');
          s.src = url;
          s.onload = function () { resolve(); };
          s.onerror = function () { console.error('Không tải được', url); resolve(); };
          document.head.appendChild(s);
        });
      });
    }, Promise.resolve());
  }

  function start() {
    initializeDefaultSettings();
    createPages();
    var audio = document.getElementById('birthdayAudio');
    if (window.settings.music) {
      audio.src = window.settings.music;
      audio.load();
    }
    matrixChars = window.settings.matrixText.split('');
    window.isWebsiteReady = true;
    window.__ES_READY = true;   // enter-screen.js chờ cờ này
  }

  loadScripts(['lang.js', 'settings.js', 'stubs.js', 'clock-reveal.js', 'birthday-greeting.js', 'ui.js'])
    .then(start)
    .catch(function (err) { console.error('[birthday]', err); });
})();
