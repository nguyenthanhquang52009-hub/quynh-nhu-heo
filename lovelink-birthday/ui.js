
let isLandscape = false;
let matrixInterval = null;
const confettiPool = [];
const maxConfetti = 50;
function detectMobile() {
    var uaCheck = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    var isIPadOS = (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var isTouchSmall = ('ontouchstart' in window || navigator.maxTouchPoints > 0)
                       && Math.min(window.screen.width, window.screen.height) < 1024;
    return uaCheck || isIPadOS || isTouchSmall;
}
const isMobile = detectMobile();

function getVisualViewportHeight() {
    return (window.visualViewport && window.visualViewport.height) || window.innerHeight || document.documentElement.clientHeight || 0;
}

function getVisualViewportWidth() {
    return (window.visualViewport && window.visualViewport.width) || window.innerWidth || document.documentElement.clientWidth || 0;
}

function getVisualViewportOffsetTop() {
    return (window.visualViewport && window.visualViewport.offsetTop) || 0;
}

function getVisualViewportOffsetLeft() {
    return (window.visualViewport && window.visualViewport.offsetLeft) || 0;
}

function isCompactLandscapeViewport() {
    return window.matchMedia && window.matchMedia('screen and (max-height: 500px) and (orientation: landscape)').matches;
}

function getCompactBookScale() {
    if (!isCompactLandscapeViewport()) return 1;
    var visibleH = getVisualViewportHeight();
    if (!visibleH) return 1;
    return Math.max(0.86, Math.min(1.06, (visibleH - 110) / 200));
}

function getBookOffsetY() {
    var visibleH = getVisualViewportHeight();
    if (!visibleH) return 0;

    if (!isCompactLandscapeViewport()) {
        return Math.round(visibleH * 0.08);
    }

    var scale = getCompactBookScale();
    var desiredOffset = Math.round(visibleH * 0.10);
    var maxOffset = Math.floor((visibleH / 2) - (100 * scale) - 14);
    return Math.max(0, Math.min(desiredOffset, maxOffset));
}

function getBookFinalTransform() {
    return 'scale(' + getCompactBookScale().toFixed(3) + ') translateY(0)';
}

function getBookEnterTransform(fromReveal) {
    if (!isCompactLandscapeViewport()) {
        return fromReveal ? 'scale(0.25) translateY(180px)' : 'scale(0.8) translateY(50px)';
    }

    var scale = getCompactBookScale();
    return fromReveal
        ? 'scale(' + Math.max(0.18, scale * 0.35).toFixed(3) + ') translateY(90px)'
        : 'scale(' + Math.max(0.48, scale * 0.78).toFixed(3) + ') translateY(24px)';
}

function updateBookViewportTransform() {
    var book = document.getElementById('book');
    var bookContainer = document.querySelector('.book-container');
    if (!book || !bookContainer || !bookContainer.classList.contains('show')) return;

    if (isMobile) {
        var bookOffsetY = getBookOffsetY();
        bookContainer.style.transform = 'scale(1) translateY(' + bookOffsetY + 'px)';
    }

    if (book.style.opacity === '1') {
        book.style.transform = getBookFinalTransform();
    }
}

function syncViewportVars() {
    var root = document.documentElement;
    var height = getVisualViewportHeight();
    var offsetTop = getVisualViewportOffsetTop();
    if (height) root.style.setProperty('--app-height', height + 'px');
    root.style.setProperty('--app-offset-top', offsetTop + 'px');
    root.style.setProperty('--book-scale', getCompactBookScale().toFixed(3));
    updateBookViewportTransform();
    if (typeof updateHeartOrbitLayout === 'function') {
        updateHeartOrbitLayout();
    }
}

syncViewportVars();
window.addEventListener('resize', syncViewportVars);
window.addEventListener('orientationchange', function () {
    setTimeout(syncViewportVars, 80);
    setTimeout(syncViewportVars, 300);
});
if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncViewportVars);
    window.visualViewport.addEventListener('scroll', syncViewportVars);
}


function createConfetti() {
    const confetti = document.createElement("div");
    confetti.className = "confetti";
    return confetti;
}

function getConfettiFromPool() {
    if (confettiPool.length > 0) {
        return confettiPool.pop();
    }
    return createConfetti();
}

// ✅ FIX 1: Thêm function để force resize matrix canvas
function forceResizeMatrix() {
    syncViewportVars();
    const matrixCanvas = document.getElementById('matrix-rain');
    if (matrixCanvas) {
        // Force resize canvas to current window size
        matrixCanvas.width = window.innerWidth;
        matrixCanvas.height = getVisualViewportHeight() || window.innerHeight;

        // Restart matrix rain with new dimensions
        if (matrixInterval) {
            clearInterval(matrixInterval);
            matrixInterval = null;
        }
        initMatrixRain();
    }
}

function returnConfettiToPool(confetti) {
    confetti.remove();
    confettiPool.push(confetti);
}


function checkOrientation() {
    syncViewportVars();
    const orientationLock = document.getElementById('orientation-lock');
    const matrixCanvas = document.getElementById('matrix-rain');
    const mainCanvas = document.querySelector('.canvas');
    const bookContainer = document.querySelector('.book-container');
    const book = document.getElementById('book');

    if (!isMobile) {
        isLandscape = true;
        orientationLock.style.display = 'none';
        matrixCanvas.style.display = 'block';
        mainCanvas.style.display = 'block';
        if (bookContainer) bookContainer.style.display = 'block';
        if (book) book.style.display = 'block';
        startWebsite();
    } else {
        const mediaQuery = window.matchMedia("(orientation: landscape)");
        isLandscape = mediaQuery.matches;

        if (isLandscape) {
            orientationLock.style.display = 'none';
            matrixCanvas.style.display = 'block';
            mainCanvas.style.display = 'block';
            if (bookContainer) bookContainer.style.display = 'block';
            if (book) book.style.display = 'block';
            startWebsite();

            // ✅ FIX 2: Force resize matrix khi chuyển sang landscape
            setTimeout(() => {
                forceResizeMatrix();
            }, 100);
        } else {
            orientationLock.style.display = 'flex';
            matrixCanvas.style.display = 'none';
            mainCanvas.style.display = 'none';
            if (bookContainer) bookContainer.style.display = 'none';
            if (book) book.style.display = 'none';
            stopWebsite();
        }

        mediaQuery.addEventListener('change', (e) => {
            isLandscape = e.matches;
            if (isLandscape) {
                orientationLock.style.display = 'none';
                matrixCanvas.style.display = 'block';
                mainCanvas.style.display = 'block';
                if (bookContainer) bookContainer.style.display = 'block';
                if (book) book.style.display = 'block';
                startWebsite();

                // ✅ FIX 3: Force resize matrix khi orientation change
                setTimeout(() => {
                    forceResizeMatrix();
                }, 100);
            } else {
                orientationLock.style.display = 'flex';
                matrixCanvas.style.display = 'none';
                mainCanvas.style.display = 'none';
                if (bookContainer) bookContainer.style.display = 'none';
                if (book) book.style.display = 'none';
                stopWebsite();
            }
        });
    }
}
function startWebsite() {
    if (!matrixInterval) {
        initMatrixRain();
    }
    if (typeof resetWebsiteState === 'function') {
        resetWebsiteState();
    }
    S.init(); // luôn chạy lại hiệu ứng
    S.initialized = true;
}

function stopWebsite() {
    if (matrixInterval) {
        clearInterval(matrixInterval);
        matrixInterval = null;
        const matrixCanvas = document.getElementById('matrix-rain');
        if (matrixCanvas) {
            const matrixCtx = matrixCanvas.getContext('2d');
            matrixCtx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
        }
    }
}

let matrixChars = "HAPPYBIRTHDAY".split("");
function initMatrixRain() {
    const matrixCanvas = document.getElementById('matrix-rain');
    const matrixCtx = matrixCanvas.getContext('2d');

    // ✅ FIX 4: Force set canvas size to current window dimensions
    matrixCanvas.width = window.innerWidth;
    matrixCanvas.height = getVisualViewportHeight() || window.innerHeight;

    // Detect mobile

    // Điều chỉnh fontSize và tốc độ cho mobile
    const fontSize = isMobile ? 13 : 25;
    const intervalTime = isMobile ? 44 : 50; // mobile chạy chậm hơn

    const columns = Math.floor(matrixCanvas.width / fontSize);
    const drops = [];
    const columnColors = [];
    const delays = [];
    const started = [];

    const maxLength = Math.floor(matrixCanvas.height / fontSize) + 2;

    for (let x = 0; x < columns; x++) {
        drops[x] = 0;
        columnColors[x] = x % 2 === 0 ?
            (window.settings ? window.settings.matrixColor1 : settings.matrixColor1) :
            (window.settings ? window.settings.matrixColor2 : settings.matrixColor2);
        delays[x] = Math.random() * 2000;
        started[x] = false;
    }

    let startTime = Date.now();

    function drawMatrixRain() {
        matrixCtx.fillStyle = "rgba(0, 0, 0, 0.05)";
        matrixCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);

        matrixCtx.font = "bold " + fontSize + "px Menlo, Consolas, 'Liberation Mono', 'Courier New', monospace";

        const currentTime = Date.now();

        for (let i = 0; i < drops.length; i++) {
            if (!started[i] && currentTime - startTime >= delays[i]) {
                started[i] = true;
            }

            if (started[i] && drops[i] < maxLength) {
                const text = matrixChars[Math.floor(Math.random() * matrixChars.length)];
                const x = i * fontSize;
                const y = drops[i] * fontSize;

                const color = columnColors[i];
                matrixCtx.fillStyle = color;
                matrixCtx.shadowColor = color;
                matrixCtx.shadowBlur = 8;
                matrixCtx.fillText(text, x, y);
                matrixCtx.shadowBlur = 0;
            }

            if (started[i]) {
                drops[i]++;
            }

            if (drops[i] >= maxLength) {
                drops[i] = 0;
                delays[i] = Math.random() * 1000;
                started[i] = false;
            }
        }
    }

    matrixInterval = setInterval(drawMatrixRain, intervalTime);

    // ✅ FIX 5: Improve resize handler
    window.addEventListener('resize', () => {
        // Debounce resize events
        clearTimeout(window.matrixResizeTimeout);
        window.matrixResizeTimeout = setTimeout(() => {
            matrixCanvas.width = window.innerWidth;
            matrixCanvas.height = getVisualViewportHeight() || window.innerHeight;
            const newColumns = Math.floor(matrixCanvas.width / fontSize);
            const newMaxLength = Math.floor(matrixCanvas.height / fontSize) + 2;

            // Reset arrays with new dimensions
            drops.length = 0;
            columnColors.length = 0;
            delays.length = 0;
            started.length = 0;

            for (let x = 0; x < newColumns; x++) {
                drops[x] = 0;
                columnColors[x] = x % 2 === 0 ?
                    (window.settings ? window.settings.matrixColor1 : settings.matrixColor1) :
                    (window.settings ? window.settings.matrixColor2 : settings.matrixColor2);
                delays[x] = Math.random() * 1000;
                started[x] = false;
            }
            startTime = Date.now();
        }, 100);
    });
}

var S = {
    initialized: false,
    init: function () {
        if (!isLandscape && isMobile) {
            return;
        }

        S.Drawing.init('.canvas');
        document.body.classList.add('body--ready');

        // Re-adjust nhiều lần để đảm bảo canvas có kích thước đúng
        // (mobile browser chrome có thể thay đổi kích thước viewport)
        requestAnimationFrame(function() {
            S.Drawing.adjustCanvas();
            setTimeout(function() { S.Drawing.adjustCanvas(); }, 300);
            setTimeout(function() { S.Drawing.adjustCanvas(); }, 800);
        });

        // Lắng nghe visualViewport resize (mobile address bar show/hide)
        if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', function() {
                S.Drawing.adjustCanvas();
            });
        }

        S.Drawing.loop(function () {
            S.Shape.render();
        });
    }
};

// checkOrientation sẽ được gọi từ enter screen click handler
// KHÔNG tự chạy ở DOMContentLoaded nữa

S.Drawing = (function () {
    var canvas,
        context,
        renderFn,
        requestFrame = window.requestAnimationFrame ||
            window.webkitRequestAnimationFrame ||
            window.mozRequestAnimationFrame ||
            window.oRequestAnimationFrame ||
            window.msRequestAnimationFrame ||
            function (callback) {
                window.setTimeout(callback, 1000 / 60);
            };

    return {
        init: function (el) {
            canvas = document.querySelector(el);
            context = canvas.getContext('2d');
            this.adjustCanvas();
            window.addEventListener('resize', function () {
                S.Drawing.adjustCanvas();
            });
        },

        loop: function (fn) {
            renderFn = !renderFn ? fn : renderFn;
            this.clearFrame();
            renderFn();
            requestFrame.call(window, this.loop.bind(this));
        },

        adjustCanvas: function () {
            // clientWidth/clientHeight = 0 khi canvas display:none
            // Fallback sang innerWidth/innerHeight trong trường hợp đó
            var cw = canvas.clientWidth;
            var ch = canvas.clientHeight;
            canvas.width = (cw > 0) ? cw : window.innerWidth;
            canvas.height = (ch > 0) ? ch : window.innerHeight;
        },

        clearFrame: function () {
            context.clearRect(0, 0, canvas.width, canvas.height);
        },

        getArea: function () {
            // ✅ Kiểm tra canvas trước khi truy cập
            if (!canvas) {
                console.warn('Canvas not initialized, returning default area');
                return { w: window.innerWidth || 800, h: window.innerHeight || 600 };
            }
            return { w: canvas.width, h: canvas.height };
        },
        drawCircle: function (p, c) {
            context.fillStyle = c.render();
            context.beginPath();
            context.arc(p.x, p.y, p.z, 0, 2 * Math.PI, true);
            context.closePath();
            context.fill();
        }
    };
}());

