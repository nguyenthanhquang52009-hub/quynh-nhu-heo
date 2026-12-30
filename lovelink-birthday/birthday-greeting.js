/**
 * birthday-greeting.js — Birthday Greeting Reveal Frame v2
 * Hiển thị khung chúc mừng sinh nhật sau Clock Reveal
 * v2: Smooth pink-flash bridge + mobile performance fix
 *
 * API:  showBirthdayGreeting(onComplete)
 *       hideBirthdayGreeting()
 */
(function () {
  'use strict';

  /* ── Mobile detect ── */
  var _mob = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    || (('ontouchstart' in window) && Math.min(screen.width, screen.height) < 1024);

  /* ═══════════════════════════════════════════
     CSS
  ═══════════════════════════════════════════ */
  var css = document.createElement('style');
  css.id = 'bdg-css';
  css.textContent = [

    /* ── Overlay — nền tối với tông hồng để đồng bộ clock reveal ── */
    '#bdg-overlay{',
    '  position:fixed;inset:0;z-index:10002;',
    '  display:none;align-items:center;justify-content:center;',
    '  background:radial-gradient(ellipse at 50% 45%,#1a0012 0%,#0d000a 55%,#050003 100%);',
    '  overflow:hidden;',
    '}',
    '#bdg-overlay.active{display:flex}',

    /* ── Flash bridge — gradient hồng khớp với whiteout của clock reveal ── */
    '#bdg-flash{',
    '  position:absolute;inset:0;z-index:10;pointer-events:none;',
    '  background:radial-gradient(circle at 50% 50%,',
    '    rgba(255,105,180,.92) 0%,',
    '    rgba(255,60,130,.7) 20%,',
    '    rgba(255,20,100,.45) 45%,',
    '    rgba(180,10,80,.2) 70%,',
    '    rgba(80,5,40,.08) 100%);',
    '  opacity:1;',
    '}',

    /* ── Particles ── */
    '.bdg-particles{position:absolute;inset:0;pointer-events:none;overflow:hidden}',
    '.bdg-particle{',
    '  position:absolute;border-radius:50%;will-change:transform,opacity;',
    '  animation:bdgFloat var(--dur,6s) var(--delay,0s) linear infinite;',
    '}',
    '@keyframes bdgFloat{',
    '  0%{transform:translateY(0) scale(.6);opacity:0}',
    '  10%{opacity:.8}',
    '  85%{opacity:.15}',
    '  100%{transform:translateY(-110vh) scale(.2);opacity:0}',
    '}',

    /* ── Bokeh circles (desktop only — injected via JS) ── */
    '.bdg-bokeh{',
    '  position:absolute;border-radius:50%;',
    '  background:radial-gradient(circle,rgba(255,105,180,.09) 0%,transparent 70%);',
    '  animation:bdgBokeh var(--dur,8s) var(--delay,0s) ease-in-out infinite alternate;',
    '}',
    '@keyframes bdgBokeh{',
    '  0%{transform:scale(1);opacity:.2}',
    '  100%{transform:scale(1.3);opacity:.45}',
    '}',

    /* ── Frame ── */
    '.bdg-frame{',
    '  position:relative;z-index:2;',
    '  display:flex;flex-direction:column;align-items:center;',
    '  gap:14px;padding:40px 50px;',
    '}',

    /* ── Glow ring (desktop only — injected via JS) ── */
    '.bdg-glow-ring{',
    '  position:absolute;left:50%;top:50%;',
    '  width:clamp(380px,75vmin,700px);height:clamp(380px,75vmin,700px);',
    '  transform:translate(-50%,-50%);border-radius:50%;',
    '  background:radial-gradient(circle,rgba(255,20,147,.06) 0%,rgba(255,20,147,.02) 40%,transparent 68%);',
    '  animation:bdgGlowP 3s ease-in-out infinite;',
    '  pointer-events:none;z-index:1;',
    '}',
    '@keyframes bdgGlowP{',
    '  0%,100%{transform:translate(-50%,-50%) scale(1);opacity:.5}',
    '  50%{transform:translate(-50%,-50%) scale(1.1);opacity:1}',
    '}',

    /* ── Ornaments ── */
    '.bdg-ornament{',
    '  font-size:clamp(18px,3vw,28px);letter-spacing:18px;',
    '  color:rgba(255,215,0,.55);',
    '  text-shadow:0 0 8px rgba(255,215,0,.35);',
    '  opacity:0;',
    '}',
    '.bdg-orn-top{animation:bdgFadeIn .8s .6s ease forwards}',
    '.bdg-orn-bottom{animation:bdgFadeIn .8s 2.6s ease forwards}',

    /* ── Decorative lines ── */
    '.bdg-line{',
    '  height:1.5px;width:0;opacity:0;',
    '  background:linear-gradient(90deg,transparent,rgba(255,215,0,.4),rgba(255,215,0,.7),rgba(255,215,0,.4),transparent);',
    '}',
    '.bdg-line-top{animation:bdgLine 1s .8s ease forwards}',
    '.bdg-line-bottom{animation:bdgLine 1s 2.1s ease forwards}',

    /* ── HAPPY — vàng metallic ── */
    '.bdg-happy{',
    '  font-family:Georgia,"Palatino Linotype","Book Antiqua",serif;',
    '  font-size:clamp(2.8rem,6.5vw,5rem);',
    '  font-weight:700;',
    '  letter-spacing:.5em;',
    '  text-transform:uppercase;',
    '  background:linear-gradient(135deg,#ffd700 0%,#fff8dc 20%,#ffd700 40%,#daa520 60%,#ffd700 80%,#fff8dc 100%);',
    '  background-size:300% 100%;',
    '  -webkit-background-clip:text;-webkit-text-fill-color:transparent;',
    '  background-clip:text;',
    _mob ? '' : '  filter:drop-shadow(0 0 20px rgba(255,215,0,.32));',
    '  opacity:0;',
    '  animation:bdgDropIn 1s 1.1s cubic-bezier(.34,1.56,.64,1) forwards,',
    '           bdgShimmer 4s 3.2s linear infinite;',
    '}',

    /* ── BIRTHDAY — hồng gradient ── */
    '.bdg-birthday{',
    '  font-family:Pacifico,"Dancing Script",cursive;',
    '  font-size:clamp(4.5rem,14vw,11rem);',
    '  font-weight:400;line-height:1.5;padding-bottom:.15em;overflow:visible;',
    '  background:linear-gradient(135deg,#ff69b4 0%,#ff1493 25%,#ff69b4 50%,#ff85c8 75%,#ff1493 100%);',
    '  background-size:300% 100%;',
    '  -webkit-background-clip:text;-webkit-text-fill-color:transparent;',
    '  background-clip:text;',
    _mob
      ? '  filter:drop-shadow(0 0 20px rgba(255,20,147,.4));'
      : '  filter:drop-shadow(0 0 40px rgba(255,20,147,.5)) drop-shadow(0 0 80px rgba(255,20,147,.2));',
    '  opacity:0;',
    '  animation:bdgScaleIn 1.2s 1.5s cubic-bezier(.34,1.56,.64,1) forwards,',
    '           bdgShimmer 4s 3.6s linear infinite;',
    '}',

    /* ── "to" ── */
    '.bdg-to{',
    '  font-family:"Dancing Script",cursive;',
    '  font-size:clamp(1.4rem,3.5vw,2.2rem);',
    '  color:rgba(255,200,220,.5);',
    '  letter-spacing:.25em;font-style:italic;margin-top:2px;',
    '  opacity:0;animation:bdgFadeIn .8s 2.2s ease forwards;',
    '}',

    /* ── Name — rose gold ── */
    '.bdg-name{',
    '  font-family:"Dancing Script",cursive;',
    '  font-size:clamp(2.8rem,8vw,5.5rem);',
    '  font-weight:700;',
    '  background:linear-gradient(135deg,#ffc1d4 0%,#ffb6c1 30%,#ff8fb0 50%,#ffb6c1 70%,#ffe0ec 100%);',
    '  background-size:300% 100%;',
    '  -webkit-background-clip:text;-webkit-text-fill-color:transparent;',
    '  background-clip:text;',
    _mob
      ? '  filter:drop-shadow(0 0 16px rgba(255,105,180,.5));'
      : '  filter:drop-shadow(0 0 25px rgba(255,105,180,.6)) drop-shadow(0 0 55px rgba(255,20,147,.22));',
    '  opacity:0;',
    '  animation:bdgRiseIn 1s 2.4s cubic-bezier(.34,1.56,.64,1) forwards,',
    '           bdgShimmer 4s 4.2s linear infinite;',
    '}',

    /* ── Sparkles (desktop only) ── */
    '.bdg-sparkle{',
    '  position:absolute;pointer-events:none;',
    '  width:3px;height:3px;border-radius:50%;',
    '  background:#fff;',
    '  box-shadow:0 0 4px 1px rgba(255,215,0,.6),0 0 8px 2px rgba(255,105,180,.25);',
    '  animation:bdgSparkle var(--dur,2s) var(--delay,0s) ease-in-out infinite;',
    '}',
    '@keyframes bdgSparkle{',
    '  0%,100%{opacity:0;transform:scale(0)}',
    '  50%{opacity:1;transform:scale(1)}',
    '}',

    /* ═══ KEYFRAMES ═══ */
    '@keyframes bdgFadeIn{from{opacity:0}to{opacity:1}}',

    '@keyframes bdgDropIn{',
    '  from{opacity:0;transform:translateY(-28px) scale(.85)}',
    '  to{opacity:1;transform:translateY(0) scale(1)}',
    '}',

    '@keyframes bdgScaleIn{',
    '  0%{opacity:0;transform:scale(.35) rotate(-2deg)}',
    '  70%{transform:scale(1.03) rotate(0)}',
    '  100%{opacity:1;transform:scale(1) rotate(0)}',
    '}',

    '@keyframes bdgRiseIn{',
    '  from{opacity:0;transform:translateY(28px) scale(.85)}',
    '  to{opacity:1;transform:translateY(0) scale(1)}',
    '}',

    '@keyframes bdgLine{',
    '  from{width:0;opacity:0}',
    '  to{width:clamp(240px,52vw,500px);opacity:1}',
    '}',

    '@keyframes bdgShimmer{',
    '  0%{background-position:300% center}',
    '  100%{background-position:-300% center}',
    '}',

    /* ── Mobile landscape ── */
    '@media screen and (max-height:500px) and (orientation:landscape){',
    '  .bdg-frame{gap:4px;padding:8px 20px}',
    '  .bdg-happy{font-size:clamp(1.6rem,8vh,3rem);letter-spacing:.35em}',
    '  .bdg-birthday{font-size:clamp(3rem,18vh,6rem)}',
    '  .bdg-name{font-size:clamp(2rem,10vh,4rem)}',
    '  .bdg-ornament{font-size:clamp(10px,3vh,18px);letter-spacing:10px}',
    '  .bdg-to{font-size:clamp(1rem,3.5vh,1.5rem);margin-top:0}',
    '  .bdg-line-top,.bdg-line-bottom{animation-name:bdgLineSm}',
    '  @keyframes bdgLineSm{from{width:0;opacity:0}to{width:clamp(160px,38vw,320px);opacity:1}}',
    '}',

  ].join('\n');
  document.head.appendChild(css);

  /* ═══════════════════════════════════════════
     DOM
  ═══════════════════════════════════════════ */
  var overlay = document.createElement('div');
  overlay.id = 'bdg-overlay';
  overlay.innerHTML = [
    '<div id="bdg-flash"></div>',
    '<div class="bdg-particles" id="bdgParticles"></div>',
    _mob ? '' : '<div class="bdg-glow-ring"></div>',
    '<div class="bdg-frame" id="bdgFrame">',
    '  <div class="bdg-ornament bdg-orn-top">✦ &nbsp; ✦ &nbsp; ✦</div>',
    '  <div class="bdg-line bdg-line-top"></div>',
    '  <div class="bdg-happy">HAPPY</div>',
    '  <div class="bdg-birthday">Birthday</div>',
    '  <div class="bdg-line bdg-line-bottom"></div>',
    '  <div class="bdg-to">— to —</div>',
    '  <div class="bdg-name" id="bdgName"></div>',
    '  <div class="bdg-ornament bdg-orn-bottom">✦ &nbsp; ✦ &nbsp; ✦</div>',
    '</div>',
  ].join('');
  document.body.appendChild(overlay);

  /* ═══════════════════════════════════════════
     EFFECTS
     Mobile:  12 particles, NO bokeh, NO sparkles, NO glow ring
     Desktop: 40 particles, 6 bokeh, 14 sparkles, glow ring
  ═══════════════════════════════════════════ */
  var _pColors = ['#ffd700','#ffec8b','#ff69b4','#ff1493','#fff','#daa520','#ffb6c1'];

  function _createEffects() {
    var container = document.getElementById('bdgParticles');
    if (!container) return;
    container.innerHTML = '';

    /* ── Floating particles ── */
    var pCount = _mob ? 12 : 40;
    for (var i = 0; i < pCount; i++) {
      var p = document.createElement('div');
      p.className = 'bdg-particle';
      var sz = _mob ? (1.5 + Math.random() * 2) : (1.5 + Math.random() * 3.5);
      var c = _pColors[Math.floor(Math.random() * _pColors.length)];
      p.style.cssText =
        'width:' + sz + 'px;height:' + sz + 'px;' +
        'background:' + c + ';' +
        'left:' + (Math.random() * 100) + '%;' +
        'bottom:' + (-5 - Math.random() * 15) + '%;' +
        '--dur:' + (5 + Math.random() * 6) + 's;' +
        '--delay:-' + (Math.random() * 8) + 's;' +
        'box-shadow:0 0 ' + Math.round(sz * 2) + 'px ' + c + ';';
      container.appendChild(p);
    }

    /* ── Bokeh (desktop only) ── */
    if (!_mob) {
      for (var b = 0; b < 6; b++) {
        var bk = document.createElement('div');
        bk.className = 'bdg-bokeh';
        var bSz = 80 + Math.random() * 150;
        bk.style.cssText =
          'width:' + bSz + 'px;height:' + bSz + 'px;' +
          'left:' + (Math.random() * 90 + 5) + '%;' +
          'top:' + (Math.random() * 80 + 10) + '%;' +
          '--dur:' + (5 + Math.random() * 5) + 's;' +
          '--delay:-' + (Math.random() * 5) + 's;';
        container.appendChild(bk);
      }
    }

    /* ── Sparkles (desktop only) ── */
    if (!_mob) {
      var frame = document.getElementById('bdgFrame');
      if (!frame) return;
      frame.querySelectorAll('.bdg-sparkle').forEach(function (e) { e.remove(); });
      for (var s = 0; s < 14; s++) {
        var sp = document.createElement('div');
        sp.className = 'bdg-sparkle';
        sp.style.cssText =
          'left:' + (Math.random() * 120 - 10) + '%;' +
          'top:' + (Math.random() * 120 - 10) + '%;' +
          '--dur:' + (1.8 + Math.random() * 2.2) + 's;' +
          '--delay:' + (1 + Math.random() * 3) + 's;';
        frame.appendChild(sp);
      }
    }
  }

  /* ═══════════════════════════════════════════
     GET RECIPIENT NAME
  ═══════════════════════════════════════════ */
  function _getName() {
    if (window.FIREBASE_ENTER_NAME) return window.FIREBASE_ENTER_NAME;
    if (window.FIREBASE_SEQUENCE_NAME) return window.FIREBASE_SEQUENCE_NAME;

    var seq = '';
    if (window.settings && window.settings.sequence) seq = window.settings.sequence;
    else if (typeof settings !== 'undefined' && settings.sequence) seq = settings.sequence;
    if (!seq) return 'YOU';

    var parts = seq.split('|');
    var skip = ['HAPPY','BIRTHDAY','TO','❤','💕','💗','💖','💓','🎂','🎁','🎉','🎊',''];
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i].trim();
      if (p && skip.indexOf(p) === -1 && p.length > 1 &&
        !/^[\u2764\uFE0F\u{1F495}\u{1F496}\u{1F497}\u{1F493}\u{1F49E}\u{1F382}\u{1F381}\u{1F389}\u{1F38A}]+$/u.test(p)) {
        return p;
      }
    }
    return 'YOU';
  }

  /* ═══════════════════════════════════════════
     TIMERS
  ═══════════════════════════════════════════ */
  var _tm = [];
  function _L(fn, ms) { _tm.push(setTimeout(fn, ms)); }
  function _clr() { _tm.forEach(clearTimeout); _tm = []; }

  /* ═══════════════════════════════════════════
     RESET
  ═══════════════════════════════════════════ */
  function _reset() {
    var els = overlay.querySelectorAll(
      '.bdg-happy,.bdg-birthday,.bdg-name,.bdg-to,.bdg-line,.bdg-ornament'
    );
    els.forEach(function (el) {
      el.style.animation = 'none';
      void el.offsetHeight;
      el.style.animation = '';
    });
    overlay.style.opacity = '';
    overlay.style.transition = '';

    var flash = document.getElementById('bdg-flash');
    if (flash) {
      flash.style.transition = 'none';
      flash.style.opacity = '1';
    }
  }

  /* ═══════════════════════════════════════════
     SHOW
     Flow: clock whiteout (pink) → bdg-flash (same pink, seamless)
           → flash fades 2s → dark bg revealed → text enters
  ═══════════════════════════════════════════ */
  window.showBirthdayGreeting = function (done) {
    _clr();
    _reset();

    /* Set name */
    var nameEl = document.getElementById('bdgName');
    if (nameEl) nameEl.textContent = _getName();

    /* Build lightweight effects */
    _createEffects();

    var flash = document.getElementById('bdg-flash');

    /* Overlay appears instantly — flash hides the harsh bg transition */
    overlay.classList.add('active');
    overlay.style.opacity = '1';

    /* Ensure flash starts at full pink */
    if (flash) {
      flash.style.transition = 'none';
      flash.style.opacity = '1';
    }

    /* Double-rAF to ensure styles are committed, then fade flash */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (flash) {
          flash.style.transition = 'opacity 2s cubic-bezier(.25,.1,.25,1)';
          flash.style.opacity = '0';
        }
      });
    });

    /* CSS animation-delays handle staggered text entrance:
       ornament-top: 0.6s  |  line-top: 0.8s  |  HAPPY: 1.1s
       BIRTHDAY: 1.5s      |  line-btm: 2.1s  |  to: 2.2s
       name: 2.4s          |  ornament-btm: 2.6s
       → text emerges while flash is still partially fading (0→2s) */

    /* ── Auto-hide ── */
    var displayTime = 5800;
    var fadeTime = 1000;

    _L(function () {
      overlay.style.transition = 'opacity ' + (fadeTime / 1000) + 's ease';
      overlay.style.opacity = '0';
    }, displayTime);

    _L(function () {
      overlay.classList.remove('active');
      overlay.style.display = '';
      _reset();
      if (typeof done === 'function') done();
    }, displayTime + fadeTime + 100);
  };

  /* ═══════════════════════════════════════════
     HIDE
  ═══════════════════════════════════════════ */
  window.hideBirthdayGreeting = function () {
    _clr();
    overlay.classList.remove('active');
    overlay.style.display = '';
    overlay.style.opacity = '';
    overlay.style.transition = '';
    _reset();
  };

})();
