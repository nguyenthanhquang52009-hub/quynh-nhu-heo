/* Màn hình bắt đầu: sao, hạt bay, chờ xoay ngang, bấm nút → chạy trang */
(function () {
    var esScreen = document.getElementById('enter-screen');
    var esBtn    = document.getElementById('es-btn');
    var esSub    = document.getElementById('es-sub');
    var esStars  = document.getElementById('es-stars');
    var esParts  = document.getElementById('es-particles');
    var orientLock = document.getElementById('orientation-lock');

    /* ── Tạo sao ── */
    for (var i = 0; i < 130; i++) {
        var s = document.createElement('div');
        s.className = 'es-star';
        var sz = Math.random() * 2.2 + 0.4;
        s.style.cssText = 'width:'+sz+'px;height:'+sz+'px;'
            +'left:'+(Math.random()*100)+'%;top:'+(Math.random()*100)+'%;'
            +'--dur:'+(2+Math.random()*4)+'s;--delay:'+(Math.random()*5)+'s;';
        esStars.appendChild(s);
    }

    /* ── Tạo hạt hồng bay lên ── */
    var cols = ['#ff69b4','#ff1493','#ffb3de','#c084fc','#fb7185'];
    for (var j = 0; j < 20; j++) {
        var p = document.createElement('div');
        p.className = 'es-particle';
        var psz = Math.random()*5+3;
        p.style.cssText = 'width:'+psz+'px;height:'+psz+'px;'
            +'left:'+(Math.random()*100)+'%;bottom:'+(Math.random()*35)+'%;'
            +'background:'+cols[Math.floor(Math.random()*cols.length)]+';'
            +'filter:blur('+(Math.random()*1.5)+'px);'
            +'--dur:'+(5+Math.random()*6)+'s;--delay:-'+(Math.random()*5)+'s;';
        esParts.appendChild(p);
    }

    /* ── Tên người nhận lấy trực tiếp từ HTML (#es-sub) ── */

    /* ══ ORIENTATION GATE ═════════════════════════════════════
       Mobile portrait → hiện orientation-lock, ẩn enter screen
       Mobile landscape / Desktop → hiện enter screen
    ════════════════════════════════════════════════════════════ */
    var isMob = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    function orientGate() {
        var isLand = window.innerWidth > window.innerHeight;
        if (isMob && !isLand) {
            orientLock.style.display = 'flex';
            esScreen.style.visibility = 'hidden';
            esScreen.style.opacity = '0';
        } else {
            orientLock.style.display = 'none';
            if (!esScreen.classList.contains('es-hidden')) {
                esScreen.style.visibility = 'visible';
                esScreen.style.opacity = '1';
            }
        }
    }
    orientGate();
    if (isMob) window.addEventListener('resize', orientGate);

    /* ── Ripple ── */
    esBtn.addEventListener('click', function(e) {
        var r = document.createElement('span');
        r.className = 'es-ripple';
        var rect = esBtn.getBoundingClientRect();
        var size = Math.max(rect.width, rect.height);
        r.style.cssText = 'width:'+size+'px;height:'+size+'px;'
            +'left:'+(e.clientX-rect.left-size/2)+'px;'
            +'top:'+(e.clientY-rect.top-size/2)+'px;';
        esBtn.appendChild(r);
        r.addEventListener('animationend',function(){r.remove();});
    });

    /* ══ CLICK NÚT BẮT ĐẦU ══════════════════════════════════ */
    esBtn.addEventListener('click', function onStart() {
        esBtn.removeEventListener('click', onStart);
        esBtn.disabled = true;

        /* 0. Phóng to toàn màn hình (fullscreen) */
        (function requestFullScreen() {
            var elem = document.documentElement;
            if (elem.requestFullscreen) {
                elem.requestFullscreen().catch(function(){});
            } else if (elem.mozRequestFullScreen) {
                elem.mozRequestFullScreen();
            } else if (elem.webkitRequestFullscreen) {
                elem.webkitRequestFullscreen();
            } else if (elem.msRequestFullscreen) {
                elem.msRequestFullscreen();
            }
        })();

        /* 0b. Resize tất cả canvas khi fullscreen thay đổi kích thước */
        function resizeAllCanvases() {
            if (typeof forceResizeMatrix === 'function') forceResizeMatrix();
            if (typeof S !== 'undefined' && S.Drawing && S.Drawing.adjustCanvas) S.Drawing.adjustCanvas();
        }
        function onFullscreenChange() {
            // Resize nhiều lần vì browser cần thời gian hoàn tất transition
            setTimeout(resizeAllCanvases, 100);
            setTimeout(resizeAllCanvases, 350);
            setTimeout(resizeAllCanvases, 700);
        }
        document.addEventListener('fullscreenchange', onFullscreenChange);
        document.addEventListener('webkitfullscreenchange', onFullscreenChange);

        // Ngừng orientation gate (đã vượt qua enter screen)
        window.removeEventListener('resize', orientGate);

        /* 1. Fade out enter screen */
        // Bản offline: orientGate() đặt opacity/visibility inline nên phải gỡ
        // inline trước, nếu không class .es-hidden sẽ bị inline style ghi đè.
        esScreen.style.opacity = '0';
        esScreen.style.visibility = 'hidden';
        esScreen.classList.add('es-hidden');

        /* 2. Hiện nút nhạc */
        var musicBtn = document.getElementById('matrixMusicBtn');
        if (musicBtn) musicBtn.style.display = '';

        /* 3. Khởi động website */
        function doStart() {
            window.__ES_BLOCK = false;
            // Gọi checkOrientation → startWebsite
            if (typeof checkOrientation === 'function') {
                checkOrientation();
            } else if (typeof startWebsite === 'function') {
                startWebsite();
            }
            // Phát nhạc
            var audio = document.getElementById('birthdayAudio');
            if (audio) {
                audio.play().then(function(){
                    var mb = document.getElementById('matrixMusicBtn');
                    if (mb) mb.classList.add('playing');
                    var pl=document.getElementById('mmb-play-icon');
                    var p1=document.getElementById('mmb-pause-1');
                    var p2=document.getElementById('mmb-pause-2');
                    if(pl) pl.setAttribute('opacity','0');
                    if(p1) p1.setAttribute('opacity','1');
                    if(p2) p2.setAttribute('opacity','1');
                    if(typeof isPlaying !== 'undefined') isPlaying = true;
                }).catch(function(){});
            }
        }

        // Nếu scripts đã load xong (__ES_READY) → gọi ngay
        // Nếu chưa → poll chờ scripts load
        if (window.__ES_READY) {
            doStart();
        } else {
            var _poll = setInterval(function() {
                if (window.__ES_READY) {
                    clearInterval(_poll);
                    doStart();
                }
            }, 100);
            // Timeout 10s tránh treo
            setTimeout(function() { clearInterval(_poll); }, 10000);
        }
    });

    /* ── Xóa DOM sau fade ── */
    esScreen.addEventListener('transitionend', function() {
        if (esScreen.classList.contains('es-hidden')) esScreen.style.display='none';
    });
})();