S.UI = (function () {
    var canvas = document.querySelector('.canvas'),
        interval,
        currentAction,
        time,
        maxShapeSize = 30,
        firstAction = true,
        sequence = [],
        cmd = '#';

    function formatTime(date) {
        var h = date.getHours(),
            m = date.getMinutes(),
            m = m < 10 ? '0' + m : m;
        return h + ':' + m;
    }

    function getValue(value) {
        return value && value.split(' ')[1];
    }

    function getAction(value) {
        value = value && value.split(' ')[0];
        return value && value[0] === cmd && value.substring(1);
    }

    function timedAction(fn, delay, max, reverse) {
        clearInterval(interval);
        currentAction = reverse ? max : 1;
        fn(currentAction);

        if (!max || (!reverse && currentAction < max) || (reverse && currentAction > 0)) {
            interval = setInterval(function () {
                currentAction = reverse ? currentAction - 1 : currentAction + 1;
                fn(currentAction);
                if ((!reverse && max && currentAction === max) || (reverse && currentAction === 0)) {
                    clearInterval(interval);
                }
            }, delay);
        }
    }

    function reset(destroy) {
        clearInterval(interval);
        sequence = [];
        time = null;
        destroy && S.Shape.switchShape(S.ShapeBuilder.letter(''));
    }

    function performAction(value) {
        var action,
            value,
            current;

        sequence = typeof (value) === 'object' ? value : sequence.concat(value.split('|'));

        function getDynamicDelay(str) {
            const base = isMobile ? 2700 : 2900;
            if (!str || typeof str !== 'string') return base;
            if (str.trim().startsWith('#')) return base;
            const extra = Math.max(0, (str.length - 5) * 100);
            return base + extra;
        }

        timedAction(function (index) {
            current = sequence.shift();
            action = getAction(current);
            value = getValue(current);

            switch (action) {
                case 'countdown':
                    value = parseInt(value) || 10;
                    value = value > 0 ? value : 10;
                    timedAction(function (index) {
                        if (index === 0) {
                            if (sequence.length === 0) {
                                S.Shape.switchShape(S.ShapeBuilder.letter(''));
                            } else {
                                performAction(sequence);
                            }
                        } else {
                            S.Shape.switchShape(S.ShapeBuilder.letter(index), true);
                        }
                    }, isMobile ? 1300 : 1400, value, true);
                    break;

                case 'circle':
                    value = parseInt(value) || maxShapeSize;
                    value = Math.min(value, maxShapeSize);
                    S.Shape.switchShape(S.ShapeBuilder.circle(value));
                    break;

                case 'time':
                    var t = formatTime(new Date());
                    if (sequence.length > 0) {
                        S.Shape.switchShape(S.ShapeBuilder.letter(t));
                    } else {
                        timedAction(function () {
                            t = formatTime(new Date());
                            if (t !== time) {
                                time = t;
                                S.Shape.switchShape(S.ShapeBuilder.letter(time));
                            }
                        }, 1000);
                    }
                    break;

                case 'gift':
                    const canvas = document.querySelector('.canvas');
                    const matrixCanvas = document.getElementById('matrix-rain');

                    showStars();
                    showFloatingHearts();

                    const currentSettings = window.settings || settings;

                    if (canvas) canvas.style.display = 'none';
                    if (matrixCanvas) matrixCanvas.style.display = 'none';

                    /* ── Helper: phần tiếp theo sau greeting ── */
                    function _afterGreeting() {
                        if (currentSettings.wishesOnly && currentSettings.wishesOnly.length && typeof showTextWishes === 'function') {
                            // Không có ảnh → hiển thị lời chúc dạng chữ, canh giữa màn hình.
                            // Đọc xong (bấm › ở lời chúc cuối) → pháo hoa/tim nếu được bật.
                            var _done = (currentSettings.enableHeart === true) ? startHeartEffect : undefined;
                            showTextWishes(currentSettings.wishesOnly, _done);
                        } else if (currentSettings.enableBook === true) {
                            showBook();
                        } else {
                            if (currentSettings.enableHeart === true) startHeartEffect();
                        }
                    }

                    /* ── Helper: hiện greeting rồi tiếp tục ── */
                    function _showGreetingThen() {
                        if (typeof showBirthdayGreeting === 'function') {
                            showBirthdayGreeting(_afterGreeting);
                        } else {
                            _afterGreeting();
                        }
                    }

                    /* ── Flow: Clock Reveal → Birthday Greeting → Book/Heart ── */
                    if (typeof showClockReveal === 'function') {
                        showClockReveal(_showGreetingThen);
                    } else {
                        _showGreetingThen();
                    }
                    break;

                default:
                    S.Shape.switchShape(S.ShapeBuilder.letter(current[0] === cmd ? 'What?' : current));
            }
        }, getDynamicDelay(sequence[0]), sequence.length);
    }

    function init() {
    }

    init();

    return {
        simulate: function (action) {
            if (isLandscape || !isMobile) {
                performAction(action);
            }
        },
        reset: function (destroy) {
            reset(destroy);
        }
    };
}());

S.Point = function (args) {
    this.x = args.x;
    this.y = args.y;
    this.z = args.z;
    this.a = args.a;
    this.h = args.h;
};

S.Color = function (r, g, b, a) {
    this.r = r;
    this.g = g;
    this.b = b;
    this.a = a;
};

S.Color.prototype = {
    render: function () {
        return 'rgba(' + this.r + ',' + this.g + ',' + this.b + ',' + this.a + ')';
    }
};

// Cập nhật S.Dot với kích thước nhỏ hơn
S.Dot = function (x, y) {
    this.p = new S.Point({
        x: x,
        y: y,
        z: this.getDotSize(),
        a: 1,
        h: 0
    });
    this.e = 0.07;
    this.s = true;
    const currentSettings = window.settings || settings;
    const rgb = hexToRgb(currentSettings.sequenceColor);
    this.c = new S.Color(rgb.r, rgb.g, rgb.b, this.p.a);
    this.t = this.clone();
    this.q = [];
};
S.Dot.prototype = {
    // Thêm method để tính kích thước dot dựa trên thiết bị
    getDotSize: function () {
    
        if (isMobile) {
            return 2; // Dots nhỏ hơn cho mobile
        } else {
            return 4; // Dots vừa phải cho desktop
        }
    },

    clone: function () {
        return new S.Point({
            x: this.x,
            y: this.y,
            z: this.z,
            a: this.a,
            h: this.h
        });
    },

    _draw: function () {
        // Cập nhật màu theo settings hiện tại mỗi khi vẽ
        const currentSettings = window.settings || settings;
        const rgb = hexToRgb(currentSettings.sequenceColor);
        this.c.r = rgb.r;
        this.c.g = rgb.g;
        this.c.b = rgb.b;
        this.c.a = this.p.a;
        S.Drawing.drawCircle(this.p, this.c);
    },

    _moveTowards: function (n) {
        var details = this.distanceTo(n, true),
            dx = details[0],
            dy = details[1],
            d = details[2],
            e = this.e * d;

        if (this.p.h === -1) {
            this.p.x = n.x;
            this.p.y = n.y;
            return true;
        }

        if (d > 1) {
            this.p.x -= ((dx / d) * e);
            this.p.y -= ((dy / d) * e);
        } else {
            if (this.p.h > 0) {
                this.p.h--;
            } else {
                return true;
            }
        }

        return false;
    },

    _update: function () {
        if (this._moveTowards(this.t)) {
            var p = this.q.shift();
            if (p) {
                this.t.x = p.x || this.p.x;
                this.t.y = p.y || this.p.y;
                this.t.z = p.z || this.p.z;
                this.t.a = p.a || this.p.a;
                this.p.h = p.h || 0;
            } else {
                if (this.s) {
                                    const amplitude = isMobile ? 0.1 : 3.142;
                    this.p.x -= Math.sin(Math.random() * amplitude);
                    this.p.y -= Math.sin(Math.random() * amplitude);
                } else {
                    this.move(new S.Point({
                        x: this.p.x + (Math.random() * 50) - 25,
                        y: this.p.y + (Math.random() * 50) - 25,
                    }));
                }
            }
        }
        var d = this.p.a - this.t.a;
        this.p.a = Math.max(0.1, this.p.a - (d * 0.05));
        d = this.p.z - this.t.z;
        this.p.z = Math.max(1, this.p.z - (d * 0.05));
    },

    distanceTo: function (n, details) {
        var dx = this.p.x - n.x,
            dy = this.p.y - n.y,
            d = Math.sqrt(dx * dx + dy * dy);
        return details ? [dx, dy, d] : d;
    },

    move: function (p, avoidStatic) {
        if (!avoidStatic || (avoidStatic && this.distanceTo(p) > 1)) {
            this.q.push(p);
        }
    },

    render: function () {
        this._update();
        this._draw();
    }
};

S.ShapeBuilder = (function () {
    var shapeCanvas = document.createElement('canvas'),
        shapeContext = shapeCanvas.getContext('2d'),
        fontSize = 500,
        fontFamily = 'Avenir, Helvetica Neue, Helvetica, Arial, sans-serif';
    //    fontFamily = 'Pacifico, Arial, sans-serif';

    // Điều chỉnh gap dựa trên thiết bị
    function getGap() {
    
        if (isMobile) {
            return 4; // Gap nhỏ hơn cho mobile = dots dày đặc hơn
        } else {
            return 8; // Gap vừa phải cho desktop
        }
    }

    function fit() {
        const gap = getGap();
        var mainCanvas = document.querySelector('.canvas');
        var cw = mainCanvas ? mainCanvas.clientWidth : 0;
        var ch = mainCanvas ? mainCanvas.clientHeight : 0;
        var vw = (cw > 0) ? cw : window.innerWidth;
        var vh = (ch > 0) ? ch : window.innerHeight;
        shapeCanvas.width = Math.floor(vw / gap) * gap;
        shapeCanvas.height = Math.floor(vh / gap) * gap;
        shapeContext.fillStyle = 'red';
        shapeContext.textBaseline = 'middle';
        shapeContext.textAlign = 'center';
    }

    function processCanvas() {
        const gap = getGap();
        var pixels = shapeContext.getImageData(0, 0, shapeCanvas.width, shapeCanvas.height).data,
            dots = [],
            x = 0,
            y = 0,
            fx = shapeCanvas.width,
            fy = shapeCanvas.height,
            w = 0,
            h = 0;

        // Sử dụng gap động để tạo nhiều dots hơn
        for (var p = 0; p < pixels.length; p += (4 * gap)) {
            if (pixels[p + 3] > 0) {
                dots.push(new S.Point({
                    x: x,
                    y: y
                }));

                w = x > w ? x : w;
                h = y > h ? y : h;
                fx = x < fx ? x : fx;
                fy = y < fy ? y : fy;
            }
            x += gap;
            if (x >= shapeCanvas.width) {
                x = 0;
                y += gap;
                p += gap * 4 * shapeCanvas.width;
            }
        }
        return { dots: dots, w: w + fx, h: h + fy };
    }

    function setFontSize(s) {
        shapeContext.font = 'bold ' + s + 'px ' + fontFamily;
    }

    function isNumber(n) {
        return !isNaN(parseFloat(n)) && isFinite(n);
    }

    function init() {
        fit();
        window.addEventListener('resize', fit);
    }

    init();

    return {
        circle: function (d) {
            var r = Math.max(0, d) / 2;
            const gap = getGap();
            shapeContext.clearRect(0, 0, shapeCanvas.width, shapeCanvas.height);
            shapeContext.beginPath();
            shapeContext.arc(r * gap, r * gap, r * gap, 0, 2 * Math.PI, false);
            shapeContext.fill();
            shapeContext.closePath();
            return processCanvas();
        },

        letter: function (l) {
            var s = 0;

                    const isSmallScreen = window.innerWidth < 768;
            const baseFontSize = (isMobile || isSmallScreen) ? 250 : 500; // Giảm font size cho mobile

            setFontSize(baseFontSize);
            s = Math.min(baseFontSize,
                (shapeCanvas.width / shapeContext.measureText(l).width) * 0.8 * baseFontSize,
                (shapeCanvas.height / baseFontSize) * (isNumber(l) ? 0.8 : 0.35) * baseFontSize); // Giảm tỷ lệ cho mobile

            setFontSize(s);
            shapeContext.clearRect(0, 0, shapeCanvas.width, shapeCanvas.height);
            shapeContext.fillText(l, shapeCanvas.width / 2, shapeCanvas.height / 2);
            return processCanvas();
        }
    };
}());

