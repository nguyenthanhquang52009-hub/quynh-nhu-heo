const settingsButton = document.getElementById('settingsButton');
const settingsModal = document.getElementById('settingsModal');
const closeModal = document.querySelector('.close');
let pages = [];
const applySettingsButton = document.getElementById('applySettings');
/* Nhạc mặc định = bài đầu tiên của theme birthday trong editor
   (love_link/themes/birthday.js songs[0]). Đơn chưa có settings/music_birthday
   sẽ phát đúng bài editor đang hiển thị. Thư mục music/ local đã bị xóa. */
const DEFAULT_MUSIC = 'https://res.cloudinary.com/dxbqm3kbo/video/upload/q_auto,f_auto,br_128k/v1778311872/vxcons7z8gmyepnctyo2.mp3';
let settings = {
    music: DEFAULT_MUSIC,
    countdown: 3,
    matrixText: 'HAPPYBIRTHDAY',
    matrixColor1: '#ff69b4',
    matrixColor2: '#ff1493',
    sequence: 'HAPPY|BIRTHDAY|TO|QUỲNH NHƯ|❤',
    sequenceColor: '#ff69b4',
    gift: '',
    enableBook: true,
    enableHeart: true,
    isSave: false,
    pages: [
        { image: './image/theend.webp' },
        { image: './image/photos/7.png', content: 'Happy Birthday Quỳnh Như 💗' },
        { image: './image/photos/16.png' },
        { image: './image/photos/24.png', content: 'Chúc em sinh nhật vui vẻ, mãi xinh đẹp và hạnh phúc nhé!' },
        { image: './image/photos/7.png' },
        { image: './image/theend.webp', content: 'I LOVE YOU SO MUCH! 💕' }
    ],
};

// Biến global để lưu trạng thái checkbox isSave
window.lastIsSaveState = false;

const musicOptions = [
    { value: './music/happy-birthday.mp3', label: 'Happy Birthday (Miễn phí)' },
    { value: './music/happybirthday.mp3', label: 'Happy Birthday (Phiên bản 2)' },
    { value: './music/happybirthday_domixi.mp3', label: 'Happy Birthday (Độ Mixi)' },
    { value: './music/happybirtday_uia.mp3', label: 'Happy Birthday (Mèo UIA)' },
    { value: './music/music.mp3', label: 'Happy Birthday (Instrumental)' },
    { value: './music/postcardnam.mp3', label: 'Happy Birthday Podcast (Nam)' },
    { value: './music/podcardnu.mp3', label: 'Happy Birthday Podcast (Nữ)' },
    { value: './music/givemeyourforever.mp3', label: 'Give Me Your Forever' },
    { value: './music/perfect.mp3', label: 'Perfect' },
    { value: './music/phepmau.mp3', label: 'Phép màu' },
    { value: './music/lambantraianhe.mp3', label: 'Làm bạn trai anh nhé' },
    { value: './music/denbenanh.mp3', label: 'Đến bên anh' },
    { value: './music/anhnangcuaanh.mp3', label: 'Ánh nắng của anh' },
    { value: './music/dunglamtraitimanhdau.mp3', label: 'Đừng làm trái tim anh đau' },
    { value: './music/buiphan.mp3', label: 'Bụi phấn' },
    { value: './music/buocnhevaotimanh.mp3', label: 'Bước nhẹ vào tim anh' },
    { value: './music/codoidieu.mp3', label: 'Có đôi điều' },
    { value: './music/coem.mp3', label: 'Có em' },
    { value: './music/emnay.mp3', label: 'Em này' },
    { value: './music/emlacogiaovungcao.mp3', label: 'Em là cô giáo vùng cao' },
    { value: './music/emlacogiaovungcaoremix.mp3', label: 'Em là cô giáo vùng cao (Remix)' },
    { value: './music/lathuguithay.mp3', label: 'Lá thư gửi thầy' },
    { value: './music/loithayco.mp3', label: 'Lời thầy cô' },
    { value: './music/nguoithay.mp3', label: 'Người thầy' },
    { value: './music/nguoigieomamxanh.mp3', label: 'Người gieo mầm xanh' },
    { value: './music/nguoidautien.mp3', label: 'Người đầu tiên' },
    { value: './music/motdoi.mp3', label: 'Một đời' },
    { value: './music/minhcungnhaudongbang.mp3', label: 'Mình cùng nhau đóng băng' },
    { value: './music/neunhucohaitraitim.mp3', label: 'Nếu như có hai trái tim' },
    { value: './music/ngayxuaay.mp3', label: 'Ngày xưa ấy' },
    { value: './music/Như 1 vì tinh tú.mp3', label: 'Như 1 vì tinh tú' },
    { value: './music/tinhyeudieuky.mp3', label: 'Tình yêu diệu kỳ' },
    { value: './music/trentinhbanduoitinhyeu.mp3', label: 'Trên tình bạn dưới tình yêu' },
    { value: './music/tungngayyeuem.mp3', label: 'Từng ngày yêu em' },
    { value: './music/yeuemratnhieu.mp3', label: 'Yêu em rất nhiều' },
    { value: './music/suynghitronganh.mp3', label: 'Suy nghĩ trong anh' }
];
const gifOptions = [
    { value: '', label: 'None' },
    { value: './gif/happy.gif', label: 'Gif1' },
    { value: './gif/Cat Love GIF by KIKI.gif', label: 'Gif2' },
    { value: './gif/Happy-Birthday-GIF-by-BREAD-TR-unscreen.gif', label: 'Gif3' },
    { value: './gif/happy2.gif', label: 'Gif4' },
    { value: './gif/happy3.gif', label: 'Gif5' },
];
const musicPreviewButton = document.getElementById('musicPreviewButton');
const musicPreviewStatus = document.getElementById('musicPreviewStatus');
const musicPreviewAudio = new Audio();
musicPreviewAudio.preload = 'auto';
let currentPreviewTrack = '';

function getSelectedMusicLabel() {
    const musicSelect = document.getElementById('backgroundMusic');
    if (!musicSelect) return '';
    const selectedOption = musicSelect.options[musicSelect.selectedIndex];
    return selectedOption ? selectedOption.textContent : '';
}

function getIdlePreviewMessage() {
    const label = getSelectedMusicLabel();
    return label ? `Đã chọn: ${label}` : 'Chọn bài nhạc rồi nhấn "Nghe thử"';
}

function setMusicPreviewState({ message, isPlaying }) {
    if (musicPreviewButton) {
        musicPreviewButton.textContent = isPlaying ? '⏸ Dừng nghe thử' : '▶ Nghe thử';
        if (isPlaying) {
            musicPreviewButton.classList.add('playing');
        } else {
            musicPreviewButton.classList.remove('playing');
        }
    }
    if (musicPreviewStatus && message) {
        musicPreviewStatus.textContent = message;
    }
}