// Cập nhật S.Shape với logic tạo dots tối ưu
S.Shape = (function () {
    var dots = [],
        width = 0,
        height = 0,
        cx = 0,
        cy = 0;

    function compensate() {
        var a = S.Drawing.getArea();
        cx = a.w / 2 - width / 2;
        
        // Trên mobile landscape, canvas.height bao gồm vùng bị browser chrome che
        // visualViewport.height = vùng visible thực tế
        // Offset = (canvas.height - visualViewport.height) / 2 → đẩy tâm lên
        var visibleH = a.h;
        if (window.visualViewport && window.visualViewport.height < a.h) {
            visibleH = window.visualViewport.height;
        }
        cy = visibleH / 2 - height / 2;
    }

    function getDotCreationParams() {
            const isSmallScreen = window.innerWidth < 768;

        if (isMobile || isSmallScreen) {
            return {
                minSize: 1,      // Giảm từ 2 xuống 1
                maxSize: 4,      // Giảm từ 8 xuống 4
                minZ: 2,         // Giảm từ 3 xuống 2
                maxZ: 3          // Giảm từ 6 xuống 3
            };
        } else {
            return {
                minSize: 3,
                maxSize: 12,
                minZ: 4,
                maxZ: 8
            };
        }
    }

    return {
        switchShape: function (n, fast) {
            var size,
                a = S.Drawing.getArea();
            width = n.w;
            height = n.h;
            compensate();

            const params = getDotCreationParams();

            // Dùng cùng visible center cho spawn position
            var spawnY = a.h / 2;
            if (window.visualViewport && window.visualViewport.height < a.h) {
                spawnY = window.visualViewport.height / 2;
            }

            if (n.dots.length > dots.length) {
                size = n.dots.length - dots.length;
                for (var d = 1; d <= size; d++) {
                    dots.push(new S.Dot(a.w / 2, spawnY));
                }
            }

            var d = 0,
                i = 0;
            while (n.dots.length > 0) {
                i = Math.floor(Math.random() * n.dots.length);
                            dots[d].e = isMobile ? 0.35 : 0.11; // Tăng tốc độ di chuyển cho mobile

                if (dots[d].s) {
                    dots[d].move(new S.Point({
                        z: Math.random() * (params.maxSize - params.minSize) + params.minSize,
                        a: Math.random(),
                        h: 18
                    }));
                } else {
                    dots[d].move(new S.Point({
                        z: Math.random() * (params.minZ) + params.minZ,
                        h: fast ? 18 : 30
                    }));
                }

                dots[d].s = true;
                dots[d].move(new S.Point({
                    x: n.dots[i].x + cx,
                    y: n.dots[i].y + cy,
                    a: 1,
                    z: params.minZ,
                    h: 0
                }));

                n.dots = n.dots.slice(0, i).concat(n.dots.slice(i + 1));
                d++;
            }

            for (var i = d; i < dots.length; i++) {
                if (dots[i].s) {
                    dots[i].move(new S.Point({
                        z: Math.random() * (params.maxSize - params.minSize) + params.minSize,
                        a: Math.random(),
                        h: 20
                    }));
                    dots[i].s = false;
                    dots[i].e = 0.04;
                    dots[i].move(new S.Point({
                        x: Math.random() * a.w,
                        y: Math.random() * a.h,
                        a: 0.3,
                        z: Math.random() * params.minZ,
                        h: 0
                    }));
                }
            }
        },

        render: function () {
            for (var d = 0; d < dots.length; d++) {
                dots[d].render();
            }
        }
    };
}());


// 4. Tối ưu hóa floating hearts
const heartPool = [];
const maxFloatingHearts = 25; // Giảm từ 40 xuống 25

function createFloatingHeart() {
    const heart = document.createElement('div');
    heart.className = 'heart';
    return heart;
}

function getHeartFromPool() {
    if (heartPool.length > 0) {
        return heartPool.pop();
    }
    return createFloatingHeart();
}

function returnHeartToPool(heart) {
    heart.remove();
    heartPool.push(heart);
}

function showFloatingHearts() {
    const heartSymbols = ['❤️', '💕', '💖', '💗', '💓', '💞'];

    let heartCount = 0;
    function spawnHeart() {
        if (heartCount >= maxFloatingHearts) return;

        const heart = getHeartFromPool();
        heart.innerHTML = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
        heart.style.left = Math.random() * 100 + '%';
        heart.style.top = '100%';
        heart.style.fontSize = (Math.random() * 20 + 15) + 'px';

        document.body.appendChild(heart);
        heartCount++;

        // Cleanup sau 10 giây
        setTimeout(() => returnHeartToPool(heart), 10000);

        // Spawn tiếp theo
        if (heartCount < maxFloatingHearts) {
            setTimeout(spawnHeart, 1600); // Giảm delay
        }
    }

    spawnHeart();
}

// 5. Tối ưu hóa hiệu ứng mở sách
function showBook() {

    const book = document.getElementById('book');
    const bookContainer = document.querySelector('.book-container');

    // Reset content tracking khi sách được hiển thị lại
    _lastShownContent = '';
    _sheetContentMap = null;

    // Hiển thị sao một lần
    showStars();
    if (book && bookContainer) {
        bookContainer.style.display = 'block';
        bookContainer.classList.add('show');
        book.style.display = 'block';

        // ✅ Mobile: Dùng visualViewport để đẩy sách ảnh xuống thấp hơn
        // (tương tự cách compensate() trong chuỗi chữ dùng visualViewport)
        if (isMobile) {
            syncViewportVars();
            // Đẩy book xuống khoảng 10% chiều cao visible viewport
            // (ngang tầm giữa nút music)
            var bookOffsetY = getBookOffsetY();
            bookContainer.style.transform = 'scale(1) translateY(' + bookOffsetY + 'px)';
        }

        // ✅ FIX: Tính toán z-index cho tất cả pages
        calculatePageZIndexes();
        
        // ✅ FIX: Thiết lập observer để theo dõi thay đổi cấu trúc book
        setupPageObserver();

        // Batch DOM updates
        requestAnimationFrame(() => {
            var fromReveal = window.__giftBoxReveal;
            if (fromReveal) window.__giftBoxReveal = false;

            book.style.opacity = '0';
            syncViewportVars();
            book.style.transform = getBookEnterTransform(fromReveal);
            book.style.transition = fromReveal
                ? 'opacity 1s ease, transform 1.3s cubic-bezier(0.22, 0.61, 0.36, 1)'
                : 'opacity 0.8s ease, transform 0.8s ease';

            requestAnimationFrame(() => {
                book.style.opacity = '1';
                syncViewportVars();
                book.style.transform = getBookFinalTransform();
                // Phát nhạc nếu chưa phát (fallback cho mobile)
                setTimeout(() => {
                    if (!isPlaying && birthdayAudio) {
                        birthdayAudio.play().then(() => {
                            _setMusicIcon(true);
                            isPlaying = true;
                        }).catch(() => {});
                    }
                }, 800);
            });
        });
    }

}

/* ══════════════════════════════════════════════════════════════
   KHUNG LỜI CHÚC DẠNG CHỮ — canh giữa màn hình.
   Dùng cho 2 tình huống:
     • Không có ảnh → hiển thị toàn bộ lời chúc ở đây.
     • Có ảnh nhưng lời chúc nhiều hơn sức chứa của sách → phần dư
       ("overflow") hiển thị ở đây sau khi lật hết sách.
   Lá thư chỉ chứa chữ; cụm điều hướng (‹ · chấm · ›) tách riêng ở đáy
   màn hình, cùng hàng với nút nhạc. Điều hướng: mũi tên · chấm · chạm
   vào thư · phím ←/→, kèm hiệu ứng đánh máy.
   onDone (tùy chọn): gọi khi người dùng bấm › (hoặc chạm thư) ở lời chúc
   cuối → thường dùng để chuyển sang hiệu ứng pháo hoa/tim.
════════════════════════════════════════════════════════════════ */
function showTextWishes(wishes, onDone) {
    const stage = document.getElementById('wishStage');
    if (!stage || !wishes || !wishes.length) return;

    // Ẩn sách + khung content (không dùng trong chế độ chữ)
    const bookContainer = document.querySelector('.book-container');
    if (bookContainer) {
        bookContainer.style.display = 'none';
        bookContainer.classList.remove('show');
    }
    if (contentDisplay) contentDisplay.classList.remove('show');

    showStars();

    const multi = wishes.length > 1;
    const hasDone = (typeof onDone === 'function');

    // Dựng DOM một lần
    let dotsHtml = '';
    if (multi) {
        for (let i = 0; i < wishes.length; i++) {
            dotsHtml += '<span class="wish-dot" data-i="' + i + '"></span>';
        }
    }
    stage.innerHTML =
        '<div class="wish-card" id="wishCard">' +
            '<span class="wish-quote wish-quote-open">❝</span>' +
            '<p class="wish-text" id="wishText"></p>' +
            '<span class="wish-quote wish-quote-close">❞</span>' +
        '</div>' +
        (multi
            ? '<div class="wish-controls" id="wishControls">' +
                  '<div class="wish-hint" id="wishHint">' + t('wishTapHint') + '</div>' +
                  '<div class="wish-nav" id="wishNav">' +
                      '<button class="wish-arrow" id="wishPrev" aria-label="prev">‹</button>' +
                      '<div class="wish-dots">' + dotsHtml + '</div>' +
                      '<button class="wish-arrow" id="wishNext" aria-label="next">›</button>' +
                  '</div>' +
              '</div>'
            : '');
    // Không có cụm điều hướng → chừa đáy cho nút nhạc (xem CSS .no-controls)
    stage.classList.toggle('no-controls', !multi);

    const wishText = document.getElementById('wishText');
    const wishCard = document.getElementById('wishCard');
    const dots = stage.querySelectorAll('.wish-dot');
    const prevBtn = document.getElementById('wishPrev');
    const nextBtn = document.getElementById('wishNext');
    const hint = document.getElementById('wishHint');
    const controls = document.getElementById('wishControls');
    const nav = document.getElementById('wishNav');

    // Cụm điều hướng nằm giữa đáy, cùng hàng với nút nhạc ở góc trái.
    // Màn hẹp hoặc nhiều lời chúc (dãy chấm dài) → hai cụm có thể chạm nhau:
    //   • bên phải còn chỗ → đẩy cụm sang phải, vẫn giữ cùng hàng;
    //   • không đủ chỗ     → nâng cụm lên trên nút nhạc.
    function avoidMusicBtn() {
        if (!controls || !nav) return;
        controls.classList.remove('raised');
        controls.style.left = '';
        const mb = document.getElementById('matrixMusicBtn');
        if (!mb) return;
        const m = mb.getBoundingClientRect();
        if (!m.width) return; // nút nhạc đang ẩn
        const n = nav.getBoundingClientRect();
        const shift = Math.ceil(m.right + 10 - n.left);
        if (shift <= 0) return;
        if (n.right + shift <= window.innerWidth - 12) controls.style.left = shift + 'px';
        else controls.classList.add('raised');
    }
    if (stage._resizeHandler) window.removeEventListener('resize', stage._resizeHandler);
    stage._resizeHandler = avoidMusicBtn;
    window.addEventListener('resize', avoidMusicBtn);

    let idx = -1;
    let animating = false;
    let celebrated = false;
    let finished = false;

    function atLast() { return idx === wishes.length - 1; }

    function celebrate() {
        if (celebrated) return;
        celebrated = true;
        if (typeof showConfetti === 'function') showConfetti();
        if (typeof showFirework === 'function') setTimeout(showFirework, 200);
    }

    function finish() {
        if (finished || !hasDone) return;
        finished = true;
        if (stage._keyHandler) {
            document.removeEventListener('keydown', stage._keyHandler);
            stage._keyHandler = null;
        }
        if (stage._resizeHandler) {
            window.removeEventListener('resize', stage._resizeHandler);
            stage._resizeHandler = null;
        }
        stage.classList.remove('show');
        setTimeout(function () { stage.innerHTML = ''; }, 800);
        onDone();
    }

    function render(i) {
        if (i < 0 || i >= wishes.length || i === idx || animating) return;
        const first = (idx === -1);
        idx = i;

        dots.forEach(function (d, di) { d.classList.toggle('active', di === i); });
        if (prevBtn) prevBtn.classList.toggle('disabled', i === 0);
        // Ở lời chúc cuối: có onDone thì mũi tên phải dùng để kết thúc
        // (sang hiệu ứng tim/pháo hoa), ngược lại vô hiệu hoá mũi tên phải.
        if (nextBtn) nextBtn.classList.toggle('disabled', atLast() && !hasDone);
        if (hint && !first) hint.classList.add('hide');

        animating = true;
        wishText.classList.add('fading');
        setTimeout(function () {
            wishText.classList.remove('fading');
            // Lời chúc trước có thể đã được cuộn xuống → đưa thẻ về đầu
            wishCard.scrollTop = 0;
            typewriterEffect(wishText, wishes[i], 32).then(function () {
                animating = false;
                if (atLast()) setTimeout(celebrate, 400);
            });
        }, first ? 0 : 380);
    }

    function next() {
        if (atLast()) { if (hasDone) finish(); }
        else render(idx + 1);
    }
    function prev() { render(idx - 1); }

    if (multi) {
        nextBtn.addEventListener('click', function (e) { e.stopPropagation(); next(); });
        prevBtn.addEventListener('click', function (e) { e.stopPropagation(); prev(); });
        dots.forEach(function (d) {
            d.addEventListener('click', function (e) {
                e.stopPropagation();
                render(parseInt(this.dataset.i, 10));
            });
        });
    }
    // Chạm vào thẻ: xem lời chúc kế tiếp, hoặc kết thúc nếu đang ở lời chúc cuối
    wishCard.addEventListener('click', function () {
        if (atLast()) { if (hasDone) finish(); }
        else if (multi) next();
    });
    // Điều hướng bằng bàn phím
    stage._keyHandler = function (e) {
        if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(); }
        else if (e.key === 'ArrowLeft') prev();
    };
    document.addEventListener('keydown', stage._keyHandler);

    stage.classList.add('show');
    avoidMusicBtn();
    requestAnimationFrame(function () {
        setTimeout(function () { render(0); }, 400);
    });

    // Fallback phát nhạc (giống showBook)
    setTimeout(function () {
        if (!isPlaying && birthdayAudio) {
            birthdayAudio.play().then(function () {
                _setMusicIcon(true);
                isPlaying = true;
            }).catch(function () {});
        }
    }, 800);
}

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 211, g: 155, b: 155 };
}


const book = document.getElementById('book');
const contentDisplay = document.getElementById('contentDisplay');
const contentText = document.getElementById('contentText');
let currentPage = 0;
let isFlipping = false;
let typewriterTimeout;
let isBookFinished = false;
let photoUrls = pages.filter(page => page.image && page.image.includes('/photos/')).map(page => page.image);

function showConfetti() {
    const confettiColors = ['#ff6f91', '#ff9671', '#ffc75f', '#f9f871', '#ff3c78'];

    // Sử dụng requestAnimationFrame thay vì loop trực tiếp
    let confettiCount = 0;
    function spawnConfetti() {
        if (confettiCount >= maxConfetti) return;

        const confetti = getConfettiFromPool();
        confetti.style.backgroundColor = confettiColors[Math.floor(Math.random() * confettiColors.length)];
        confetti.style.setProperty('--x', (Math.random() * 400 - 200) + 'px');
        confetti.style.setProperty('--y', (Math.random() * -400) + 'px');
        confetti.style.left = (window.innerWidth / 2) + 'px';
        confetti.style.top = (window.innerHeight / 2) + 'px';
        document.body.appendChild(confetti);

        // Sử dụng setTimeout tối ưu hơn
        setTimeout(() => returnConfettiToPool(confetti), 1000);

        confettiCount++;

        // Spawn tiếp theo với delay nhỏ hơn
        if (confettiCount < maxConfetti) {
            setTimeout(spawnConfetti, 20); // Giảm delay
        }
    }

    spawnConfetti();
}

let fireworkContainer = null;
function showFirework() {
    if (!fireworkContainer) {
        fireworkContainer = document.getElementById('fireworkContainer');
    }

    // Xóa nội dung cũ một cách hiệu quả
    fireworkContainer.innerHTML = '';
    fireworkContainer.style.opacity = 1;

    // Sử dụng DocumentFragment để tối ưu DOM manipulation
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < 20; i++) { // Giảm từ 30 xuống 20
        const fw = document.createElement('div');
        fw.className = 'firework';
        fw.style.transform = `rotate(${i * 18}deg) translateY(-40px)`; // Tăng góc để bù trừ việc giảm số lượng
        fragment.appendChild(fw);
    }

    fireworkContainer.appendChild(fragment);

    // Sử dụng requestAnimationFrame cho smooth animation
    requestAnimationFrame(() => {
        setTimeout(() => {
            fireworkContainer.style.opacity = 0;
        }, 1000);
    });
}


// 3. Tối ưu hóa hiệu ứng trái tim ảnh với throttling
const photoCache = new Map();
let heartPhotosCreated = 0;
const maxHeartPhotos = 24;

function preloadPhoto(url) {
    if (photoCache.has(url)) {
        return photoCache.get(url);
    }

    const img = new Image();
    img.src = url;
    photoCache.set(url, img);
    return img;
}

// ── ORBITING HEART PHOTOS ────────────────────────────────────
// Ảnh di chuyển theo quỹ đạo trái tim, chiều kim đồng hồ.
// Khi lên đỉnh trên → z-index cao nhất, scale lớn, không bị che.

var _heartOrbit = {
    photos: [],
    running: false,
    animId: null,
    speed: 0.0003,  // rad per ms — tốc độ xoay
};

function heartX(t) { return 16 * Math.pow(Math.sin(t), 3); }
function heartY(t) { return -(13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t)); }

var _heartBounds = null;
function getHeartBounds() {
    if (_heartBounds) return _heartBounds;

    var minX = Infinity;
    var maxX = -Infinity;
    var minY = Infinity;
    var maxY = -Infinity;
    for (var i = 0; i <= 720; i++) {
        var t = (i / 720) * 2 * Math.PI;
        var x = heartX(t);
        var y = heartY(t);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
    }

    _heartBounds = { minX: minX, maxX: maxX, minY: minY, maxY: maxY };
    return _heartBounds;
}

function getHeartPhotoDiameter() {
    return isCompactLandscapeViewport() ? 70 : 130;
}

function getHeartViewportLayout() {
    var bounds = getHeartBounds();
    var left = getVisualViewportOffsetLeft();
    var top = getVisualViewportOffsetTop();
    var width = getVisualViewportWidth();
    var height = getVisualViewportHeight();
    var photoRadius = (getHeartPhotoDiameter() * 1.3) / 2;
    var margin = isCompactLandscapeViewport() ? 8 : 18;

    var availableW = Math.max(0, width - (margin * 2) - (photoRadius * 2));
    var availableH = Math.max(0, height - (margin * 2) - (photoRadius * 2));
    var scaleX = availableW / Math.max(1, bounds.maxX - bounds.minX);
    var scaleY = availableH / Math.max(1, bounds.maxY - bounds.minY);
    var preferredScale = isCompactLandscapeViewport() ? 8 : 16;
    var scale = Math.max(3.8, Math.min(preferredScale, scaleX, scaleY));

    var centerX = left + width / 2 - ((bounds.minX + bounds.maxX) / 2) * scale;
    var centerY = top + height / 2 - ((bounds.minY + bounds.maxY) / 2) * scale;

    return {
        centerX: centerX,
        centerY: centerY,
        scale: scale
    };
}

function updateHeartOrbitLayout() {
    if (!_heartOrbit || !_heartOrbit.photos || !_heartOrbit.photos.length) return;

    var layout = getHeartViewportLayout();
    for (var i = 0; i < _heartOrbit.photos.length; i++) {
        _heartOrbit.photos[i].centerX = layout.centerX;
        _heartOrbit.photos[i].centerY = layout.centerY;
        _heartOrbit.photos[i].scale = layout.scale;
    }
}

function spawnHeartPhotosCentered() {
    // Lấy ảnh từ settings
    var activepages = (window.settings && window.settings.pages) || pages || [];
    photoUrls = activepages
        .filter(function(p){
          if (!p.image) return false;
          // Chấp nhận ảnh local /photos/ HOẶC ảnh Cloudinary (upload từ admin)
          if (p.image.includes("/photos/")) return true;
          if (p.image.includes("cloudinary.com/")) return true;
          return false;
        })
        .map(function(p){ return p.image; });

    if (!photoUrls.length) return;

    heartPhotosCreated = 0;
    _heartOrbit.photos = [];

    // Preload
    photoUrls.forEach(function(url){ preloadPhoto(url); });

    // Tạo danh sách ảnh ngẫu nhiên, không có 2 ảnh liền kề trùng nhau
    var total = maxHeartPhotos;
    var shuffled = [];
    for (var si = 0; si < total; si++) {
        var candidates = photoUrls.slice(); // copy
        // Loại bỏ ảnh trùng với ảnh trước đó
        if (si > 0) {
            var prev = shuffled[si - 1];
            candidates = candidates.filter(function(u){ return u !== prev; });
            if (!candidates.length) candidates = photoUrls.slice(); // fallback
        }
        // Nếu là ảnh cuối, cũng tránh trùng ảnh đầu (vì quỹ đạo tuần hoàn)
        if (si === total - 1 && total > 2) {
            var first = shuffled[0];
            candidates = candidates.filter(function(u){ return u !== first; });
            if (!candidates.length) candidates = photoUrls.slice();
        }
        shuffled.push(candidates[Math.floor(Math.random() * candidates.length)]);
    }

    syncViewportVars();
    var layout = getHeartViewportLayout();

    for (var i = 0; i < total; i++) {
        var photoUrl = shuffled[i];
        var el = document.createElement('img');
        el.src = photoUrl;
        el.className = 'photo';
        el.style.opacity = '0';
        el.style.transform = 'translate(-50%,-50%) scale(0)';
        el.style.transition = 'none';
        el.style.willChange = 'transform, left, top, z-index, opacity';
        document.body.appendChild(el);
        heartPhotosCreated++;

        // Mỗi ảnh bắt đầu cách đều trên quỹ đạo
        // t=PI/2 là đỉnh trên cùng của heart shape
        var baseAngle = (i / total) * 2 * Math.PI;

        _heartOrbit.photos.push({
            el: el,
            baseAngle: baseAngle,
            scale: layout.scale,
            centerX: layout.centerX,
            centerY: layout.centerY,
        });
    }

    // Fade in lần lượt
    var spawnIdx = 0;
    function fadeInNext() {
        if (spawnIdx >= _heartOrbit.photos.length) {
            // Tất cả đã hiện → xóa transition rồi bắt đầu xoay
            for (var k = 0; k < _heartOrbit.photos.length; k++) {
                _heartOrbit.photos[k].el.style.transition = 'box-shadow 0.4s ease';
            }
            _heartOrbit.running = true;
            _heartOrbit.lastTime = performance.now();
            _heartOrbit.globalAngle = 0;
            requestAnimationFrame(tickHeartOrbit);
            return;
        }
        var p = _heartOrbit.photos[spawnIdx];
        var t = p.baseAngle;
        var x = p.centerX + p.scale * heartX(t);
        var y = p.centerY + p.scale * heartY(t);
        p.el.style.left = x + 'px';
        p.el.style.top = y + 'px';
        p.el.style.opacity = '1';
        p.el.style.transform = 'translate(-50%,-50%) scale(1)';
        p.el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        spawnIdx++;
        setTimeout(fadeInNext, 60);
    }
    fadeInNext();
}

function tickHeartOrbit(now) {
    if (!_heartOrbit.running) return;

    var dt = now - _heartOrbit.lastTime;
    _heartOrbit.lastTime = now;
    // Clamp dt để tránh nhảy khi tab switch hoặc frame đầu
    if (dt > 100) dt = 16;

    // Chiều kim đồng hồ: t tăng = top→right→bottom→left→top (CW trên màn hình)
    _heartOrbit.globalAngle += _heartOrbit.speed * dt;
    // Normalize để tránh float overflow sau thời gian dài
    if (_heartOrbit.globalAngle > 1e6) _heartOrbit.globalAngle %= (2 * Math.PI);

    var photos = _heartOrbit.photos;
    var total = photos.length;
    var PI2 = 2 * Math.PI;

    for (var i = 0; i < total; i++) {
        var p = photos[i];
        var t = p.baseAngle + _heartOrbit.globalAngle;
        // Normalize t vào [0, 2PI)
        t = ((t % PI2) + PI2) % PI2;

        var x = p.centerX + p.scale * heartX(t);
        var y = p.centerY + p.scale * heartY(t);

        // Khoảng cách góc đến đỉnh lõm trên (t=0) và đỉnh nhọn dưới (t=PI)
        // distToCleft: khoảng cách đến t=0
        var distToCleft = t > Math.PI ? PI2 - t : t;
        // distToTip: khoảng cách đến t=PI
        var distToTip = Math.abs(t - Math.PI);

        // Gần đỉnh nào hơn → highlight
        var threshold = 0.45; // radian, vùng highlight
        var nearCleft = Math.max(0, 1 - distToCleft / threshold);
        var nearTip   = Math.max(0, 1 - distToTip / threshold);
        var highlight = Math.max(nearCleft, nearTip);

        // Z-index: highlight → cao, bình thường → thấp
        var z = 300 + Math.round(highlight * 100);

        // Scale: highlight → lớn hơn (1.3x), bình thường → 1x
        var s = 1 + highlight * 0.3;

        p.el.style.left = x + 'px';
        p.el.style.top = y + 'px';
        p.el.style.zIndex = z;
        p.el.style.transform = 'translate(-50%,-50%) scale(' + s + ')';

        // Box shadow sáng hơn khi highlight
        if (highlight > 0.5) {
            p.el.style.boxShadow = '0 0 30px rgba(255,105,180,1), 0 0 60px rgba(255,20,147,0.5)';
        } else {
            p.el.style.boxShadow = '0 0 20px rgba(255,105,180,0.8)';
        }
    }

    _heartOrbit.animId = requestAnimationFrame(tickHeartOrbit);
}

// Dọn dẹp khi cần
function stopHeartOrbit() {
    _heartOrbit.running = false;
    if (_heartOrbit.animId) {
        cancelAnimationFrame(_heartOrbit.animId);
        _heartOrbit.animId = null;
    }
}


// 7. Tối ưu hóa startHeartEffect
// ── BIRTHDAY BALLOONS ──────────────────────────────────────
var _balloonState = {
    interval: null,
    running: false
};

var balloonColors = [
    '#ff6b8a', '#ff8fab', '#e84393', '#fd79a8',
    '#a29bfe', '#6c5ce7', '#74b9ff', '#0984e3',
    '#fdcb6e', '#f39c12', '#e17055', '#d63031',
    '#00cec9', '#55efc4', '#ff7675', '#fab1a0'
];

function getRecipientName() {
    var seq = (window.settings || settings).sequence || '';
    var parts = seq.split('|');
    var skipWords = ['HAPPY', 'BIRTHDAY', 'TO', '❤', '💕', '💗', '💖', '💓', '🎂', '🎁', '🎉', '🎊', ''];
    for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i].trim();
        if (p && skipWords.indexOf(p) === -1 && p.length > 1 && !/^[\u2764\uFE0F\u{1F495}\u{1F496}\u{1F497}\u{1F493}\u{1F49E}\u{1F382}\u{1F381}\u{1F389}\u{1F38A}]+$/u.test(p)) {
            return p;
        }
    }
    return 'YOU';
}

var balloonShapes = ['', 'balloon-shape-round', 'balloon-shape-tall', 'balloon-shape-wide', 'balloon-shape-heart'];

var balloonTextColors = [
    '#ffffff', '#fff176', '#ffeb3b', '#ffccbc',
    '#f8bbd0', '#e1f5fe', '#b2ff59', '#ea80fc',
    '#84ffff', '#ffd54f', '#ff8a80', '#ccff90'
];

var balloonStringColors = [
    'rgba(255,255,255,0.5)', 'rgba(255,182,193,0.6)', 'rgba(255,105,180,0.5)',
    'rgba(173,216,230,0.6)', 'rgba(255,215,0,0.5)', 'rgba(144,238,144,0.5)',
    'rgba(221,160,221,0.6)', 'rgba(255,160,122,0.5)', 'rgba(135,206,250,0.6)',
    'rgba(255,228,181,0.5)', 'rgba(240,128,128,0.5)', 'rgba(186,85,211,0.5)'
];

function ensureBalloonSvgDefs() {
    if (document.getElementById('balloonSvgDefs')) return;
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'balloonSvgDefs';
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.position = 'absolute';
    svg.innerHTML =
        '<defs>' +
        '<clipPath id="balloonHeartClip" clipPathUnits="objectBoundingBox">' +
        '<path d="M0.5,1 C0.5,1 0.02,0.62 0.02,0.35 C0.02,0.15 0.15,0 0.33,0 C0.42,0 0.48,0.06 0.5,0.15 C0.52,0.06 0.58,0 0.67,0 C0.85,0 0.98,0.15 0.98,0.35 C0.98,0.62 0.5,1 0.5,1Z"/>' +
        '</clipPath>' +
        '</defs>';
    document.body.appendChild(svg);
}