function stopMusicPreview(customMessage) {
    musicPreviewAudio.pause();
    musicPreviewAudio.currentTime = 0;
    currentPreviewTrack = '';
    setMusicPreviewState({
        message: customMessage || getIdlePreviewMessage(),
        isPlaying: false
    });
}

function handleMusicPreview() {
    const musicSelect = document.getElementById('backgroundMusic');
    if (!musicSelect || !musicSelect.value) {
        setMusicPreviewState({
            message: 'Vui lòng chọn một bài nhạc trước khi nghe thử',
            isPlaying: false
        });
        return;
    }

    const selectedSrc = musicSelect.value;
    const selectedLabel = getSelectedMusicLabel();

    if (currentPreviewTrack === selectedSrc && !musicPreviewAudio.paused) {
        stopMusicPreview();
        return;
    }

    currentPreviewTrack = selectedSrc;
    musicPreviewAudio.pause();
    musicPreviewAudio.currentTime = 0;
    musicPreviewAudio.src = selectedSrc;

    musicPreviewAudio.play().then(() => {
        setMusicPreviewState({
            message: `Đang phát: ${selectedLabel}`,
            isPlaying: true
        });
    }).catch(error => {
        console.error('Không thể phát nhạc xem thử:', error);
        stopMusicPreview('Không phát được bản nghe thử. Vui lòng thử lại.');
    });
}

function attachMusicSelectChangeListener() {
    const musicSelect = document.getElementById('backgroundMusic');
    if (!musicSelect) return;
    musicSelect.onchange = () => {
        stopMusicPreview();
    };
}

if (musicPreviewButton) {
    musicPreviewButton.addEventListener('click', handleMusicPreview);
}

musicPreviewAudio.addEventListener('ended', () => stopMusicPreview());
musicPreviewAudio.addEventListener('pause', () => {
    if (musicPreviewAudio.currentTime === 0) {
        setMusicPreviewState({
            message: getIdlePreviewMessage(),
            isPlaying: false
        });
    }
});
musicPreviewAudio.addEventListener('error', () => {
    stopMusicPreview('Không phát được bản nghe thử. Vui lòng thử lại.');
});

stopMusicPreview();

// Định nghĩa các mẫu màu sẵn (chỉ 3 mẫu + tùy chỉnh)
const colorThemes = {
    pink: {
        matrixColor1: '#ff69b4',
        matrixColor2: '#ff1493',
        sequenceColor: '#ff69b4',
        name: 'Hồng ngọt ngào'
    },
    blue: {
        matrixColor1: '#87ceeb',
        matrixColor2: '#4169e1',
        sequenceColor: '#1e90ff',
        name: 'Xanh dương mát mẻ'
    },
    purple: {
        matrixColor1: '#dda0dd',
        matrixColor2: '#9370db',
        sequenceColor: '#8a2be2',
        name: 'Tím mộng mơ'
    },
    custom: {
        matrixColor1: '#ffb6c1',
        matrixColor2: '#ffc0cb',
        sequenceColor: '#d39b9b',
        name: 'Tùy chỉnh màu'
    }
};

// Tạo hàm reset chung có thể tái sử dụng
function resetWebsiteState() {

    // Reset website state
    const book = document.getElementById('book');
    const bookContainer = document.querySelector('.book-container');
    const canvas = document.querySelector('.canvas');
    const matrixCanvas = document.getElementById('matrix-rain');
    const giftImageElement = document.getElementById('gift-image');
    const contentDisplay = document.getElementById('contentDisplay');
    const fireworkContainer = document.getElementById('fireworkContainer');
    const birthdayAudio = document.getElementById('birthdayAudio');

    S.initialized = false;
    // Ẩn sao khi reset
    if (typeof hideStars === 'function') {
        hideStars();
    }

    // Hide book and related elements
    if (book) {
        book.style.display = 'none';
        book.classList.remove('show');
    }
    if (bookContainer) {
        bookContainer.style.display = 'none';
        bookContainer.classList.remove('show');
    }
    if (contentDisplay) {
        contentDisplay.classList.remove('show');
    }
    if (giftImageElement) {
        giftImageElement.style.display = 'none';
        giftImageElement.style.animation = '';
    }
    if (fireworkContainer) {
        fireworkContainer.style.display = 'none';
        fireworkContainer.style.opacity = '0';
        fireworkContainer.innerHTML = '';
    }

    // Remove any existing heart photos
    const photos = document.querySelectorAll('.photo');
    photos.forEach(photo => photo.remove());

    // Reset canvas visibility
    if (canvas) {
        canvas.style.display = 'block';
    }
    if (matrixCanvas) {
        matrixCanvas.style.display = 'block';
    }

    // Reset book state
    if (typeof currentPage !== 'undefined') {
        currentPage = 0;
    }
    if (typeof isBookFinished !== 'undefined') {
        isBookFinished = false;
    }
    if (typeof isFlipping !== 'undefined') {
        isFlipping = false;
    }
    const allPages = document.querySelectorAll('.page');
    allPages.forEach(page => {
        page.classList.remove('flipped', 'flipping');
    });

    // Apply music settings - chỉ set src nếu thay đổi
    if (birthdayAudio && window.settings) {
        var newMusicSrc = new URL(window.settings.music, location.href).href;
        if (birthdayAudio.src !== newMusicSrc) {
            birthdayAudio.src = window.settings.music;
        }
        if (typeof isPlaying !== 'undefined' && isPlaying) {
            birthdayAudio.play().catch(function() {});
        }
    }

    // Reset and restart matrix rain với màu mới
    if (window.settings && typeof matrixChars !== 'undefined') {
        matrixChars = window.settings.matrixText.split('');

        if (typeof matrixInterval !== 'undefined' && matrixInterval) {
            clearInterval(matrixInterval);
            matrixInterval = null;
            if (matrixCanvas) {
                const matrixCtx = matrixCanvas.getContext('2d');
                matrixCtx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
            }
        }
        if (typeof initMatrixRain === 'function') {
            initMatrixRain();
        }
    }

    // Update gift image
    if (giftImageElement && window.settings) {
        if (window.settings.gift && window.settings.gift !== '') {
            giftImageElement.src = window.settings.gift;
        } else {
            giftImageElement.src = '';
        }
    }

    // ✅ Update pages and recreate book với debug
    if (window.settings && window.settings.pages) {
        pages = window.settings.pages;
        createPages();
    }

    // Reset and restart the sequence với màu mới
    if (typeof S !== 'undefined' && S.UI && window.settings) {
        S.UI.reset(true);
        const sequence = `|#countdown ${window.settings.countdown}|${window.settings.sequence}|#gift|`;
        S.UI.simulate(sequence);
    }

}