function createBalloon() {
    if (!_balloonState.running) return;

    var recipientName = getRecipientName();
    var type = Math.floor(Math.random() * 3); // 0=photo, 1=name, 2=happy birthday

    var balloon = document.createElement('div');
    balloon.className = 'birthday-balloon';

    var color = balloonColors[Math.floor(Math.random() * balloonColors.length)];

    // Chọn hình dạng ngẫu nhiên
    var shape = balloonShapes[Math.floor(Math.random() * balloonShapes.length)];

    // ★ Lưu thông tin cho pop effect
    balloon.setAttribute('data-pop-type', type.toString());
    balloon.setAttribute('data-pop-color', color);
    balloon.setAttribute('data-pop-shape', shape);

    // Vị trí: nếu có ảnh → né 2 bên trái tim ảnh (trái 3-25%, phải 75-97%).
    // Nếu KHÔNG có ảnh (finale chỉ có chữ) → bay lên toàn màn hình (3-97%).
    var xPos;
    if (photoUrls.length > 0) {
        var side = Math.random() < 0.5 ? 'left' : 'right';
        xPos = (side === 'left') ? (Math.random() * 22 + 3) : (Math.random() * 22 + 75);
    } else {
        xPos = Math.random() * 94 + 3;
    }

    balloon.style.left = xPos + '%';
    balloon.style.bottom = '-140px';

    var duration = 8 + Math.random() * 5; // 8-13s
    balloon.style.animationDuration = duration + 's';
    balloon.style.animationDelay = (Math.random() * 0.5) + 's';

    // Sway wrapper — bọc cả bóng + dây, lắc cùng nhau
    var swayWrap = document.createElement('div');
    swayWrap.className = 'balloon-sway-wrap';
    swayWrap.style.animationDelay = (Math.random() * 3) + 's';
    swayWrap.style.animationDuration = (2.5 + Math.random() * 2) + 's';

    var inner = document.createElement('div');
    inner.className = 'balloon-inner' + (shape ? ' ' + shape : '');
    inner.style.backgroundColor = color;
    inner.style.color = color; // cho ::after dùng currentColor

    if (type === 0 && photoUrls.length > 0) {
        // Bong bóng ảnh
        var img = document.createElement('img');
        img.className = 'balloon-photo-img';
        var _src = photoUrls[Math.floor(Math.random() * photoUrls.length)];
        img.src = _src;
        inner.appendChild(img);
        balloon.setAttribute('data-pop-photo', _src);
    } else if (type === 1) {
        // Bong bóng tên người nhận
        var textEl = document.createElement('div');
        textEl.className = 'balloon-text-content';
        textEl.textContent = recipientName;
        var tc = balloonTextColors[Math.floor(Math.random() * balloonTextColors.length)];
        textEl.style.color = tc;
        inner.appendChild(textEl);
        balloon.setAttribute('data-pop-text', recipientName);
        balloon.setAttribute('data-pop-text-color', tc);
    } else {
        // Bong bóng HAPPY BIRTHDAY
        var textEl = document.createElement('div');
        textEl.className = 'balloon-text-content';
        textEl.textContent = 'HAPPY BIRTHDAY';
        var tc = balloonTextColors[Math.floor(Math.random() * balloonTextColors.length)];
        textEl.style.color = tc;
        inner.appendChild(textEl);
        balloon.setAttribute('data-pop-text', 'HAPPY BIRTHDAY');
        balloon.setAttribute('data-pop-text-color', tc);
    }

    // Dây bóng (wavy SVG — nhiều màu sắc)
    var stringColor = balloonStringColors[Math.floor(Math.random() * balloonStringColors.length)];
    var stringWrap = document.createElement('div');
    stringWrap.className = 'balloon-string-wrap';
    stringWrap.innerHTML = '<svg viewBox="0 0 26 75" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M13 0 C15 14 7 26 13 40 C19 52 8 64 13 75" fill="none" stroke="' + stringColor + '" stroke-width="1.8" stroke-linecap="round"/>' +
        '</svg>';

    // Cả bóng + dây đều nằm trong sway wrapper
    swayWrap.appendChild(inner);
    swayWrap.appendChild(stringWrap);
    balloon.appendChild(swayWrap);
    document.body.appendChild(balloon);

    // ★ CLICK/TAP — POP!
    balloon.addEventListener('click', function _onPop(e) {
        e.stopPropagation();
        balloon.removeEventListener('click', _onPop);
        if (typeof _doBalloonPop === 'function') _doBalloonPop(balloon);
    }, { passive: false });

    // Xóa sau khi animation xong
    var _removeTimer = setTimeout(function () {
        if (balloon.parentNode) balloon.parentNode.removeChild(balloon);
    }, (duration + 1) * 1000);
    balloon._removeTimer = _removeTimer;
}

function startBalloons() {
    if (_balloonState.running) return;
    _balloonState.running = true;

    // Inject SVG clip-path cho bóng trái tim
    ensureBalloonSvgDefs();

    // Spawn batch đầu tiên (4 bóng, lệch nhau)
    for (var i = 0; i < 4; i++) {
        setTimeout(createBalloon, i * 700);
    }

    // Tiếp tục spawn đều đặn
    _balloonState.interval = setInterval(function () {
        if (!_balloonState.running) return;
        createBalloon();
    }, 2200);
}

function stopBalloons() {
    _balloonState.running = false;
    if (_balloonState.interval) {
        clearInterval(_balloonState.interval);
        _balloonState.interval = null;
    }
    var balloons = document.querySelectorAll('.birthday-balloon');
    for (var i = 0; i < balloons.length; i++) {
        balloons[i].remove();
    }
    var svgDefs = document.getElementById('balloonSvgDefs');
    if (svgDefs) svgDefs.remove();
}

function startHeartEffect() {
    const currentSettings = window.settings || settings;
    if (!currentSettings.enableHeart) {
        return;
    }

    // Batch DOM updates
    const book = document.getElementById('book');
    const bookContainer = document.querySelector('.book-container');
    const contentDisplay = document.getElementById('contentDisplay');

    // Hide elements efficiently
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

    // Stagger effects để tránh blocking
    requestAnimationFrame(() => {
        setTimeout(() => {
            showConfetti();
        }, 100);

        setTimeout(() => {
            showFirework();
        }, 200);

        setTimeout(() => {
            spawnHeartPhotosCentered();
        }, 300);

        setTimeout(() => {
            startBalloons();
        }, 500);
    });
}

function checkBookFinished() {
    const totalPhysicalPages = Math.ceil(pages.length / 2);
    const lastPageIndex = totalPhysicalPages - 1;
    const lastPage = document.querySelector(`.page[data-page="${lastPageIndex}"]`);
    if (currentPage === lastPageIndex && lastPage && lastPage.classList.contains('flipped')) {
        if (!isBookFinished) {
            isBookFinished = true;
            const currentSettings = window.settings || settings;
            const overflow = currentSettings.overflowWishes;
            const hasOverflow = overflow && overflow.length && typeof showTextWishes === 'function';
            // Bắt lời chúc "cuối sách" (map['final']) TRƯỚC khi map bị xoá —
            // lời chúc này đáng lẽ hiện trên đầu khi sách đóng, nay chuyển xuống
            // đầu khung giữa.
            const finalWish = _sheetContentMap && _sheetContentMap['final'];
            // Overflow: trên đầu đã trống → chuyển nhanh sang khung giữa (0.9s).
            // Không overflow: giữ 2s cho người xem đọc lời chúc cuối trên đầu.
            const delay = hasOverflow ? 900 : 2000;
            setTimeout(() => {
                const contentDisplay = document.getElementById('contentDisplay');
                if (contentDisplay) {
                    contentDisplay.classList.remove('show');
                }
                _lastShownContent = '';
                _sheetContentMap = null;
                if (hasOverflow) {
                    // Lời chúc cuối sách + phần tràn → hiện lần lượt ở khung giữa,
                    // đọc xong mới sang hiệu ứng tim/pháo hoa.
                    const centerWishes = finalWish ? [finalWish].concat(overflow) : overflow.slice();
                    const _done = currentSettings.enableHeart ? startHeartEffect : undefined;
                    showTextWishes(centerWishes, _done);
                } else if (currentSettings.enableHeart) {
                    startHeartEffect();
                }
            }, delay);
        }
    }
}

function nextPage() {
    const totalPhysicalPages = Math.ceil(pages.length / 2);
    if (currentPage < totalPhysicalPages - 1 && !isFlipping) {
        isFlipping = true;
        const pageToFlip = document.querySelector(`.page[data-page="${currentPage}"]`);
        pageToFlip.classList.add('flipping');
        setTimeout(() => {
            pageToFlip.classList.remove('flipping');
            pageToFlip.classList.add('flipped');
            currentPage++;
            isFlipping = false;
            showPageContent('forward');
            checkBookFinished();
        }, 400);
    } else if (currentPage === totalPhysicalPages - 1 && !isFlipping) {
        const lastPage = document.querySelector(`.page[data-page="${currentPage}"]`);
        if (lastPage && !lastPage.classList.contains('flipped')) {
            isFlipping = true;
            lastPage.classList.add('flipping');
            setTimeout(() => {
                lastPage.classList.remove('flipping');
                lastPage.classList.add('flipped');
                isFlipping = false;
                showPageContent('forward');
                checkBookFinished();
            }, 400);
        }
    }
}

function prevPage() {
    if (currentPage > 0 && !isFlipping) {
        isFlipping = true;
        currentPage--;
        const pageToFlip = document.querySelector(`.page[data-page="${currentPage}"]`);
        pageToFlip.classList.add('flipping');
        setTimeout(() => {
            pageToFlip.classList.remove('flipping');
            pageToFlip.classList.remove('flipped');
            isFlipping = false;
            showPageContent('back');
            isBookFinished = false;
        }, 400);
    }
}

// 6. Tối ưu hóa typewriter effect
function typewriterEffect(element, text, speed = 50) {
    return new Promise((resolve) => {
        element.innerHTML = '';
        let i = 0;
        let lastScrollTime = 0;

        function type() {
            if (i < text.length) {
                element.innerHTML += text.charAt(i);
                i++;

                // Throttle scroll updates
                const now = Date.now();
                if (now - lastScrollTime > 100) { // Chỉ scroll mỗi 100ms
                    const container = element.closest('.content-display');
                    if (container && container.scrollHeight > container.clientHeight) {
                        container.scrollTop = container.scrollHeight - container.clientHeight;
                    }
                    lastScrollTime = now;
                }

                // Sử dụng requestAnimationFrame thay vì setTimeout khi có thể
                if (speed < 16) {
                    requestAnimationFrame(type);
                } else {
                    typewriterTimeout = setTimeout(type, speed);
                }
            } else {
                resolve();
            }
        }
        type();
    });
}

// Content display cho book: hiện content lần lượt theo thứ tự sheet
// Map mỗi sheet → content tương ứng (tuần tự)
var _lastShownContent = '';
var _sheetContentMap = null; // Sẽ build lần đầu khi cần

function _buildSheetContentMap() {
    var orderedContents = [];
    for (var i = 0; i < pages.length; i++) {
        if (pages[i] && pages[i].content) {
            orderedContents.push(pages[i].content);
        }
    }

    var totalPhysical = Math.ceil(pages.length / 2);
    var map = {}; // sheetIndex → content string

    // Gán content lần lượt cho các sheet (bắt đầu từ sheet 1, tức là lần lật đầu tiên)
    // Sheet 0 là trang bìa ban đầu, thường không có content
    // Mỗi lần lật forward = 1 content mới
    for (var ci = 0; ci < orderedContents.length; ci++) {
        var sheetIdx = ci + 1; // content[0] → hiện khi lật sang sheet 1, content[1] → sheet 2, ...
        if (sheetIdx < totalPhysical) {
            map[sheetIdx] = orderedContents[ci];
        } else {
            // Content cuối → gán vào sheet cuối (khi tất cả đã lật)
            map['final'] = orderedContents[ci];
        }
    }

    // Nếu content cuối chưa được gán vào 'final', gán content cuối cùng có sẵn
    if (!map['final'] && orderedContents.length > 0) {
        map['final'] = orderedContents[orderedContents.length - 1];
    }

    _sheetContentMap = map;
    return map;
}

async function showPageContent(direction) {
    // Lưu ý: KHÔNG cắt typewriter ở đây. Chỉ cắt khi thực sự chuyển sang nội
    // dung khác (hoặc ẩn khung). Nếu nội dung không đổi mà cắt, câu đang gõ dở
    // sẽ đứng khựng — ví dụ lời chúc cuối đang chạy chữ mà người dùng lật sang
    // cặp ảnh cuối thì phải gõ cho hết, không được dừng giữa chừng.

    // Build map nếu chưa có hoặc pages đã thay đổi
    if (!_sheetContentMap) {
        _buildSheetContentMap();
    }

    var totalPhysical = Math.ceil(pages.length / 2);
    var lastSheet = document.querySelector('.page[data-page="' + (totalPhysical - 1) + '"]');
    var allFlipped = lastSheet && lastSheet.classList.contains('flipped');

    // Xác định content cần hiển thị dựa trên trạng thái hiện tại
    var contentToShow = '';

    if (allFlipped) {
        // Sách đã đóng. Nếu còn lời chúc tràn (overflow) → KHÔNG hiển thị ở
        // khung trên nữa; lời chúc cuối + phần tràn sẽ hiện ở khung giữa
        // (do checkBookFinished đảm nhiệm). Tránh việc chữ nổi lơ lửng trên
        // đầu cuốn sách đã đóng.
        var _cs = window.settings || settings;
        if (_cs.overflowWishes && _cs.overflowWishes.length) {
            if (typewriterTimeout) clearTimeout(typewriterTimeout);
            contentDisplay.classList.remove('show');
            _lastShownContent = '';
            return;
        }
        // Tất cả sheet đã lật → hiện content cuối cùng (nếu có)
        contentToShow = _sheetContentMap['final'] || _sheetContentMap[totalPhysical - 1] || '';
    } else {
        // Content hiển thị = content của sheet hiện tại
        contentToShow = _sheetContentMap[currentPage] || '';

        // Nếu sheet hiện tại không có content riêng, tìm content gần nhất phía trước
        if (!contentToShow) {
            for (var s = currentPage - 1; s >= 0; s--) {
                if (_sheetContentMap[s]) {
                    contentToShow = _sheetContentMap[s];
                    break;
                }
            }
        }
    }

    if (!contentToShow) {
        // Không có content để hiển thị → ẩn khung
        if (typewriterTimeout) clearTimeout(typewriterTimeout);
        contentDisplay.classList.remove('show');
        _lastShownContent = '';
        return;
    }

    // Có content → hiện với typewriter nếu content mới
    if (contentToShow !== _lastShownContent) {
        // Nội dung MỚI → dừng typewriter cũ (nếu có) rồi gõ nội dung mới
        if (typewriterTimeout) clearTimeout(typewriterTimeout);
        _lastShownContent = contentToShow;
        contentDisplay.classList.add('show');
        contentText.innerHTML = '';
        await typewriterEffect(contentText, contentToShow, 30);
    } else {
        contentDisplay.classList.add('show');
    }
}

function createPlaceholderImage(text) {
    return `data:image/svg+xml;base64,${btoa(`
                <svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400">
                    <rect width="300" height="400" fill="#f0f0f0"/>
                    <text x="150" y="200" text-anchor="middle" font-family="Arial" font-size="16" fill="#999">
                        ${text}
                    </text>
                </svg>
            `)}`;
}



let startX = 0;
let startY = 0;
let startTime = 0;
let isDragging = false;
let currentTransform = 0;

book.addEventListener('touchstart', handleTouchStart, { passive: false });
book.addEventListener('touchmove', handleTouchMove, { passive: false });
book.addEventListener('touchend', handleTouchEnd, { passive: false });
book.addEventListener('mousedown', handleMouseStart);
book.addEventListener('mousemove', handleMouseMove);
book.addEventListener('mouseup', handleMouseEnd);
book.addEventListener('mouseleave', handleMouseEnd);

function handleTouchStart(e) {
    if (isFlipping) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    startTime = Date.now();
    isDragging = true;
    currentTransform = 0;
}

function handleMouseStart(e) {
    if (isFlipping) return;
    startX = e.clientX;
    startY = e.clientY;
    startTime = Date.now();
    isDragging = true;
    currentTransform = 0;
    e.preventDefault();
}

function handleTouchMove(e) {
    if (!isDragging || isFlipping) return;
    e.preventDefault();
    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    const deltaX = currentX - startX;
    const deltaY = currentY - startY;
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        handleSwipeMove(deltaX);
    }
}

function handleMouseMove(e) {
    if (!isDragging || isFlipping) return;
    const deltaX = e.clientX - startX;
    const deltaY = e.clientY - startY;
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        handleSwipeMove(deltaX);
    }
}

function handleSwipeMove(deltaX) {
    const swipeThreshold = 50;
    const maxRotation = 45;
    let rotation = Math.max(-maxRotation, Math.min(maxRotation, deltaX / 3));
    currentTransform = rotation;
    const currentPageElement = document.querySelector(`.page[data-page="${currentPage}"]`);
    if (currentPageElement && !currentPageElement.classList.contains('flipped')) {
        if (deltaX < -swipeThreshold) {
            currentPageElement.style.transform = `rotateY(${rotation}deg)`;
            currentPageElement.style.boxShadow = `${rotation / 10}px 10px 20px rgba(0,0,0,${0.3 + Math.abs(rotation / 100)})`;
        }
    } else if (currentPage > 0) {
        const prevPageElement = document.querySelector(`.page[data-page="${currentPage - 1}"]`);
        if (prevPageElement && prevPageElement.classList.contains('flipped') && deltaX > swipeThreshold) {
            prevPageElement.style.transform = `rotateY(${-180 + Math.abs(rotation)}deg)`;
            prevPageElement.style.boxShadow = `${-rotation / 10}px 10px 20px rgba(0,0,0,${0.3 + Math.abs(rotation / 100)})`;
        }
    }
}

function handleTouchEnd(e) {
    if (!isDragging || isFlipping) return;
    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;
    const deltaX = endX - startX;
    const deltaY = endY - startY;
    const deltaTime = Date.now() - startTime;
    handleSwipeEnd(deltaX, deltaY, deltaTime);
}

function handleMouseEnd(e) {
    if (!isDragging || isFlipping) return;
    const deltaX = e.clientX - startX;
    const deltaY = e.clientY - startY;
    const deltaTime = Date.now() - startTime;
    handleSwipeEnd(deltaX, deltaY, deltaTime);
}

function handleSwipeEnd(deltaX, deltaY, deltaTime) {
    isDragging = false;
    const allPages = document.querySelectorAll('.page');
    allPages.forEach(page => {
        page.style.transform = '';
        page.style.boxShadow = '';
    });
    const swipeThreshold = 50;
    const velocity = Math.abs(deltaX) / deltaTime;
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > swipeThreshold) {
        // Vuốt (swipe) — giữ nguyên logic cũ
        if (deltaX < 0) {
            nextPage();
        } else {
            prevPage();
        }
    } else if (velocity > 0.5 && Math.abs(deltaX) > 30) {
        // Vuốt nhanh (fast swipe)
        if (deltaX < 0) {
            nextPage();
        } else {
            prevPage();
        }
    } else if (Math.abs(deltaX) < 15 && Math.abs(deltaY) < 15 && deltaTime < 400) {
        // ✅ Nhấn/chạm (tap/click) — không có chuyển động đáng kể
        // Xác định vị trí nhấn so với tâm sách để quyết định lật tiến/lùi
        const bookEl = document.getElementById('book');
        if (bookEl) {
            const bookRect = bookEl.getBoundingClientRect();
            const bookCenterX = bookRect.left + bookRect.width / 2;
            if (startX > bookCenterX) {
                // Nhấn nửa phải → lật trang tiếp
                nextPage();
            } else {
                // Nhấn nửa trái → lật trang trước
                prevPage();
            }
        }
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        nextPage();
    } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevPage();
    }
});

book.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

// ── THEMED MUSIC BUTTON ───────────────────────────────────────────────────
const birthdayAudio = document.getElementById('birthdayAudio');
let isPlaying = false;

birthdayAudio.volume = 0.6;

// Ẩn nút cũ nếu còn tồn tại
(function(){ const old = document.getElementById('musicControl'); if(old) old.style.display='none'; })();

// Inject CSS
(function() {
    const s = document.createElement('style');
    s.textContent = `
    /* Ensure canvas never blocks clicks */
    #matrix-rain, canvas.canvas { pointer-events: none !important; }
    #matrixMusicBtn {
        position: fixed !important;
        bottom: 12px;
        left: 16px;
        z-index: 2147483647 !important;
        display: flex;
        align-items: center;
        gap: 10px;
        background: rgba(0,0,0,0.82);
        border: 1.5px solid rgba(255,20,147,0.55);
        border-radius: 40px;
        padding: 8px 18px 8px 10px;
        cursor: pointer !important;
        outline: none;
        pointer-events: auto !important;
        box-shadow: 0 0 14px rgba(255,20,147,0.25), inset 0 0 8px rgba(255,20,147,0.06);
        transition: box-shadow 0.3s, border-color 0.3s;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        isolation: isolate;
    }
    #matrixMusicBtn:hover {
        box-shadow: 0 0 26px rgba(255,20,147,0.55), inset 0 0 12px rgba(255,20,147,0.12);
        border-color: rgba(255,20,147,0.9);
    }
    #matrixMusicBtn .mmb-ring { position: relative; width: 36px; height: 36px; flex-shrink: 0; }
    #matrixMusicBtn .mmb-ring svg { position: absolute; inset: 0; }
    #matrixMusicBtn.playing .mmb-spin { animation: mmbSpin 3s linear infinite; }
    #matrixMusicBtn.playing .mmb-pulse { animation: mmbPulse 1.6s ease-in-out infinite; }
    @keyframes mmbSpin {
        from { transform-origin: 18px 18px; transform: rotate(0deg); }
        to   { transform-origin: 18px 18px; transform: rotate(360deg); }
    }
    @keyframes mmbPulse {
        0%,100% { opacity: 0.4; } 50% { opacity: 1; }
    }
    #matrixMusicBtn .mmb-label {
        font-family: 'Courier New', Courier, monospace;
        font-size: 11px;
        letter-spacing: 2.5px;
        font-weight: 700;
        color: rgba(255,105,180,0.9);
        text-transform: uppercase;
        line-height: 1;
    }
    #matrixMusicBtn .mmb-bars {
        display: flex; align-items: flex-end; gap: 2px; height: 14px;
        opacity: 0; transition: opacity 0.3s;
    }
    #matrixMusicBtn.playing .mmb-bars { opacity: 1; }
    #matrixMusicBtn .mmb-bar {
        width: 3px; border-radius: 2px; background: #ff1493;
        animation: mmbBar 0.9s ease-in-out infinite alternate;
    }
    #matrixMusicBtn .mmb-bar:nth-child(1){height:5px; animation-delay:0s}
    #matrixMusicBtn .mmb-bar:nth-child(2){height:12px;animation-delay:0.15s}
    #matrixMusicBtn .mmb-bar:nth-child(3){height:7px; animation-delay:0.3s}
    #matrixMusicBtn .mmb-bar:nth-child(4){height:14px;animation-delay:0.1s}
    #matrixMusicBtn .mmb-bar:nth-child(5){height:4px; animation-delay:0.25s}
    @keyframes mmbBar {
        from { transform: scaleY(0.3); opacity: 0.5; }
        to   { transform: scaleY(1);   opacity: 1; }
    }
    `;
    document.head.appendChild(s);
})();

// Tạo nút
const musicControl = document.createElement('button');
musicControl.id = 'matrixMusicBtn';
musicControl.title = 'Phát / Dừng nhạc';
musicControl.innerHTML = `
    <div class="mmb-ring">
        <svg class="mmb-spin" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="18" cy="18" r="16" stroke="rgba(255,20,147,0.5)" stroke-width="1.2" stroke-dasharray="5 3"/>
        </svg>
        <svg class="mmb-pulse" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="18" cy="18" r="11" stroke="rgba(255,105,180,0.6)" stroke-width="1"/>
        </svg>
        <svg class="mmb-icon" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="18" cy="18" r="8" fill="rgba(0,0,0,0.6)"/>
            <polygon id="mmb-play-icon" points="15,13 15,23 25,18" fill="#ff69b4" filter="url(#mmb-glow)"/>
            <rect id="mmb-pause-1" x="13" y="13" width="3.5" height="10" rx="1.5" fill="#ff69b4" filter="url(#mmb-glow)" opacity="0"/>
            <rect id="mmb-pause-2" x="19.5" y="13" width="3.5" height="10" rx="1.5" fill="#ff69b4" filter="url(#mmb-glow)" opacity="0"/>
            <defs>
                <filter id="mmb-glow" x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur stdDeviation="1.5" result="blur"/>
                    <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
            </defs>
        </svg>
    </div>
    <div class="mmb-bars">
        <div class="mmb-bar"></div><div class="mmb-bar"></div>
        <div class="mmb-bar"></div><div class="mmb-bar"></div>
        <div class="mmb-bar"></div>
    </div>
    <span class="mmb-label">MUSIC</span>
`;
document.body.appendChild(musicControl);

// Ẩn nút nhạc ban đầu — chỉ hiện sau khi bấm "Chạm để bắt đầu"
musicControl.style.display = 'none';

function _setMusicIcon(playing) {
    const play = document.getElementById('mmb-play-icon');
    const p1   = document.getElementById('mmb-pause-1');
    const p2   = document.getElementById('mmb-pause-2');
    if (!play) return;
    if (playing) {
        play.setAttribute('opacity','0'); p1.setAttribute('opacity','1'); p2.setAttribute('opacity','1');
        musicControl.classList.add('playing');
    } else {
        play.setAttribute('opacity','1'); p1.setAttribute('opacity','0'); p2.setAttribute('opacity','0');
        musicControl.classList.remove('playing');
    }
}

function toggleMusic() {
    if (isPlaying) {
        birthdayAudio.pause(); _setMusicIcon(false); isPlaying = false;
    } else {
        birthdayAudio.play().then(() => { _setMusicIcon(true); isPlaying = true; }).catch(() => {});
    }
}

musicControl.addEventListener('click', toggleMusic);

birthdayAudio.addEventListener('error', (e) => {
    console.warn('⚠️ Audio error – kiểm tra file nhạc tại jscp/settings.js');
});

document.addEventListener('visibilitychange', () => {
    if (document.hidden && isPlaying) birthdayAudio.pause();
});

// 8. Tối ưu hóa stars creation
let starsCreated = false;
function createStars() {
    if (starsCreated) return; // Tránh tạo lại stars

    const starsContainer = document.getElementById('starsContainer');
    starsContainer.innerHTML = '';

    const starCount = 100; // Giảm từ 150 xuống 100
    const starSizes = ['small', 'medium', 'large'];
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.className = `star ${starSizes[Math.floor(Math.random() * starSizes.length)]}`;

        // Batch style updates
        star.style.cssText = `
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation-duration: ${Math.random() * 3 + 1}s;
            animation-delay: ${Math.random() * 2}s;
        `;

        fragment.appendChild(star);
    }

    starsContainer.appendChild(fragment);
    starsCreated = true;
}

function showStars() {
    const starsContainer = document.getElementById('starsContainer');
    createStars();
    starsContainer.style.display = 'block';
}

function hideStars() {
    const starsContainer = document.getElementById('starsContainer');
    starsContainer.style.display = 'none';
}