// Function để khởi tạo default settings
// ✅ Dùng `settings` đầu file làm nguồn duy nhất — chỉ cần sửa 1 chỗ ở trên
function initializeDefaultSettings() {

    /* ══ FIREBASE OVERRIDE ═══════════════════════════════════════
       Nếu có dữ liệu từ Firebase (qua admin), ghi đè settings
    ════════════════════════════════════════════════════════════ */
    if (window.FIREBASE_ENTER_NAME || window.FIREBASE_SEQUENCE_NAME || window.FIREBASE_SONG || window.FIREBASE_IMAGES || window.FIREBASE_WISHES) {
      // Tên trong chuỗi chữ nổi
      var seqName = window.FIREBASE_SEQUENCE_NAME || window.FIREBASE_ENTER_NAME || '';
      if (seqName) {
        settings.sequence = 'HAPPY|BIRTHDAY|TO|' + seqName + '|❤';
        settings.matrixText = 'HAPPYBIRTHDAY' + seqName.replace(/\s/g, '');
      }

      // Nhạc nền (thêm f_auto nếu URL Cloudinary chưa có transform)
      if (window.FIREBASE_SONG) {
        settings.music = (typeof cloudinaryDeliver === 'function')
          ? cloudinaryDeliver(window.FIREBASE_SONG)
          : window.FIREBASE_SONG;
      }

      // Ảnh → trang sách (ảnh user từ Cloudinary, bìa dùng ảnh local)
      if (window.FIREBASE_IMAGES && window.FIREBASE_IMAGES.length) {
        var fbPages = [{ image: './image/theend.webp' }]; // Bìa mặc định (local)
        window.FIREBASE_IMAGES.forEach(function(url) {
          // Thêm f_auto nếu URL Cloudinary chưa có transform
          var deliverUrl = (typeof cloudinaryDeliver === 'function') ? cloudinaryDeliver(url) : url;
          fbPages.push({ image: deliverUrl });
        });

        // Phân bố lời chúc vào các trang ảnh (bỏ qua trang bìa).
        // Sách hiển thị 1 lời chúc cho mỗi lần lật "tờ" (mỗi tờ = 2 trang),
        // nên sức chứa an toàn = số tờ = ceil(số trang / 2). Nếu lời chúc
        // nhiều hơn sức chứa, phần dư ("overflow") sẽ tràn sang khung lời
        // chúc canh giữa màn hình sau khi lật hết sách — không mất câu nào.
        var wishes = window.FIREBASE_WISHES || [];
        var photoPages = fbPages.slice(1);
        if (wishes.length > 0 && photoPages.length > 0) {
          var bookCapacity = Math.max(1, Math.ceil(fbPages.length / 2));
          var onBook = wishes.slice(0, bookCapacity);
          var overflow = wishes.slice(bookCapacity);

          if (onBook.length === 1) {
            // 1 lời chúc → đặt ở trang cuối cho ấn tượng
            photoPages[photoPages.length - 1].content = onBook[0];
          } else {
            // Rải đều theo thứ tự, các vị trí phân biệt (không đè mất),
            // lời chúc đầu ở trang đầu, lời chúc cuối ở trang cuối.
            for (var wi = 0; wi < onBook.length; wi++) {
              var targetIdx = Math.round(wi * (photoPages.length - 1) / (onBook.length - 1));
              if (targetIdx < 0) targetIdx = 0;
              if (targetIdx > photoPages.length - 1) targetIdx = photoPages.length - 1;
              photoPages[targetIdx].content = onBook[wi];
            }
          }

          if (overflow.length) settings.overflowWishes = overflow;
        }

        settings.pages = fbPages;
        settings.enableBook = true;
      } else if (window.FIREBASE_WISHES && window.FIREBASE_WISHES.length) {
        // Có lời chúc nhưng KHÔNG có ảnh → chế độ chỉ hiển thị chữ
        // (khung lời chúc lớn, canh giữa màn hình — không dùng sách lật)
        settings.wishesOnly = window.FIREBASE_WISHES.slice();
        settings.enableBook = false;
        // Xóa ảnh mặc định để finale KHÔNG hiện trái tim ảnh / bong bóng ảnh.
        // Không ảnh → finale chỉ có bong bóng chữ bay lên toàn màn hình.
        settings.pages = [];
      }

      window.settings = { ...settings };
      pages = window.settings.pages;
      return; // Bỏ qua logic auto-detect ảnh phía dưới
    }

    /* ══ LOGIC CŨ — Auto-detect ảnh từ image/photos/ ═══════════ */
    const photoFiles = (window.PHOTO_FILES && window.PHOTO_FILES.length > 0)
        ? window.PHOTO_FILES : [];

    if (photoFiles.length > 0) {
        // Thu thập TẤT CẢ content từ settings gốc (bỏ qua trang bìa index 0)
        var allContents = [];
        for (var ci = 1; ci < settings.pages.length; ci++) {
            if (settings.pages[ci] && settings.pages[ci].content) {
                allContents.push(settings.pages[ci].content);
            }
        }
        const coverImage = settings.pages[0]?.image || './image/theend.webp';

        const photoPages = photoFiles.map(function(file, i) {
            return { image: './image/photos/' + file };
        });

        // Phân bố content đều vào các trang ảnh
        // Ví dụ: 3 content, 10 ảnh → gán vào index 1, 5, 9 (cuối)
        if (allContents.length > 0 && photoPages.length > 0) {
            if (allContents.length === 1) {
                // 1 content → gán vào trang cuối
                photoPages[photoPages.length - 1].content = allContents[0];
            } else {
                for (var ai = 0; ai < allContents.length; ai++) {
                    var targetIdx;
                    if (ai === allContents.length - 1) {
                        // Content cuối luôn gán vào trang cuối
                        targetIdx = photoPages.length - 1;
                    } else {
                        // Phân bố đều
                        targetIdx = Math.round((ai + 1) * photoPages.length / (allContents.length + 1)) - 1;
                        if (targetIdx < 0) targetIdx = 0;
                        if (targetIdx >= photoPages.length - 1) targetIdx = photoPages.length - 2;
                    }
                    photoPages[targetIdx].content = allContents[ai];
                }
            }
        }

        window.settings = {
            ...settings,
            enableBook: true,
            pages: [{ image: coverImage }, ...photoPages]
        };
    } else {
        // Không có ảnh auto-detect → dùng thẳng settings đầu file
        window.settings = { ...settings };
    }

    pages = window.settings.pages;
}