// 9. Cleanup function để giải phóng memory
function cleanup() {
    // Clear timeouts
    if (typewriterTimeout) {
        clearTimeout(typewriterTimeout);
    }
    
    if (zIndexUpdateTimeout) {
        clearTimeout(zIndexUpdateTimeout);
    }

    // Clear pools
    confettiPool.length = 0;
    heartPool.length = 0;

    // Clear photo cache
    photoCache.clear();

    // Reset counters
    heartPhotosCreated = 0;
    starsCreated = false;

    // ✅ Stop balloons
    if (typeof stopBalloons === 'function') stopBalloons();
    
    // ✅ FIX: Reset z-index properties
    const book = document.getElementById('book');
    if (book) {
        const pages = book.querySelectorAll('.page');
        pages.forEach(page => {
            page.style.removeProperty('--page-z-index');
            page.style.removeProperty('--page-flipped-z-index');
        });
    }
}

// 10. Debounce resize events
let resizeTimeout;
function handleResize() {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        // Resize logic here
        const matrixCanvas = document.getElementById('matrix-rain');
        if (matrixCanvas) {
            matrixCanvas.width = window.innerWidth;
            matrixCanvas.height = getVisualViewportHeight() || window.innerHeight;
        }
    }, 100);
}

window.addEventListener('resize', handleResize);
// Call cleanup when page unloads
window.addEventListener('beforeunload', cleanup);

// ✅ FIX: Thêm các hàm quản lý z-index động cho pages
let zIndexUpdateTimeout;

function calculatePageZIndexes() {
    
    const book = document.getElementById('book');
    if (!book) {
        console.warn('⚠️ [WARNING] Book element not found');
        return;
    }
    
    const pages = book.querySelectorAll('.page');
    const totalPages = pages.length;
    
    
    if (totalPages === 0) {
        console.warn('⚠️ [WARNING] No pages found in book');
        return;
    }
    
    pages.forEach((page, physicalIndex) => {
        const logicalPageIndex = physicalIndex * 2;
        const nextLogicalPageIndex = logicalPageIndex + 1;
        
        // Tính toán z-index cho trang hiện tại
        const normalZIndex = totalPages - physicalIndex;
        const flippedZIndex = physicalIndex + 1;
        
        
        // Áp dụng z-index
        page.style.setProperty('--page-z-index', normalZIndex.toString());
        page.style.setProperty('--page-flipped-z-index', flippedZIndex.toString());
    });
    
}

function updatePageZIndexes() {
    clearTimeout(zIndexUpdateTimeout);
    zIndexUpdateTimeout = setTimeout(() => {
        calculatePageZIndexes();
    }, 100);
}

function setupPageObserver() {
    const book = document.getElementById('book');
    if (!book) {
        console.warn('⚠️ [WARNING] Book element not found for observer setup');
        return;
    }
    
    const observer = new MutationObserver((mutations) => {
        let shouldUpdate = false;
        
        mutations.forEach((mutation) => {
            if (mutation.type === 'childList') {
                shouldUpdate = true;
            }
        });
        
        if (shouldUpdate) {
            updatePageZIndexes();
        }
    });
    
    observer.observe(book, {
        childList: true,
        subtree: true
    });
    
}