// Function để apply settings đã load
function applyLoadedSettings() {
    const settings = window.settings;
    // Apply music settings - chỉ load lại nếu src thay đổi
    const birthdayAudio = document.getElementById('birthdayAudio');
    if (birthdayAudio) {
        var newSrc = new URL(settings.music, location.href).href;
        if (birthdayAudio.src !== newSrc) {
            birthdayAudio.src = settings.music;
            birthdayAudio.load();
        }
    }

    // Apply gift image
    const giftImageElement = document.getElementById('gift-image');
    if (giftImageElement && settings.gift) {
        giftImageElement.src = settings.gift;
    }

    // Update matrix rain
    matrixChars = settings.matrixText.split('');

    if (matrixInterval) {
        clearInterval(matrixInterval);
        matrixInterval = null;
        const matrixCanvas = document.getElementById('matrix-rain');
        if (matrixCanvas) {
            const matrixCtx = matrixCanvas.getContext('2d');
            matrixCtx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
        }
    }
    initMatrixRain();

    // Recreate book pages
    createPages();

    // Reset and restart the sequence
    S.UI.reset(true);
    const sequence = `|#countdown ${settings.countdown}||${settings.sequence}|#gift|`;
    S.UI.simulate(sequence);

}

settingsButton.addEventListener('click', () => {
    settingsModal.style.display = 'block';
    populateModal();
});

closeModal.addEventListener('click', () => {
    settingsModal.style.display = 'none';
    stopMusicPreview();
});

// Sửa lại hàm populateModal
function populateModal() {
    stopMusicPreview();
    const musicSelect = document.getElementById('backgroundMusic');
    musicSelect.innerHTML = musicOptions.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join('');
    musicSelect.value = settings.music;
    attachMusicSelectChangeListener();
    setMusicPreviewState({
        message: getIdlePreviewMessage(),
        isPlaying: false
    });

    const countdownSelect = document.getElementById('countdownTime');
    countdownSelect.value = settings.countdown;

    const enableBookSelect = document.getElementById('enableBook');
    enableBookSelect.value = settings.enableBook.toString();

    const enableHeartSelect = document.getElementById('enableHeart');
    enableHeartSelect.value = settings.enableHeart.toString();

    const isSaveCheckbox = document.getElementById('isSave');
    if (isSaveCheckbox) {
        const savedState = window.lastIsSaveState !== undefined ? window.lastIsSaveState : settings.isSave;
        isSaveCheckbox.checked = savedState;
    }

    const giftSelect = document.getElementById('giftImage');
    giftSelect.innerHTML = gifOptions.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join('');
    giftSelect.value = settings.gift;

    const matrixTextInput = document.getElementById('matrixText');
    matrixTextInput.value = settings.matrixText;

    const matrixColor1Input = document.getElementById('matrixColor1');
    matrixColor1Input.value = settings.matrixColor1;

    const matrixColor2Input = document.getElementById('matrixColor2');
    matrixColor2Input.value = settings.matrixColor2;

    const sequenceInput = document.getElementById('sequenceText');
    sequenceInput.value = settings.sequence;

    const sequenceColorInput = document.getElementById('sequenceColor');
    sequenceColorInput.value = settings.sequenceColor;

    // Sử dụng colorTheme đã lưu thay vì detect
    const currentTheme = settings.colorTheme || detectCurrentColorTheme();
    
    // Thêm event listener cho các nút màu
    const colorButtons = document.querySelectorAll('.color-theme-btn');
    colorButtons.forEach(button => {
        button.addEventListener('click', function() {
            const theme = this.getAttribute('data-theme');
            handleColorThemeChange(theme);
        });
    });
    
    // Khởi tạo với mẫu màu hiện tại
    handleColorThemeChange(currentTheme);

    // Thêm custom color listeners
    addCustomColorListeners();

    const pageConfigs = document.getElementById('pageConfigs');
    pageConfigs.innerHTML = '';

    // Thêm event listener cho enableBook để ẩn/hiện form cài đặt trang sách NGAY LẬP TỨC
    enableBookSelect.addEventListener('change', function () {
        const bookSettingsSection = document.getElementById('bookSettingsSection');
        const enableHeartSelect = document.getElementById('enableHeart');

        if (this.value === 'true') {
            bookSettingsSection.style.display = 'block';
            // Khi bật book, user có thể chọn heart
            enableHeartSelect.disabled = false;
        } else {
            bookSettingsSection.style.display = 'none';
            // ✅ Khi tắt book, tự động tắt heart và disable
            enableHeartSelect.value = 'false';
            enableHeartSelect.disabled = true;
        }

        // Cập nhật pricing ngay lập tức
        updatePricingFromModal();
    });

    settings.pages.forEach((page, index) => {
        const pageConfig = document.createElement('div');
        pageConfig.className = 'page-config';

        // Tạo tiêu đề
        const title = document.createElement('h3');
if (index === 0) {
    title.textContent = t('pageTitleCover', {num: index + 1});
} else {
    title.textContent = t('pageTitle', {num: index + 1});
}
        pageConfig.appendChild(title);

        // Tạo nút đóng (chỉ hiển thị khi có thể xóa)
        if (settings.pages.length > 1) {
            const closeBtn = document.createElement('p');
            closeBtn.className = 'page-config-close';
            closeBtn.textContent = '×';
            closeBtn.onclick = () => removePage(index);
            pageConfig.appendChild(closeBtn);
        }

        // Tạo label cho input file
        const fileLabel = document.createElement('label');
        fileLabel.setAttribute('for', `pageImage${index}`);
        fileLabel.textContent = t('imageLabel');
        pageConfig.appendChild(fileLabel);

        // Tạo input file
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.id = `pageImage${index}`;
        fileInput.accept = 'image/*';
        pageConfig.appendChild(fileInput);

        // ✅ Chỉ hiển thị 1 ảnh preview duy nhất
        const imagePreview = document.createElement('img');
        imagePreview.id = `imagePreview${index}`;
        imagePreview.style.cssText = `
            max-width: 150px;
            max-height: 150px;
            object-fit: cover;
            border: 1px solid #ddd;
            border-radius: 4px;
            display: block;
            margin-bottom: 10px;
            margin-top: 10px;
        `;

        // ✅ Hiển thị ảnh hiện tại hoặc placeholder
        if (page.image) {
            imagePreview.src = page.image;
            imagePreview.alt = `Ảnh trang ${index + 1}`;
        } else {
            // Hiển thị placeholder
            const placeholderText = index === 0 ? t('coverPlaceholder') : t('pagePlaceholder', {num: index + 1});
            imagePreview.style.cssText += `
                display: flex;
                justify-content: center;
                align-items: center;
                width: 150px;
                height: 150px;
                background-color: #f0f0f0;
                font-size: 14px;
                color: #999;
                text-align: center;
            `;
            imagePreview.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9Ijc1IiB5PSI3NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+Q2jGsGEgY8OzIOS6o25oPC90ZXh0Pjwvc3ZnPg==';
            imagePreview.alt = t('noImageAlt', {placeholder: placeholderText});
        }

        pageConfig.appendChild(imagePreview);

        // ✅ Restore selectedFile nếu có
        if (page.selectedFile) {
            // Tạo FileList giả để gán vào input
            const dt = new DataTransfer();
            dt.items.add(page.selectedFile);
            fileInput.files = dt.files;

            // Hiển thị ảnh đã chọn
            const reader = new FileReader();
            reader.onload = function (e) {
                imagePreview.src = e.target.result;
                imagePreview.alt = `Ảnh mới cho trang ${index + 1}`;
            };
            reader.readAsDataURL(page.selectedFile);
        }

        // ✅ Event listener để thay thế ảnh khi chọn file mới
        fileInput.addEventListener('change', function (e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function (e) {
                    // Thay thế ảnh hiện tại bằng ảnh mới
                    imagePreview.src = e.target.result;
                    imagePreview.style.cssText = `
                        max-width: 150px;
                        max-height: 150px;
                        object-fit: cover;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                        display: block;
                        margin-bottom: 10px;
                        margin-top: 10px;
                    `;
                    imagePreview.alt = `Ảnh mới cho trang ${index + 1}`;
                };
                reader.readAsDataURL(file);
            } else {
                // Nếu không chọn file, hiển thị lại ảnh cũ hoặc placeholder
                if (page.image && !page.selectedFile) {
                    imagePreview.src = page.image;
                    imagePreview.alt = `Ảnh hiện tại trang ${index + 1}`;
                } else {
                    // Hiển thị placeholder
                    const placeholderText = index === 0 ? t('coverPlaceholder') : t('pagePlaceholder', {num: index + 1});
                    imagePreview.style.cssText += `
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        width: 150px;
                        height: 150px;
                        background-color: #f0f0f0;
                        font-size: 14px;
                        color: #999;
                        text-align: center;
                    `;
                    imagePreview.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9Ijc1IiB5PSI3NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+Q2jGsGEgY8OzIOS6o25oPC90ZXh0Pjwvc3ZnPg==';
                    imagePreview.alt = t('noImageAlt', {placeholder: placeholderText});
                }
            }
        });

        // Chỉ tạo textarea cho các trang lẻ từ trang 3 trở đi (index 2, 4, 6, 8...)
        if (index >= 2 && index % 2 === 0) {
          

            const contentTextarea = document.createElement('textarea');
            contentTextarea.id = `pageContent${index}`;
            contentTextarea.placeholder = t('contentPlaceholder', {num: index + 1});
            contentTextarea.rows = 4;
            contentTextarea.value = page.content || '';
            pageConfig.appendChild(contentTextarea);
        }

        pageConfigs.appendChild(pageConfig);
    });
    // Luôn hiển thị nút Add New Page (không kiểm tra ở đây)
    if (settings.pages.length < 19) {
        const addPageButton = document.createElement('button');
        addPageButton.textContent = t('addNewPage');
        addPageButton.onclick = addNewPage;
        addPageButton.style.cssText = `
                    background: linear-gradient(135deg, #4caf50, #45a049);
                    color: white;
                    padding: 10px 20px;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    font-size: 14px;
                    margin-top: 10px;
                `;
        pageConfigs.appendChild(addPageButton);
    }

    // Thêm sự kiện input để cập nhật màu preview
    matrixColor1Input.addEventListener('input', () => {
        const matrixColor1Preview = document.getElementById('matrixColor1Preview');
        if (matrixColor1Preview) {
            matrixColor1Preview.style.backgroundColor = matrixColor1Input.value;
        }
    });

    matrixColor2Input.addEventListener('input', () => {
        const matrixColor2Preview = document.getElementById('matrixColor2Preview');
        if (matrixColor2Preview) {
            matrixColor2Preview.style.backgroundColor = matrixColor2Input.value;
        }
    });

    sequenceColorInput.addEventListener('input', () => {
        const sequenceColorPreview = document.getElementById('sequenceColorPreview');
        if (sequenceColorPreview) {
            sequenceColorPreview.style.backgroundColor = sequenceColorInput.value;
        }
    });
    // Ẩn/hiện form cài đặt trang sách dựa trên trạng thái enableBook
    const bookSettingsSection = document.getElementById('bookSettingsSection');
    if (settings.enableBook) {
        bookSettingsSection.style.display = 'block';
    } else {
        bookSettingsSection.style.display = 'none';
    }

    if (window.pricingCalculator) {
        window.pricingCalculator.updateFromSettings(settings);
    }




    const fieldsToWatch = [
        'backgroundMusic',
        'enableBook',
        'enableHeart'
    ];

    fieldsToWatch.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('change', function () {
                updatePricingFromModal();
            });
        }
    });

    // Thêm event listener riêng cho checkbox isSave
    const isSaveField = document.getElementById('isSave');
    if (isSaveField) {
        isSaveField.addEventListener('change', function () {
            // Lưu trạng thái mới nhất
            window.lastIsSaveState = this.checked;
            updatePricingFromModal();
            updateExpireDateDisplay();
        });
    }

    // Cập nhật giá khi populate modal
    updatePricingFromModal();
    updateExpireDateDisplay();
    // Fix space input issue
    const allInputs = document.querySelectorAll('.modal-content input[type="text"], .modal-content textarea');
    allInputs.forEach(input => {
        input.addEventListener('keydown', function (e) {
            if (e.key === ' ' || e.code === 'Space') {
                e.stopPropagation();
                return true;
            }
        });

        input.addEventListener('input', function (e) {
            e.stopPropagation();
        });
    });
}
function addNewPage() {
    if (settings.pages.length < 20) {
        // ✅ Lưu dữ liệu form trước khi thêm trang mới
        saveFormDataToSettings();

        // Thêm trang mới
        settings.pages.push({ image: '', content: '' });

        // Populate modal lại
        populateModal();

        // Cập nhật pricing
        updatePricingFromModal();
    }
}

function removePage(index) {
    if (settings.pages.length > 1) {
        // ✅ Lưu dữ liệu form trước khi xóa trang
        saveFormDataToSettings();

        // Xóa trang
        settings.pages.splice(index, 1);

        // Populate modal lại
        populateModal();

        // Cập nhật pricing
        updatePricingFromModal();
    }
}


// Sửa lại hàm handleColorThemeChange để lưu theme được chọn
function handleColorThemeChange(selectedTheme) {
    const matrixColor1Input = document.getElementById('matrixColor1');
    const matrixColor2Input = document.getElementById('matrixColor2');
    const sequenceColorInput = document.getElementById('sequenceColor');
    const customColorSection = document.getElementById('customColorSection');
    const sequenceColorSection = document.getElementById('sequenceColorSection');
    
    // Lưu theme được chọn vào settings
    settings.colorTheme = selectedTheme;
    
    // Cập nhật trạng thái active của các nút
    const allButtons = document.querySelectorAll('.color-theme-btn');
    allButtons.forEach(btn => btn.classList.remove('active'));
    
    const activeButton = document.querySelector(`[data-theme="${selectedTheme}"]`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
    
    // Hiển thị/ẩn phần tùy chỉnh màu
    if (selectedTheme === 'custom') {
        customColorSection.style.display = 'flex';
        sequenceColorSection.style.display = 'block';
    } else {
        customColorSection.style.display = 'none';
        sequenceColorSection.style.display = 'none';
        
        // Chỉ cập nhật màu nếu không phải custom
        const theme = colorThemes[selectedTheme];
        if (theme && matrixColor1Input && matrixColor2Input && sequenceColorInput) {
            matrixColor1Input.value = theme.matrixColor1;
            matrixColor2Input.value = theme.matrixColor2;
            sequenceColorInput.value = theme.sequenceColor;
            
            // Cập nhật settings với màu mới
            settings.matrixColor1 = theme.matrixColor1;
            settings.matrixColor2 = theme.matrixColor2;
            settings.sequenceColor = theme.sequenceColor;
            
            // Trigger change event để cập nhật preview nếu có
            matrixColor1Input.dispatchEvent(new Event('input'));
            matrixColor2Input.dispatchEvent(new Event('input'));
            sequenceColorInput.dispatchEvent(new Event('input'));
        }
    }
}




// Thêm event listeners cho custom color inputs để tự động chuyển sang custom theme
function addCustomColorListeners() {
    const matrixColor1Input = document.getElementById('matrixColor1');
    const matrixColor2Input = document.getElementById('matrixColor2');
    const sequenceColorInput = document.getElementById('sequenceColor');
    
    if (matrixColor1Input) {
        matrixColor1Input.addEventListener('input', function() {
            // Chỉ cập nhật settings khi đang ở chế độ custom
            if (settings.colorTheme === 'custom') {
                settings.matrixColor1 = this.value;
                
                // Cập nhật preview nếu có
                const matrixColor1Preview = document.getElementById('matrixColor1Preview');
                if (matrixColor1Preview) {
                    matrixColor1Preview.style.backgroundColor = this.value;
                }
            }
        });
    }
    
    if (matrixColor2Input) {
        matrixColor2Input.addEventListener('input', function() {
            if (settings.colorTheme === 'custom') {
                settings.matrixColor2 = this.value;
                
                const matrixColor2Preview = document.getElementById('matrixColor2Preview');
                if (matrixColor2Preview) {
                    matrixColor2Preview.style.backgroundColor = this.value;
                }
            }
        });
    }
    
    if (sequenceColorInput) {
        sequenceColorInput.addEventListener('input', function() {
            if (settings.colorTheme === 'custom') {
                settings.sequenceColor = this.value;
                
                const sequenceColorPreview = document.getElementById('sequenceColorPreview');
                if (sequenceColorPreview) {
                    sequenceColorPreview.style.backgroundColor = this.value;
                }
            }
        });
    }
}

// Sửa lại hàm detectCurrentColorTheme để ưu tiên colorTheme đã lưu
function detectCurrentColorTheme() {
    // Nếu đã có colorTheme được lưu, sử dụng nó
    if (settings.colorTheme) {
        return settings.colorTheme;
    }
    
    const matrixColor1Input = document.getElementById('matrixColor1');
    const matrixColor2Input = document.getElementById('matrixColor2');
    const sequenceColorInput = document.getElementById('sequenceColor');
    
    if (matrixColor1Input && matrixColor2Input && sequenceColorInput) {
        const currentMatrix1 = matrixColor1Input.value;
        const currentMatrix2 = matrixColor2Input.value;
        const currentSequence = sequenceColorInput.value;
        
        // Tìm mẫu màu phù hợp nhất (bao gồm cả custom)
        for (const [themeKey, theme] of Object.entries(colorThemes)) {
            if (theme.matrixColor1 === currentMatrix1 && 
                theme.matrixColor2 === currentMatrix2 && 
                theme.sequenceColor === currentSequence) {
                return themeKey;
            }
        }
    }
    
    // Mặc định trả về pink nếu không tìm thấy
    return 'pink';
}
function saveFormDataToSettings() {
    try {
        // Lưu các settings cơ bản
        const musicSelect = document.getElementById('backgroundMusic');
        if (musicSelect) settings.music = musicSelect.value;

        const countdownSelect = document.getElementById('countdownTime');
        if (countdownSelect) settings.countdown = parseInt(countdownSelect.value) || 3;

        const enableBookSelect = document.getElementById('enableBook');
        if (enableBookSelect) settings.enableBook = enableBookSelect.value === 'true';

        const enableHeartSelect = document.getElementById('enableHeart');
        if (enableHeartSelect) settings.enableHeart = enableHeartSelect.value === 'true';

        const isSaveCheckbox = document.getElementById('isSave');
        if (isSaveCheckbox) settings.isSave = isSaveCheckbox.checked;

        const giftSelect = document.getElementById('giftImage');
        if (giftSelect) settings.gift = giftSelect.value;

        const matrixTextInput = document.getElementById('matrixText');
        if (matrixTextInput) settings.matrixText = matrixTextInput.value;

        const matrixColor1Input = document.getElementById('matrixColor1');
        if (matrixColor1Input) settings.matrixColor1 = matrixColor1Input.value;

        const matrixColor2Input = document.getElementById('matrixColor2');
        if (matrixColor2Input) settings.matrixColor2 = matrixColor2Input.value;

        const sequenceInput = document.getElementById('sequenceText');
        if (sequenceInput) settings.sequence = sequenceInput.value;

        const sequenceColorInput = document.getElementById('sequenceColor');
        if (sequenceColorInput) settings.sequenceColor = sequenceColorInput.value;

        // Lưu mẫu màu đã chọn
        const activeButton = document.querySelector('.color-theme-btn.active');
        if (activeButton) {
            settings.colorTheme = activeButton.getAttribute('data-theme');
        }

        // Lưu dữ liệu các trang...
        settings.pages.forEach((page, index) => {
            const fileInput = document.getElementById(`pageImage${index}`);
            const contentInput = document.getElementById(`pageContent${index}`);

            if (fileInput && fileInput.files.length > 0) {
                const newImageURL = URL.createObjectURL(fileInput.files[0]);
                settings.pages[index].image = newImageURL;
                settings.pages[index].selectedFile = fileInput.files[0];
            }

            if (contentInput) {
                settings.pages[index].content = contentInput.value;
            }
        });

    } catch (error) {
        console.error('Error saving form data:', error);
    }
}

// Hàm cập nhật giá từ modal
function updatePricingFromModal() {
    if (window.pricingCalculator) {
        const currentModalSettings = {
            music: document.getElementById('backgroundMusic')?.value || DEFAULT_MUSIC,
            enableBook: document.getElementById('enableBook')?.value === 'true',
            enableHeart: document.getElementById('enableHeart')?.value === 'true',
            isSave: document.getElementById('isSave')?.checked || false,
            pages: settings.pages || []
        };

        window.pricingCalculator.updateFromSettings(currentModalSettings);
    }
}

// Hàm cập nhật hiển thị hạn sử dụng
function updateExpireDateDisplay() {
    const isSaveCheckbox = document.getElementById('isSave');
    const expireDateElement = document.getElementById('expireDate');
    const expireContainer = expireDateElement?.parentElement;
    
    if (isSaveCheckbox && expireDateElement && expireContainer) {
        if (isSaveCheckbox.checked) {
            expireDateElement.textContent = t('saveForever');
            expireDateElement.style.color = '#4caf50'; // Màu xanh lá
            expireContainer.innerHTML = `⏳ ${t('expireText')} <b id="expireDate" style="color: #4caf50;">${t('saveForever')}</b>`;
        } else {
            expireDateElement.textContent = t('thirtyDays');
            expireDateElement.style.color = ''; // Màu mặc định
            expireContainer.innerHTML = `⏳ ${t('expireText')} <b id="expireDate">${t('thirtyDays')}</b>`;
        }
    }
}
function createPages() {

    book.innerHTML = '';
    const totalLogicalPages = pages.length;
    const totalPhysicalPages = Math.ceil(totalLogicalPages / 2);

    for (let physicalPageIndex = 0; physicalPageIndex < totalPhysicalPages; physicalPageIndex++) {
        const page = document.createElement('div');
        page.classList.add('page');
        page.dataset.page = physicalPageIndex;

        const frontLogicalIndex = physicalPageIndex * 2;
        const backLogicalIndex = frontLogicalIndex + 1;


        const front = document.createElement('div');
        front.classList.add('page-front');

        if (frontLogicalIndex < pages.length && pages[frontLogicalIndex]) {
            const frontPageData = pages[frontLogicalIndex];

            if (frontPageData.image) {
                const frontImg = document.createElement('img');
                frontImg.src = frontPageData.image;
                frontImg.onerror = function () {
                    const placeholderText = frontLogicalIndex === 0 ? 'Bìa Sách' : `Trang ${frontLogicalIndex + 1}`;
                    this.src = createPlaceholderImage(placeholderText);
                };
                front.appendChild(frontImg);
            } else {
                front.classList.add('empty-page');
               front.textContent = t('emptyPage');
            }
        } else {
            front.classList.add('empty-page');
           front.textContent = t('emptyPage');
        }

        const back = document.createElement('div');
        back.classList.add('page-back');

        if (backLogicalIndex < pages.length && pages[backLogicalIndex]) {
            const backPageData = pages[backLogicalIndex];

            if (backPageData.image) {
                const backImg = document.createElement('img');
                backImg.src = backPageData.image;
                backImg.onerror = function () {
                    const placeholderText = `Trang ${backLogicalIndex + 1}`;
                    this.src = createPlaceholderImage(placeholderText);
                };
                back.appendChild(backImg);
            } else {
                back.classList.add('empty-page');
                back.textContent = t('emptyPage');
            }
        } else {
            const endImg = document.createElement('img');
            endImg.src = './image/theend.webp';
            endImg.onerror = function () {
                back.classList.add('empty-page');
               back.textContent = t('endOfBook');
            };
            back.appendChild(endImg);
        }

        page.appendChild(front);
        page.appendChild(back);
        book.appendChild(page);

        page.addEventListener('click', (e) => {
            if (!isFlipping) {
                const rect = page.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const pageWidth = rect.width;
                if (clickX < pageWidth / 2 && page.classList.contains('flipped')) {
                    prevPage();
                } else if (clickX >= pageWidth / 2 && !page.classList.contains('flipped')) {
                    nextPage();
                }
            }
        });
    }

    photoUrls = pages.filter(page => page.image).map(page => page.image);
    
    // ✅ FIX: Tính toán z-index cho tất cả pages sau khi tạo
    if (typeof calculatePageZIndexes === 'function') {
        calculatePageZIndexes();
    }
}


// Sửa DOMContentLoaded: KHÔNG gọi startWebsite ở đây nữa
document.addEventListener('DOMContentLoaded', async function () {
    // Chờ auto-detect ảnh xong trước khi khởi tạo
    if (window._photosPromise) await window._photosPromise;
    const book = document.getElementById('book');
    const bookContainer = document.querySelector('.book-container');
    if (book) {
        book.style.display = 'none';
        book.classList.remove('show');
    }
    if (bookContainer) {
        bookContainer.style.display = 'none';
        bookContainer.classList.remove('show');
    }

    createPages();
    const websiteId = window.birthdayAPI?.getWebsiteIdFromURL();
    if (websiteId) {
        loadWebsiteFromServer();
    } else {
        createLoadingUI();

        initializeDefaultSettings();
        applyLoadedSettings();
        
        if (window.initializePricingCalculator) {
            window.initializePricingCalculator();
        }
        if (window.pricingCalculator) {
            window.pricingCalculator.updatePricing();
        }
        
        window.isWebsiteReady = true;

        // 3. Buat jeda waktu (misal 1.5 detik / 1500ms) agar loading terlihat
        setTimeout(() => {
            removeLoadingUI();

            if (typeof tryStartWebsiteWhenLandscape === 'function') {
                tryStartWebsiteWhenLandscape();
            } else if (typeof startWebsite === 'function') {
                startWebsite();
            }
        }, 1500);
    } 
}); 
// Tạo UI loading
function createLoadingUI() {
    const loadingOverlay = document.createElement('div');
    loadingOverlay.id = 'loadingOverlay';
 
loadingOverlay.innerHTML = `
    <div class="loading-content">
        <div class="loading-spinner"></div>
        <h2>${t('loading')}</h2>
        <p>${t('waitingIsHappiness')}</p>
    </div>
`;


    // Thêm CSS cho loading UI
    const loadingStyles = document.createElement('style');
    loadingStyles.textContent = `
        #loadingOverlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: black;
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 99999;
            animation: fadeIn 0.3s ease-in-out;
        }
        
        .loading-content {
            text-align: center;
            color: white;
            padding: 20px;
        }
        
        .loading-spinner {
            width: 30px;
            height: 30px;
            border: 4px solid rgba(51, 10, 58, 0.3);
            border-top: 4px solid #fff;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px;
        }
        
      .loading-content h2 {
        font-size: 24px;
        margin-bottom: 10px;
        font-family: 'Pacifico', Arial, sans-serif;
    }
    
    .loading-content p {
        font-size: 16px;
        opacity: 0.8;
        font-family: 'Pacifico', Arial, sans-serif;
    }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes fadeOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
    `;

    document.head.appendChild(loadingStyles);
    document.body.appendChild(loadingOverlay);

    return loadingOverlay;
}

// Xóa UI loading
function removeLoadingUI() {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.style.animation = 'fadeOut 0.3s ease-in-out';
        setTimeout(() => {
            loadingOverlay.remove();
        }, 300);
    }
}