/* ══════════════════════════════════════════════════════════════════════════════
   BALLOON POP v2 — Web Animations API (không phụ thuộc CSS keyframes)
   Mỗi hiệu ứng dùng element.animate() → đảm bảo chạy trên mọi trình duyệt
══════════════════════════════════════════════════════════════════════════════ */
var _doBalloonPop = (function () {
  'use strict';

  /* ═══ HELPERS ═══ */
  function R(a, b) { return Math.random() * (b - a) + a; }
  function RI(a, b) { return Math.floor(R(a, b)); }
  function pick(arr) { return arr[RI(0, arr.length)]; }
  function deg(d) { return d * Math.PI / 180; }

  /* Tạo element cố định tại (x,y) viewport, tự xóa sau ms */
  function mk(tag, x, y, w, h, extra) {
    var el = document.createElement(tag || 'div');
    el.style.cssText =
      'position:fixed;pointer-events:none;z-index:10000;' +
      'left:' + x + 'px;top:' + y + 'px;' +
      'width:' + w + 'px;height:' + h + 'px;' +
      'margin-left:' + (-w/2) + 'px;margin-top:' + (-h/2) + 'px;' +
      (extra || '');
    document.body.appendChild(el);
    return el;
  }

  function kill(el, ms) {
    setTimeout(function () { if (el && el.parentNode) el.remove(); }, ms);
  }

  /* Lấy tâm thực tế của balloon-inner */
  function getCenter(balloon) {
    var inn = balloon.querySelector('.balloon-inner');
    if (!inn) return null;
    var r = inn.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  var confettiColors = [
    '#ff6b8a','#ff8fab','#e84393','#fd79a8','#a29bfe','#6c5ce7',
    '#74b9ff','#0984e3','#fdcb6e','#f39c12','#55efc4','#ff7675',
    '#fab1a0','#ffd700','#ff69b4','#00cec9','#ff4757','#fff'
  ];
  var heartEmojis = ['❤️','💖','💗','💓','💕','💞','💝','🩷','♥️','🤍','🩵','💘'];
  var starChars = ['✦','✧','★','✶','✸','✹','❋','✺'];

  /* ═══ VIEWPORT SCALE ═══
     Mọi kích thước scale theo vmin (cạnh nhỏ viewport)
     Desktop 1080 → V≈1.0, Mobile 720 → V≈0.67
  ═══════════════════════════════════════════════════ */
  function V() { return Math.min(window.innerWidth, window.innerHeight) / 960; }

  /* Box-shadow helper — mobile 1 lớp, desktop 2-3 lớp (giảm lag) */
  function glow(color, s1, s2, s3) {
    if (isMobile) return '0 0 ' + s1 + 'px ' + color;
    return '0 0 ' + s1 + 'px ' + color + ',0 0 ' + (s2||s1*2) + 'px ' + color + (s3 ? ',0 0 ' + s3 + 'px ' + color + '66' : '');
  }

  /* ═══ COMMON: Flash + Ring ═══ */
  function popFlash(cx, cy) {
    var v = V();

    // Glow nền hồng
    var bgSz = Math.round(140 * v);
    var bg = mk('div', cx, cy, bgSz, bgSz,
      'border-radius:50%;background:radial-gradient(circle,rgba(255,105,180,0.5) 0%,rgba(255,20,147,0.2) 45%,transparent 75%);');
    bg.animate([
      { transform: 'scale(0.5)', opacity: 1 },
      { transform: 'scale(' + (3 * v + 0.5) + ')', opacity: 0 }
    ], { duration: 700, easing: 'ease-out', fill: 'forwards' });
    kill(bg, 800);

    // Flash trắng sáng
    var flSz = Math.round(100 * v);
    var flash = mk('div', cx, cy, flSz, flSz,
      'border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,1) 0%,rgba(255,255,255,0.6) 30%,rgba(255,105,180,0.4) 55%,transparent 80%);');
    flash.animate([
      { transform: 'scale(0.2)', opacity: 1 },
      { transform: 'scale(' + (3 * v + 0.5) + ')', opacity: 0 }
    ], { duration: 450, easing: 'ease-out', fill: 'forwards' });
    kill(flash, 550);

    // Ring hồng — scale theo viewport
    var ringSz = Math.round(280 * v);
    var ring = mk('div', cx, cy, 20, 20,
      'border-radius:50%;border:3px solid rgba(255,105,180,0.9);' +
      glow('rgba(255,105,180,0.6)', 20, 40) + ';');
    ring.animate([
      { width: '20px', height: '20px', marginLeft: '-10px', marginTop: '-10px', opacity: 1 },
      { width: ringSz+'px', height: ringSz+'px', marginLeft: (-ringSz/2)+'px', marginTop: (-ringSz/2)+'px', opacity: 0, borderWidth: '1px' }
    ], { duration: 650, easing: 'ease-out', fill: 'forwards' });
    kill(ring, 750);

    // Ring 2 trắng
    if (!isMobile) {
      setTimeout(function () {
        var r2Sz = Math.round(200 * v);
        var ring2 = mk('div', cx, cy, 10, 10,
          'border-radius:50%;border:2px solid rgba(255,255,255,0.7);box-shadow:0 0 15px rgba(255,255,255,0.4);');
        ring2.animate([
          { width: '10px', height: '10px', marginLeft: '-5px', marginTop: '-5px', opacity: 0.8 },
          { width: r2Sz+'px', height: r2Sz+'px', marginLeft: (-r2Sz/2)+'px', marginTop: (-r2Sz/2)+'px', opacity: 0 }
        ], { duration: 550, easing: 'ease-out', fill: 'forwards' });
        kill(ring2, 650);
      }, 70);
    }
  }

  /* ═══ 1. PHOTO POP ═══ */
  function popPhoto(cx, cy, photoSrc, color) {
    var v = V();
    popFlash(cx, cy);

    // Glow trung tâm
    var glSz = Math.round(130 * v);
    var glw = mk('div', cx, cy, glSz, glSz,
      'border-radius:50%;background:radial-gradient(circle,rgba(255,105,180,0.5) 0%,rgba(255,20,147,0.15) 55%,transparent 85%);');
    glw.animate([
      { transform: 'scale(0.5)', opacity: 0.8 },
      { transform: 'scale(1.5)', opacity: 0.7, offset: 0.3 },
      { transform: 'scale(2.2)', opacity: 0 }
    ], { duration: 1000, easing: 'ease-out', fill: 'forwards' });
    kill(glw, 1100);

    // MẢNH ẢNH VỠ — scale theo viewport
    var sz = Math.round(isMobile ? 55 : 70 * v);
    var maxDist = Math.round(220 * v);
    for (var row = 0; row < 3; row++) {
      for (var col = 0; col < 3; col++) {
        (function (r, c) {
          setTimeout(function () {
            var shard = mk('div', cx, cy, sz, sz,
              'border-radius:5px;overflow:hidden;border:2px solid rgba(255,255,255,0.85);' +
              'box-shadow:' + glow('rgba(255,105,180,0.8)', 12, 25) + ',0 3px 10px rgba(0,0,0,0.4);');
            var img = document.createElement('img');
            img.src = photoSrc;
            img.style.cssText = 'position:absolute;width:' + (sz*3) + 'px;height:' + (sz*3) + 'px;' +
              'left:' + (-c*sz) + 'px;top:' + (-r*sz) + 'px;object-fit:cover;';
            shard.appendChild(img);

            var angle = Math.atan2(r - 1, c - 1);
            if (r === 1 && c === 1) angle = R(0, 6.28);
            var dist = R(maxDist * 0.55, maxDist);
            var tx = Math.cos(angle) * dist + R(-30, 30);
            var tyPeak = -R(30 * v, 90 * v);
            var tyEnd = Math.sin(angle) * dist * 0.5 + R(30, 80) * v;
            var rot = R(-280, 280);
            var dur = R(isMobile ? 1400 : 1400, isMobile ? 2100 : 2100);

            shard.animate([
              { transform: 'translate(0,0) rotate(0deg) scale(1.2)', opacity: 1 },
              { transform: 'translate(' + (tx*0.35) + 'px,' + tyPeak + 'px) rotate(' + (rot*0.3) + 'deg) scale(1)', opacity: 1, offset: 0.25 },
              { transform: 'translate(' + (tx*0.65) + 'px,' + (tyPeak*0.3) + 'px) rotate(' + (rot*0.55) + 'deg) scale(0.7)', opacity: 0.7, offset: 0.5 },
              { transform: 'translate(' + tx + 'px,' + tyEnd + 'px) rotate(' + rot + 'deg) scale(0.2)', opacity: 0 }
            ], { duration: dur, easing: 'cubic-bezier(0.22,0.61,0.36,1)', fill: 'forwards' });
            kill(shard, dur + 100);
          }, (r * 3 + c) * 30);
        })(row, col);
      }
    }

    // CONFETTI — giảm trên mobile
    var confCount = isMobile ? 10 : 22;
    var confDist = Math.round(180 * v);
    for (var ci = 0; ci < confCount; ci++) {
      (function (idx) {
        setTimeout(function () {
          var cc = pick(confettiColors);
          var angle = R(0, 360);
          var dist = R(confDist * 0.4, confDist);
          var cx2 = Math.cos(deg(angle)) * dist;
          var cy2 = Math.sin(deg(angle)) * dist + R(15, 50) * v;
          var w = R(5, 10); var h = R(8, 18);

          var conf = mk('div', cx, cy, w, h,
            'background:' + cc + ';border-radius:' + (Math.random() > 0.5 ? '50%' : '2px') + ';' +
            'box-shadow:0 0 6px ' + cc + ';');
          conf.animate([
            { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
            { opacity: 1, offset: 0.25 },
            { transform: 'translate(' + cx2 + 'px,' + cy2 + 'px) rotate(' + R(-500,500) + 'deg) scale(0.1)', opacity: 0 }
          ], { duration: R(isMobile ? 900 : 800, isMobile ? 1500 : 1400), fill: 'forwards' });
          kill(conf, 1500);
        }, idx * 15);
      })(ci);
    }

    // SPARKLES — giảm trên mobile, glow đơn giản hơn
    var spCount = isMobile ? 10 : 22;
    var spDist = Math.round(200 * v);
    for (var i = 0; i < spCount; i++) {
      (function (idx) {
        setTimeout(function () {
          var angle = (idx / spCount) * 360 + R(-18, 18);
          var dist = R(spDist * 0.4, spDist);
          var sx = Math.cos(deg(angle)) * dist;
          var sy = Math.sin(deg(angle)) * dist;
          var size = R(isMobile ? 7 : 6, isMobile ? 13 : 13);
          var spColor = pick(['#fff','#ffd700','#ff69b4','#ff1493','#ffb6c1','#87ceeb']);

          var sp = mk('div', cx, cy, size, size,
            'border-radius:50%;background:' + spColor + ';' +
            'box-shadow:' + glow(spColor, size*1.5, size*3) + ';');
          sp.animate([
            { transform: 'translate(0,0) scale(1.8)', opacity: 1 },
            { opacity: 1, offset: 0.15 },
            { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(0)', opacity: 0 }
          ], { duration: R(600, 1000), easing: 'ease-out', fill: 'forwards' });
          kill(sp, 1100);
        }, idx * 15);
      })(i);
    }

    // NGÔI SAO
    var stCount = isMobile ? 4 : 8;
    var stDist = Math.round(200 * v);
    for (var s = 0; s < stCount; s++) {
      (function (idx) {
        setTimeout(function () {
          var angle = R(0, 360);
          var dist = R(stDist * 0.5, stDist);
          var tx = Math.cos(deg(angle)) * dist;
          var ty = Math.sin(deg(angle)) * dist;
          var sz = R(isMobile ? 22 : 22, isMobile ? 34 : 36);
          var sc = pick(['#ffd700','#ff69b4','#fff','#ffb6c1','#87ceeb']);

          var star = mk('div', cx, cy, 0, 0,
            'font-size:' + sz + 'px;color:' + sc + ';width:auto;height:auto;margin:0;' +
            'text-shadow:' + glow(sc, 10, 20) + ';');
          star.textContent = pick(starChars);
          star.animate([
            { transform: 'translate(0,0) scale(1.8) rotate(0deg)', opacity: 1 },
            { opacity: 1, offset: 0.12 },
            { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(0.3) rotate(360deg)', opacity: 0 }
          ], { duration: R(800, 1200), easing: 'ease-out', fill: 'forwards' });
          kill(star, 1300);
        }, 25 + idx * 30);
      })(s);
    }
  }

  /* ═══ 2. TEXT POP ═══ */
  function popTextFn(cx, cy, text, textColor, color) {
    var v = V();
    popFlash(cx, cy);

    // Shockwave màu bóng
    var swSz = Math.round(300 * v);
    var sw = mk('div', cx, cy, 10, 10,
      'border-radius:50%;border:3px solid ' + color + ';' +
      'box-shadow:' + glow(color, 25, 45) + ';');
    sw.animate([
      { width: '10px', height: '10px', marginLeft: '-5px', marginTop: '-5px', opacity: 1 },
      { width: swSz+'px', height: swSz+'px', marginLeft: (-swSz/2)+'px', marginTop: (-swSz/2)+'px', opacity: 0, borderWidth: '0.5px' }
    ], { duration: 700, easing: 'ease-out', fill: 'forwards' });
    kill(sw, 800);

    // Confetti
    var confCount = isMobile ? 15 : 35;
    var confDist = Math.round(220 * v);
    for (var i = 0; i < confCount; i++) {
      (function (idx) {
        setTimeout(function () {
          var cc = pick(confettiColors);
          var angle = R(0, 360);
          var dist = R(confDist * 0.35, confDist);
          var cx2 = Math.cos(deg(angle)) * dist;
          var cy2 = Math.sin(deg(angle)) * dist + R(20, 60) * v;
          var w = R(6, 11); var h = R(10, 20);

          var conf = mk('div', cx, cy, w, h,
            'background:' + cc + ';border-radius:' + (Math.random() > 0.5 ? '50%' : '2px') + ';' +
            'box-shadow:0 0 6px ' + cc + ';');
          conf.animate([
            { transform: 'translate(0,0) rotate(0deg) scale(1.2)', opacity: 1 },
            { opacity: 1, offset: 0.3 },
            { transform: 'translate(' + cx2 + 'px,' + cy2 + 'px) rotate(' + R(-600,600) + 'deg) scale(0.15)', opacity: 0 }
          ], { duration: R(isMobile ? 900 : 800, isMobile ? 1500 : 1400), fill: 'forwards' });
          kill(conf, 1500);
        }, idx * 10);
      })(i);
    }

    // Chữ bay
    if (text) {
      var chars = text.replace(/\s+/g, '').split('');
      var total = Math.min(chars.length, isMobile ? 10 : 16);
      var lDist = Math.round(200 * v);
      var letterColors = ['#fff','#ffd700','#ff69b4','#ffb6c1','#87ceeb','#dda0dd','#55efc4','#fab1a0','#ff6348','#a29bfe'];

      for (var l = 0; l < total; l++) {
        (function (idx, ch) {
          setTimeout(function () {
            var angle = R(0, 360);
            var dist = R(lDist * 0.5, lDist);
            var lx = Math.cos(deg(angle)) * dist;
            var ly = Math.sin(deg(angle)) * dist;
            var lr = R(-150, 150);
            var lColor = pick(letterColors);
            var sz = R(isMobile ? 24 : 26, isMobile ? 36 : 44);

            var letter = mk('div', cx, cy, 0, 0,
              'font-family:"Dancing Script","Pacifico",cursive;font-weight:700;' +
              'font-size:' + sz + 'px;color:' + lColor + ';width:auto;height:auto;margin:0;' +
              'text-shadow:' + glow(color, 12, 30) + ',0 2px 5px rgba(0,0,0,0.5);');
            letter.textContent = ch;
            letter.animate([
              { transform: 'translate(0,0) scale(2.2) rotate(0deg)', opacity: 1 },
              { transform: 'translate(' + (lx*0.12) + 'px,' + (ly*0.12) + 'px) scale(1.6)', opacity: 1, offset: 0.12 },
              { transform: 'translate(' + lx + 'px,' + ly + 'px) scale(0.4) rotate(' + lr + 'deg)', opacity: 0 }
            ], { duration: R(isMobile ? 1200 : 1000, isMobile ? 1700 : 1600), fill: 'forwards' });
            kill(letter, 1700);
          }, 50 + idx * 35);
        })(l, chars[l]);
      }
    }

    // Sparkles
    var spCount = isMobile ? 8 : 14;
    var spDist = Math.round(160 * v);
    for (var s = 0; s < spCount; s++) {
      (function (idx) {
        setTimeout(function () {
          var angle = (idx / spCount) * 360;
          var dist = R(spDist * 0.45, spDist);
          var size = R(5, 10);
          var sc = pick(['#fff','#ffd700','#ff69b4','#ffb6c1']);
          var sp = mk('div', cx, cy, size, size,
            'border-radius:50%;background:' + sc + ';box-shadow:' + glow(sc, size*1.5, size*3) + ';');
          sp.animate([
            { transform: 'translate(0,0) scale(1.5)', opacity: 1 },
            { transform: 'translate(' + (Math.cos(deg(angle))*dist) + 'px,' + (Math.sin(deg(angle))*dist) + 'px) scale(0)', opacity: 0 }
          ], { duration: R(500, 800), easing: 'ease-out', fill: 'forwards' });
          kill(sp, 900);
        }, 15 + idx * 15);
      })(s);
    }
  }

  /* ═══ 3. HEART POP ═══ */
  function popHeart(cx, cy, color) {
    var v = V();
    popFlash(cx, cy);

    // Love ring
    var lrSz = Math.round(240 * v);
    var lr = mk('div', cx, cy, 10, 10,
      'border-radius:50%;border:3px solid rgba(255,105,180,0.7);' +
      'box-shadow:' + glow('rgba(255,20,147,0.4)', 20, 40) + ';');
    lr.animate([
      { width: '10px', height: '10px', marginLeft: '-5px', marginTop: '-5px', opacity: 1 },
      { width: lrSz+'px', height: lrSz+'px', marginLeft: (-lrSz/2)+'px', marginTop: (-lrSz/2)+'px', opacity: 0 }
    ], { duration: 800, easing: 'ease-out', fill: 'forwards' });
    kill(lr, 900);

    // Mini hearts
    var hCount = isMobile ? 12 : 20;
    var hDist = Math.round(200 * v);
    for (var h = 0; h < hCount; h++) {
      (function (idx) {
        setTimeout(function () {
          var emoji = pick(heartEmojis);
          var angle = (idx / hCount) * 360 + R(-20, 20);
          var dist = R(hDist * 0.4, hDist);
          var hx = Math.cos(deg(angle)) * dist;
          var hy = Math.sin(deg(angle)) * dist;
          var hr = R(-80, 80);
          var sz = R(isMobile ? 20 : 20, isMobile ? 32 : 38);

          var heart = mk('div', cx, cy, 0, 0,
            'font-size:' + sz + 'px;width:auto;height:auto;margin:0;' +
            (isMobile ? '' : 'filter:drop-shadow(0 0 6px rgba(255,105,180,0.8));'));
          heart.textContent = emoji;
          heart.animate([
            { transform: 'translate(0,0) scale(1.8) rotate(0deg)', opacity: 1 },
            { opacity: 1, offset: 0.18 },
            { transform: 'translate(' + hx + 'px,' + hy + 'px) scale(0.3) rotate(' + hr + 'deg)', opacity: 0 }
          ], { duration: R(isMobile ? 1000 : 900, isMobile ? 1600 : 1500), fill: 'forwards' });
          kill(heart, 1600);
        }, idx * 25);
      })(h);
    }

    // Hạt hồng
    var pCount = isMobile ? 12 : 25;
    var pDist = Math.round(180 * v);
    var pinks = ['#ff69b4','#ff1493','#ffb6c1','#ff85a2','#ff6b8a','#e84393','#fd79a8','#ff4757'];
    for (var p = 0; p < pCount; p++) {
      (function (idx) {
        setTimeout(function () {
          var angle = R(0, 360);
          var dist = R(pDist * 0.35, pDist);
          var px = Math.cos(deg(angle)) * dist;
          var py = Math.sin(deg(angle)) * dist;
          var size = R(4, 10);
          var pc = pick(pinks);

          var pt = mk('div', cx, cy, size, size,
            'border-radius:50%;background:' + pc + ';box-shadow:' + glow(pc, size*1.5, size*2.5) + ';');
          pt.animate([
            { transform: 'translate(0,0) scale(1.2)', opacity: 1 },
            { transform: 'translate(' + px + 'px,' + py + 'px) scale(0)', opacity: 0 }
          ], { duration: R(500, 900), easing: 'ease-out', fill: 'forwards' });
          kill(pt, 1000);
        }, idx * 10);
      })(p);
    }

    // Ngôi sao
    var stCount = isMobile ? 3 : 6;
    var stDist = Math.round(170 * v);
    for (var s = 0; s < stCount; s++) {
      (function (idx) {
        setTimeout(function () {
          var angle = R(0, 360);
          var dist = R(stDist * 0.5, stDist);
          var sz = R(16, 26);
          var sc = pick(['#ffd700','#ff69b4','#fff','#ffb6c1']);
          var star = mk('div', cx, cy, 0, 0,
            'font-size:' + sz + 'px;color:' + sc + ';width:auto;height:auto;margin:0;' +
            'text-shadow:' + glow(sc, 8, 16) + ';');
          star.textContent = pick(starChars);
          star.animate([
            { transform: 'translate(0,0) scale(1.5) rotate(0deg)', opacity: 1 },
            { transform: 'translate(' + (Math.cos(deg(angle))*dist) + 'px,' + (Math.sin(deg(angle))*dist) + 'px) scale(0.3) rotate(360deg)', opacity: 0 }
          ], { duration: R(700, 1100), easing: 'ease-out', fill: 'forwards' });
          kill(star, 1200);
        }, 40 + idx * 30);
      })(s);
    }
  }

  /* ═══ BALLOON SQUEEZE + DISPATCH ═══ */
  return function popBalloon(balloon) {
    if (balloon._popping) return;
    balloon._popping = true;

    // Dừng timer xóa tự nhiên
    if (balloon._removeTimer) clearTimeout(balloon._removeTimer);

    // Lấy vị trí tâm TRƯỚC KHI làm gì
    var center = getCenter(balloon);
    if (!center) { balloon.remove(); return; }
    var cx = center.x, cy = center.y;

    // Đọc info
    var popType = parseInt(balloon.getAttribute('data-pop-type')) || 0;
    var popColor = balloon.getAttribute('data-pop-color') || '#ff69b4';
    var popShape = balloon.getAttribute('data-pop-shape') || '';
    var popPhotoSrc = balloon.getAttribute('data-pop-photo') || '';
    var popText = balloon.getAttribute('data-pop-text') || '';
    var popTextColor = balloon.getAttribute('data-pop-text-color') || '#fff';

    // Dừng animation bay
    balloon.style.animationPlayState = 'paused';
    balloon.style.pointerEvents = 'none';

    // Squeeze animation trên balloon-inner
    var inner = balloon.querySelector('.balloon-inner');
    var stringEl = balloon.querySelector('.balloon-string-wrap');

    if (inner) {
      inner.animate([
        { transform: 'scale(1)' },
        { transform: 'scale(1.35, 0.65)', offset: 0.35 },
        { transform: 'scale(0.6, 1.4)', offset: 0.55 },
        { transform: 'scale(2.5, 0.15)', opacity: 1, offset: 0.85 },
        { transform: 'scale(3, 0.05)', opacity: 0 }
      ], { duration: 250, easing: 'ease-in', fill: 'forwards' });
    }

    if (stringEl) {
      stringEl.animate([
        { opacity: 1, transform: 'translateX(-50%) scaleY(1)' },
        { opacity: 0, transform: 'translateX(-50%) scaleY(0.1) translateY(50px)' }
      ], { duration: 200, easing: 'ease-out', fill: 'forwards' });
    }

    // Sau squeeze ngắn → spawn effects
    setTimeout(function () {
      // Quyết định loại nổ
      if (popShape === 'balloon-shape-heart') {
        popHeart(cx, cy, popColor);
      } else if (popType === 0 && popPhotoSrc) {
        popPhoto(cx, cy, popPhotoSrc, popColor);
      } else {
        popTextFn(cx, cy, popText, popTextColor, popColor);
      }
    }, 150);

    // Xóa balloon sau squeeze
    setTimeout(function () {
      if (balloon.parentNode) balloon.remove();
    }, 300);
  };
})();