window.isWebsiteReady = false;
// Hàm load dữ liệu từ server
// Sửa lỗi logic enableBook
async function loadWebsiteFromServer() {
    const websiteId = window.birthdayAPI.getWebsiteIdFromURL();

    if (!websiteId) {
        initializeDefaultSettings();
        applyLoadedSettings();
        window.isWebsiteReady = true;
        if (typeof startWebsite === 'function') tryStartWebsiteWhenLandscape();
        return;
    }


    // Ẩn settings button, settings hint khi load từ server
    const settingsButton = document.getElementById('settingsButton');
    const settingsHint = document.getElementById('settingsHint');

    if (settingsButton) settingsButton.style.display = 'none';
    if (settingsHint) settingsHint.style.display = 'none';

    const languageSwitchBtn = document.getElementById('langSwitchBtn');
    if (languageSwitchBtn) languageSwitchBtn.style.display = 'none';

    // Hiển thị loading UI
    const loadingOverlay = createLoadingUI();

    try {
        // Gọi API để lấy dữ liệu
        const result = await window.birthdayAPI.getBirthdayWebsiteByWebsiteId(websiteId);

        if (result.success && result.data) {

            // Cập nhật settings từ dữ liệu server
            const serverSettings = result.data.settings;

            // Kiểm tra status và ẩn copyright nếu PAID
            const status = result.data.status;
            const copyrightElement = document.querySelector('.copyright');

            if (status === 'PAID' && copyrightElement) {
                copyrightElement.style.display = 'none';
            }

            // ✅ Sửa logic enableBook và enableHeart
            window.settings = {
                music: serverSettings.music || DEFAULT_MUSIC,
                countdown: serverSettings.countdown || 3,
                matrixText: serverSettings.matrixText || 'HAPPYBIRTHDAY',
                matrixColor1: serverSettings.matrixColor1 || '#ffb6c1',
                matrixColor2: serverSettings.matrixColor2 || '#ffc0cb',
                sequence: serverSettings.sequence || 'HAPPY|BIRTHDAY|TO|YOU|❤',
                sequenceColor: serverSettings.sequenceColor || '#d39b9b',
                gift: serverSettings.gift || '',
                // ✅ Sửa logic boolean - kiểm tra chính xác giá trị
                enableBook: serverSettings.enableBook === true,
                enableHeart: serverSettings.enableHeart === true,
                isSave: serverSettings.isSave === true || false, // Backward compatibility
                pages: serverSettings.pages || []
            };

            // Cập nhật pages global variable
            pages = window.settings.pages;


            // Đợi một chút để user thấy loading (UX tốt hơn)
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Xóa loading UI
            removeLoadingUI();

            resetWebsiteState();
            window.isWebsiteReady = true;
            if (typeof startWebsite === 'function') tryStartWebsiteWhenLandscape();


        } else {
            throw new Error(result.error || 'Không thể tải dữ liệu từ server');
        }

    } catch (error) {

        initializeDefaultSettings();
        applyLoadedSettings();
        window.isWebsiteReady = true;
        if (typeof startWebsite === 'function') tryStartWebsiteWhenLandscape();
    }
}

// Cập nhật event listener cho apply settings để sử dụng hàm reset chung
applySettingsButton.addEventListener('click', () => {
    // Kiểm tra enableBook trước
    const enableBookSelect = document.getElementById('enableBook');
    const isBookEnabled = enableBookSelect ? enableBookSelect.value === 'true' : false;
    
    // Kiểm tra nếu sách được bật nhưng không có trang hoặc tất cả trang đều trống
    if (isBookEnabled) {
        if (settings.pages.length === 0) {
            alert('❌ Sách cần có trang!\n\nVui lòng thêm ít nhất 1 trang cho sách hoặc tắt tính năng sách.');
            return;
        }
    }
    
    // Kiểm tra logic trang trước khi áp dụng
    const totalPages = settings.pages.length;

    if (totalPages > 1 && totalPages % 2 === 0) {
        alert(`❌ ${t('invalidPageStructure')}\n\n${t('currentPages', {total: totalPages})}\n${t('bookStructureGuide')}\n\n${t('pleaseAddOrRemovePage')}`);

        return;
    }

    // Cập nhật settings từ form
    settings.music = document.getElementById('backgroundMusic').value;
    settings.countdown = parseInt(document.getElementById('countdownTime').value) || 3;
    settings.matrixText = document.getElementById('matrixText').value || 'HAPPYBIRTHDAY';
    settings.matrixColor1 = document.getElementById('matrixColor1').value;
    settings.matrixColor2 = document.getElementById('matrixColor2').value;
    settings.sequence = document.getElementById('sequenceText').value || 'HAPPY|BIRTHDAY|MY|CUTEE|LITTLE|SWARALI|❤';
    settings.sequenceColor = document.getElementById('sequenceColor').value;
    settings.gift = document.getElementById('giftImage').value;
    
    // Lưu mẫu màu đã chọn
    const activeButton = document.querySelector('.color-theme-btn.active');
    if (activeButton) {
        settings.colorTheme = activeButton.getAttribute('data-theme');
    }

    settings.enableBook = document.getElementById('enableBook').value === 'true';
    settings.enableHeart = document.getElementById('enableHeart').value === 'true';
    settings.isSave = document.getElementById('isSave')?.checked || false;
    
    // Cập nhật trạng thái global
    window.lastIsSaveState = settings.isSave;

    const newPages = [];
    settings.pages.forEach((page, index) => {
        const fileInput = document.getElementById(`pageImage${index}`);
        const contentInput = document.getElementById(`pageContent${index}`);

        const newPage = {};
        if (fileInput.files.length > 0) {
            newPage.image = URL.createObjectURL(fileInput.files[0]);
        } else {
            newPage.image = page.image;
        }
        if (contentInput) {
            newPage.content = contentInput.value;
        }
        newPages.push(newPage);
    });
    settings.pages = newPages;

    // Cập nhật pricing
    if (window.pricingCalculator) {
        window.pricingCalculator.updateFromSettings(settings);
    }

    // Cập nhật window.settings
    window.settings = settings;

    // Sử dụng hàm reset chung
    resetWebsiteState();

    stopMusicPreview();

    // Close modal
    settingsModal.style.display = 'none';

    // Ensure website is started
    if (typeof startWebsite === 'function') {
        tryStartWebsiteWhenLandscape();
    }
});

function isAndroid() {
    return /android/i.test(navigator.userAgent);
}

function isLandscapeMode() {
    return window.innerWidth > window.innerHeight;
}

function tryStartWebsiteWhenLandscape() {
    if (window.isWebsiteReady && typeof startWebsite === 'function') {
        if (isLandscapeMode()) {
            startWebsite();
        } else {
            // Đợi đến khi landscape mới start
            window.addEventListener('resize', function onResize() {
                if (isLandscapeMode()) {
                    startWebsite();
                    window.removeEventListener('resize', onResize);
                }
            });
        }
    }
}
