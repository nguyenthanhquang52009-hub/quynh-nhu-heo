/**
 * clock-reveal.js — Heart Clock Reveal v7
 * Performance-optimized: mobile-friendly (no SVG filters, fewer particles)
 *
 * API:  showClockReveal(onComplete)
 *       hideClockReveal()
 */
(function () {
  'use strict';
  var NUMS = ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  var PI2 = Math.PI * 2, DEG = Math.PI / 180;

  /* ── Mobile detection ── */
  var _mob = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    || (('ontouchstart' in window) && Math.min(screen.width, screen.height) < 1024);

  /* ═══ CSS ═══ */
  var st = document.createElement('style');
  st.id = 'cr-css';
  st.textContent = [
    '#cr-overlay{position:fixed;inset:0;z-index:10001;display:none;align-items:center;justify-content:center;overflow:hidden}',
    '#cr-overlay.active{display:flex}',
    '.cr-scene{position:relative;width:clamp(320px,65vmin,560px);height:clamp(320px,65vmin,560px)}',

    '.cr-heart{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;opacity:0;width:clamp(155px,32vmin,275px);height:clamp(143px,29.5vmin,253px);will-change:transform,opacity,filter}',
    '.cr-heart.show{animation:crHIn 1s cubic-bezier(.34,1.56,.64,1) forwards}',
    '@keyframes crHIn{0%{opacity:0;transform:translate(-50%,-50%) scale(0)}60%{opacity:1;transform:translate(-50%,-50%) scale(1.1)}100%{opacity:1;transform:translate(-50%,-50%) scale(1)}}',
    '.cr-heart svg{width:100%;height:100%;overflow:visible}',
    '.cr-heart.pulse svg{animation:crHP 1.8s ease-in-out infinite}',
    '@keyframes crHP{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}',
    '.cr-heart-glow{position:absolute;inset:-40%;border-radius:50%;background:radial-gradient(ellipse at 50% 45%,rgba(255,40,110,.35) 0%,rgba(255,20,100,.15) 35%,transparent 65%);z-index:2;pointer-events:none;animation:crGP 1.8s ease-in-out infinite}',
    '@keyframes crGP{0%,100%{opacity:.7;transform:scale(1)}50%{opacity:1;transform:scale(1.12)}}',

    '.cr-clock{position:absolute;inset:0;opacity:0;transition:opacity .9s ease;will-change:opacity,filter;z-index:5}',
    '.cr-clock.show{opacity:1}',
    '.cr-ring{position:absolute;inset:0}',

    '.cr-num{position:absolute;font-family:"Palatino Linotype","Book Antiqua","Georgia",serif;font-weight:700;',
    '  font-size:clamp(17px,3.8vmin,30px);color:rgba(255,210,230,.95);',
    '  text-shadow:0 0 8px rgba(255,105,180,.8),0 0 22px rgba(255,20,147,.45);',
    '  text-align:center;letter-spacing:.06em;opacity:0;transition:opacity .5s ease;white-space:nowrap}',
    '.cr-num.show{opacity:1}',

    '.cr-hand{position:absolute;left:50%;bottom:50%;transform-origin:50% 100%;opacity:0;transition:opacity .3s ease;z-index:6;will-change:transform}',
    '.cr-hand.show{opacity:1}',
    '.cr-hand-m{width:26px;height:clamp(95px,19vmin,168px);margin-left:-13px}',
    '.cr-hand-h{width:30px;height:clamp(68px,13.5vmin,120px);margin-left:-15px}',
    '.cr-hand svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 6px rgba(255,105,180,.7))}',

    '.cr-dot{position:absolute;left:50%;top:50%;width:clamp(10px,2vmin,16px);height:clamp(10px,2vmin,16px);',
    '  background:radial-gradient(circle,#fff 25%,#ff69b4 70%,rgba(255,20,147,.6));border-radius:50%;transform:translate(-50%,-50%);',
    '  box-shadow:0 0 12px rgba(255,105,180,.9);z-index:7;opacity:0;transition:opacity .3s ease}',
    '.cr-dot.show{opacity:1}',

    '.cr-glow{position:absolute;inset:-25%;border-radius:50%;background:radial-gradient(circle,rgba(255,105,180,.18) 0%,rgba(255,20,147,.06) 45%,transparent 68%);opacity:0;z-index:0;pointer-events:none;will-change:opacity,transform}',

    '.cr-spark{position:absolute;border-radius:50%;pointer-events:none;z-index:8}',
    '.cr-burst-el{position:fixed;inset:0;background:radial-gradient(circle,rgba(255,105,180,.9),rgba(255,40,120,.5) 35%,rgba(180,10,80,.2) 65%,transparent 85%);opacity:0;z-index:9;pointer-events:none}',
    '.cr-wave{position:absolute;left:50%;top:50%;width:0;height:0;border:2.5px solid rgba(255,105,180,.6);border-radius:50%;transform:translate(-50%,-50%);opacity:0;z-index:8;pointer-events:none}',
    '.cr-whiteout{position:fixed;inset:0;z-index:10;pointer-events:none;opacity:0;',
    '  background:radial-gradient(circle at 50% 50%,rgba(255,105,180,.85) 0%,rgba(255,60,130,.6) 20%,rgba(255,20,100,.35) 45%,rgba(180,10,80,.15) 70%,transparent 100%)}',
  ].join('\n');
  document.head.appendChild(st);

  /* ═══ DOM ═══ */
  var overlay = document.createElement('div');
  overlay.id = 'cr-overlay';
  var scene = document.createElement('div');
  scene.className = 'cr-scene';
  overlay.appendChild(scene);

  /* ── Crystal Heart — clean, no facet lines ── */
  var heartWrap = document.createElement('div');
  heartWrap.className = 'cr-heart';
  var HP = 'M50 90C50 90 2 57 2 30C2 12 15 0 33 0C42 0 49 7 50 15C51 7 58 0 67 0C85 0 98 12 98 30C98 57 50 90 50 90Z';
  heartWrap.innerHTML =
    '<div class="cr-heart-glow"></div>' +
    '<svg viewBox="0 0 100 92" xmlns="http://www.w3.org/2000/svg">' +
    '<defs>' +
      '<radialGradient id="crHB" cx="50%" cy="38%" r="58%" fx="48%" fy="33%">' +
        '<stop offset="0%" stop-color="#ffd6e8"/><stop offset="12%" stop-color="#ff8ec4"/>' +
        '<stop offset="35%" stop-color="#ff3c82"/><stop offset="60%" stop-color="#d81560"/>' +
        '<stop offset="100%" stop-color="#7a0a3a"/>' +
      '</radialGradient>' +
      '<radialGradient id="crHS" cx="36%" cy="28%" r="24%">' +
        '<stop offset="0%" stop-color="#fff" stop-opacity=".85"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<radialGradient id="crHI" cx="50%" cy="42%" r="45%">' +
        '<stop offset="0%" stop-color="#ffb0d0" stop-opacity=".5"/><stop offset="100%" stop-color="#ff1493" stop-opacity="0"/>' +
      '</radialGradient>' +
      /* Heart glow filter — only on desktop */
      (_mob ? '' : '<filter id="crHG"><feGaussianBlur stdDeviation="3" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>') +
    '</defs>' +
    '<path d="' + HP + '" fill="url(#crHB)"' + (_mob ? '' : ' filter="url(#crHG)"') + '/>' +
    '<path d="' + HP + '" fill="url(#crHI)"/>' +
    '<ellipse cx="37" cy="24" rx="14" ry="10" fill="url(#crHS)" transform="rotate(-12,37,24)"/>' +
    '<path d="' + HP + '" fill="none" stroke="rgba(255,200,220,.15)" stroke-width=".5"/>' +
    '</svg>';
  scene.appendChild(heartWrap);

  /* ═══ CLOCK RING LAYOUT ═══ */
  var clockEl = document.createElement('div');
  clockEl.className = 'cr-clock';
  scene.appendChild(clockEl);

  var R = 200;
  var rOuter = 190, rTrack = 178, rInner = 140;
  var rNumCenter = 158;

  var svg = ['<svg viewBox="0 0 400 400" class="cr-ring" xmlns="http://www.w3.org/2000/svg">'];

  /* Defs — filters only on desktop */
  svg.push('<defs>');
  if (!_mob) {
    svg.push('<filter id="crRG"><feGaussianBlur stdDeviation="2.5" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>');
    svg.push('<filter id="crRG2"><feGaussianBlur stdDeviation="5" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>');
    svg.push('<filter id="crFG"><feGaussianBlur stdDeviation="1.2" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>');
    svg.push('<filter id="crSpkG"><feGaussianBlur stdDeviation="2.5"/></filter>');
    svg.push('<filter id="crDotG"><feGaussianBlur stdDeviation="2" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>');
  }
  svg.push('</defs>');

  var fRG = _mob ? '' : ' filter="url(#crRG)"';
  var fRG2 = _mob ? '' : ' filter="url(#crRG2)"';
  var fFG = _mob ? '' : ' filter="url(#crFG)"';
  var fSpk = _mob ? '' : ' filter="url(#crSpkG)"';
  var fDot = _mob ? '' : ' filter="url(#crDotG)"';

  /* ═══ OUTER RING ═══ */
  svg.push('<circle cx="200" cy="200" r="' + rOuter + '" fill="none" stroke="rgba(255,40,100,.06)" stroke-width="' + (_mob ? 16 : 28) + '"/>');
  if (!_mob) svg.push('<circle cx="200" cy="200" r="' + rOuter + '" fill="none" stroke="rgba(255,80,150,.12)" stroke-width="12"' + fRG + '/>');
  svg.push('<circle cx="200" cy="200" r="' + rOuter + '" fill="none" stroke="rgba(255,150,195,' + (_mob ? '.4' : '.5') + ')" stroke-width="' + (_mob ? '1.5' : '2.2') + '"' + fRG2 + '/>');
  svg.push('<circle cx="200" cy="200" r="' + rOuter + '" fill="none" stroke="rgba(255,210,230,.75)" stroke-width=".9"/>');

  /* ═══ TRACK RING ═══ */
  svg.push('<circle cx="200" cy="200" r="' + rTrack + '" fill="none" stroke="rgba(255,80,150,.08)" stroke-width="' + (_mob ? 3 : 6) + '"/>');
  if (!_mob) svg.push('<circle cx="200" cy="200" r="' + rTrack + '" fill="none" stroke="rgba(255,150,195,.35)" stroke-width="1"' + fRG + '/>');
  svg.push('<circle cx="200" cy="200" r="' + rTrack + '" fill="none" stroke="rgba(255,200,220,.55)" stroke-width=".5"/>');

  /* ═══ INNER RING ═══ */
  svg.push('<circle cx="200" cy="200" r="' + rInner + '" fill="none" stroke="rgba(255,40,100,.05)" stroke-width="' + (_mob ? 8 : 12) + '"/>');
  if (!_mob) svg.push('<circle cx="200" cy="200" r="' + rInner + '" fill="none" stroke="rgba(255,100,160,.1)" stroke-width="5"' + fRG + '/>');
  svg.push('<circle cx="200" cy="200" r="' + rInner + '" fill="none" stroke="rgba(255,150,195,.4)" stroke-width="1.2"' + fRG2 + '/>');
  svg.push('<circle cx="200" cy="200" r="' + rInner + '" fill="none" stroke="rgba(255,200,220,.55)" stroke-width=".5"/>');

  /* ═══ TICK MARKS ═══ */
  var tickCount = _mob ? 24 : 60; /* fewer ticks on mobile */
  for (var t = 0; t < tickCount; t++) {
    var tFrac = _mob ? t / 24 : t / 60;
    var ang = tFrac * PI2 - Math.PI / 2;
    var isMaj = _mob ? (t % 2 === 0) : (t % 5 === 0);
    var ri = rTrack + 1;
    var ro = isMaj ? rOuter - 1 : rTrack + 8;
    var sw = isMaj ? 1.8 : .6;
    var op = isMaj ? .75 : .22;
    var x1 = R + ri * Math.cos(ang), y1 = R + ri * Math.sin(ang);
    var x2 = R + ro * Math.cos(ang), y2 = R + ro * Math.sin(ang);
    svg.push('<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="rgba(255,190,215,' + op + ')" stroke-width="' + sw + '" stroke-linecap="round"/>');
  }

  /* ═══ HOUR DOTS ═══ */
  for (var h = 0; h < 12; h++) {
    var ha = (h / 12) * PI2 - Math.PI / 2;
    var dx = R + rTrack * Math.cos(ha), dy = R + rTrack * Math.sin(ha);
    if (!_mob) svg.push('<circle cx="' + dx.toFixed(1) + '" cy="' + dy.toFixed(1) + '" r="4" fill="rgba(255,180,210,.4)"' + fDot + '/>');
    svg.push('<circle cx="' + dx.toFixed(1) + '" cy="' + dy.toFixed(1) + '" r="' + (_mob ? '2.5' : '2') + '" fill="rgba(255,230,240,.85)"/>');
  }

  /* ═══ GEOMETRIC FACET NETWORK ═══ */
  var hourPts = [], midPts = [], corePts = [];
  var rMid = rInner * 0.55, rCore = rInner * 0.28;
  for (var h = 0; h < 12; h++) {
    var ha = (h / 12) * PI2 - Math.PI / 2;
    hourPts.push({ x: R + rInner * Math.cos(ha), y: R + rInner * Math.sin(ha) });
    midPts.push({ x: R + rMid * Math.cos(ha), y: R + rMid * Math.sin(ha) });
    corePts.push({ x: R + rCore * Math.cos(ha), y: R + rCore * Math.sin(ha) });
  }

  /* Facet lines — NO filter on mobile */
  svg.push('<g stroke="rgba(255,120,170,.16)" stroke-width="0.7" fill="none"' + fFG + '>');
  for (var h = 0; h < 12; h++) {
    svg.push('<line x1="200" y1="200" x2="' + hourPts[h].x.toFixed(1) + '" y2="' + hourPts[h].y.toFixed(1) + '"/>');
  }

  /* Polygons */
  function mkPoly(pts) {
    var d = 'M';
    for (var i = 0; i < pts.length; i++) { d += pts[i].x.toFixed(1) + ',' + pts[i].y.toFixed(1); if (i < pts.length - 1) d += ' L'; }
    return d + ' Z';
  }
  svg.push('<path d="' + mkPoly(hourPts) + '"/>');
  svg.push('<path d="' + mkPoly(midPts) + '"/>');
  if (!_mob) svg.push('<path d="' + mkPoly(corePts) + '"/>');

  /* Cross connections */
  for (var h = 0; h < 12; h++) {
    var next = (h + 1) % 12, prev = (h + 11) % 12;
    svg.push('<line x1="' + hourPts[h].x.toFixed(1) + '" y1="' + hourPts[h].y.toFixed(1) + '" x2="' + midPts[next].x.toFixed(1) + '" y2="' + midPts[next].y.toFixed(1) + '"/>');
    svg.push('<line x1="' + hourPts[h].x.toFixed(1) + '" y1="' + hourPts[h].y.toFixed(1) + '" x2="' + midPts[prev].x.toFixed(1) + '" y2="' + midPts[prev].y.toFixed(1) + '"/>');
    if (!_mob) {
      svg.push('<line x1="' + midPts[h].x.toFixed(1) + '" y1="' + midPts[h].y.toFixed(1) + '" x2="' + corePts[next].x.toFixed(1) + '" y2="' + corePts[next].y.toFixed(1) + '"/>');
      svg.push('<line x1="' + midPts[h].x.toFixed(1) + '" y1="' + midPts[h].y.toFixed(1) + '" x2="' + corePts[prev].x.toFixed(1) + '" y2="' + corePts[prev].y.toFixed(1) + '"/>');
    }
  }
  svg.push('</g>');

  /* Vertex dots — desktop only */
  if (!_mob) {
    svg.push('<g stroke="rgba(255,170,200,.1)" stroke-width="0.4" fill="none">');
    for (var h = 0; h < 12; h++) svg.push('<line x1="200" y1="200" x2="' + hourPts[h].x.toFixed(1) + '" y2="' + hourPts[h].y.toFixed(1) + '"/>');
    svg.push('</g>');
    svg.push('<g fill="rgba(255,180,210,.3)">');
    for (var h = 0; h < 12; h++) {
      svg.push('<circle cx="' + midPts[h].x.toFixed(1) + '" cy="' + midPts[h].y.toFixed(1) + '" r="1.6"/>');
      svg.push('<circle cx="' + corePts[h].x.toFixed(1) + '" cy="' + corePts[h].y.toFixed(1) + '" r="1.1"/>');
    }
    svg.push('</g>');
  }

  /* Sparkle dots — fewer on mobile, no filter */
  var spkCount = _mob ? 12 : 36;
  for (var sd = 0; sd < spkCount; sd++) {
    var sda = (sd / spkCount) * PI2 - Math.PI / 2;
    var sdx = R + rOuter * Math.cos(sda), sdy = R + rOuter * Math.sin(sda);
    var sR = (0.7 + Math.random() * 1.0).toFixed(1);
    if (!_mob) svg.push('<circle cx="' + sdx.toFixed(1) + '" cy="' + sdy.toFixed(1) + '" r="' + sR + '" fill="rgba(255,220,235,' + (.12 + Math.random() * .3).toFixed(2) + ')"' + fSpk + '/>');
    svg.push('<circle cx="' + sdx.toFixed(1) + '" cy="' + sdy.toFixed(1) + '" r="' + (sR * (_mob ? .8 : .4)).toFixed(1) + '" fill="rgba(255,245,250,' + (.25 + Math.random() * .35).toFixed(2) + ')"/>');
  }

  svg.push('</svg>');
  clockEl.innerHTML = svg.join('');

  /* ═══ ROMAN NUMERALS ═══ */
  for (var n = 0; n < 12; n++) {
    var nDeg = n * 30, nRad = nDeg * DEG;
    var nx = R + rNumCenter * Math.sin(nRad), ny = R - rNumCenter * Math.cos(nRad);
    var num = document.createElement('div');
    num.className = 'cr-num';
    num.textContent = NUMS[n];
    num.style.cssText = 'left:' + ((nx / 400) * 100).toFixed(1) + '%;top:' + ((ny / 400) * 100).toFixed(1) + '%;transform:translate(-50%,-50%) rotate(' + nDeg + 'deg)';
    num.setAttribute('data-deg', nDeg);
    clockEl.appendChild(num);
  }

  /* ═══ HANDS — SVG arrow light beams ═══ */
  function makeHandSVG(type) {
    var isMin = type === 'minute';
    var w = isMin ? 26 : 30, cx = w / 2;
    var arrowW = isMin ? 9 : 11, arrowH = isMin ? 12 : 10, shaftW = isMin ? 2.4 : 3.2;

    var s = '<svg viewBox="0 0 ' + w + ' 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><defs>';
    s += '<linearGradient id="crH' + type + '" x1="0" y1="1" x2="0" y2="0">';
    s += '<stop offset="0%" stop-color="#ff69b4" stop-opacity=".1"/><stop offset="20%" stop-color="#ff8ec4" stop-opacity=".35"/>';
    s += '<stop offset="50%" stop-color="#ffb6d9" stop-opacity=".65"/><stop offset="75%" stop-color="#ffdce8" stop-opacity=".88"/>';
    s += '<stop offset="100%" stop-color="#fff" stop-opacity="1"/></linearGradient></defs>';
    s += '<path d="M' + cx + ' 0 L' + (cx + arrowW / 2) + ' ' + arrowH + ' L' + (cx + shaftW / 2) + ' ' + (arrowH + 2) + ' L' + (cx + shaftW / 2) + ' 100 L' + (cx - shaftW / 2) + ' 100 L' + (cx - shaftW / 2) + ' ' + (arrowH + 2) + ' L' + (cx - arrowW / 2) + ' ' + arrowH + ' Z" fill="url(#crH' + type + ')"/>';
    s += '<line x1="' + cx + '" y1="1" x2="' + cx + '" y2="100" stroke="rgba(255,255,255,0.5)" stroke-width="0.7"/></svg>';
    return s;
  }

  var handM = document.createElement('div'); handM.className = 'cr-hand cr-hand-m'; handM.innerHTML = makeHandSVG('minute'); clockEl.appendChild(handM);
  var handH = document.createElement('div'); handH.className = 'cr-hand cr-hand-h'; handH.innerHTML = makeHandSVG('hour'); clockEl.appendChild(handH);
  var dot = document.createElement('div'); dot.className = 'cr-dot'; clockEl.appendChild(dot);

  var glow = document.createElement('div'); glow.className = 'cr-glow'; scene.appendChild(glow);
  var burstEl = document.createElement('div'); burstEl.className = 'cr-burst-el'; overlay.appendChild(burstEl);
  var whiteout = document.createElement('div'); whiteout.className = 'cr-whiteout'; overlay.appendChild(whiteout);
  var wave = document.createElement('div'); wave.className = 'cr-wave'; scene.appendChild(wave);

  document.body.appendChild(overlay);

  /* ═══ PARTICLES ═══ */
  var _spC = ['#ff69b4','#ff1493','#ffb6c1','#fff','#ea80fc'];
  function mkSpark(x, y) {
    var el = document.createElement('div'); el.className = 'cr-spark';
    var c = _spC[~~(Math.random() * _spC.length)], sz = 2 + Math.random() * 4;
    el.style.cssText = 'width:' + sz + 'px;height:' + sz + 'px;background:' + c + ';left:' + x + 'px;top:' + y + 'px;box-shadow:0 0 ' + (sz * 2) + 'px ' + c;
    scene.appendChild(el);
    var vx = (Math.random() - .5) * 120, vy = (Math.random() - .5) * 120 - 35, dur = 300 + Math.random() * 450;
    el.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'translate(' + vx + 'px,' + vy + 'px) scale(0)', opacity: 0 }], { duration: dur, easing: 'ease-out', fill: 'forwards' });
    setTimeout(function () { el.remove(); }, dur + 30);
  }

  var _bC = ['#ff69b4','#ff1493','#f48fb1','#fff','#ea80fc'];
  function mkBurst() {
    var el = document.createElement('div'); el.className = 'cr-spark';
    var c = _bC[~~(Math.random() * _bC.length)], sz = 3 + Math.random() * 5;
    el.style.cssText = 'width:' + sz + 'px;height:' + sz + 'px;background:' + c + ';left:50%;top:50%;box-shadow:0 0 ' + (sz * 3) + 'px ' + c;
    scene.appendChild(el);
    var a = Math.random() * PI2, d = 80 + Math.random() * 280;
    var dx = Math.cos(a) * d, dy = Math.sin(a) * d, dur = 500 + Math.random() * 800;
    el.animate([
      { transform: 'translate(-50%,-50%) scale(0)', opacity: 1 },
      { transform: 'translate(calc(-50% + ' + (dx * .5).toFixed(0) + 'px),calc(-50% + ' + (dy * .5).toFixed(0) + 'px)) scale(1.2)', opacity: 1, offset: .25 },
      { transform: 'translate(calc(-50% + ' + (dx * 1.3).toFixed(0) + 'px),calc(-50% + ' + (dy * 1.3).toFixed(0) + 'px)) scale(0)', opacity: 0 }
    ], { duration: dur, easing: 'ease-out', fill: 'forwards' });
    setTimeout(function () { el.remove(); }, dur + 30);
  }

  var _nC = ['#ff1493','#ff69b4','#ff85c8','#ff3ca0','#ff50b0','#ff90d0','#fff'];
  function mkNeonBurst() {
    var el = document.createElement('div'); el.className = 'cr-spark';
    var c = _nC[~~(Math.random() * _nC.length)];
    var sz = _mob ? (4 + Math.random() * 8) : (5 + Math.random() * 14);
    var glowSz = sz * (_mob ? 3 : 6);
    el.style.cssText = 'width:' + sz + 'px;height:' + sz + 'px;background:' + c + ';left:50%;top:50%;border-radius:50%;box-shadow:0 0 ' + glowSz + 'px ' + c + (_mob ? '' : ',0 0 ' + (glowSz * 2) + 'px rgba(255,20,147,.4)');
    scene.appendChild(el);
    var a = Math.random() * PI2, d = 60 + Math.random() * (_mob ? 250 : 400);
    var dx = Math.cos(a) * d, dy = Math.sin(a) * d;
    var dur = (_mob ? 1200 : 2000) + Math.random() * (_mob ? 1500 : 2500);
    el.animate([
      { transform: 'translate(-50%,-50%) scale(0)', opacity: 1 },
      { transform: 'translate(calc(-50% + ' + (dx * .3).toFixed(0) + 'px),calc(-50% + ' + (dy * .3).toFixed(0) + 'px)) scale(1.2)', opacity: 1, offset: .12 },
      { transform: 'translate(calc(-50% + ' + (dx * .7).toFixed(0) + 'px),calc(-50% + ' + (dy * .7).toFixed(0) + 'px)) scale(.8)', opacity: .6, offset: .4 },
      { transform: 'translate(calc(-50% + ' + (dx * 1.2).toFixed(0) + 'px),calc(-50% + ' + (dy * 1.2).toFixed(0) + 'px)) scale(.2)', opacity: 0 }
    ], { duration: dur, easing: 'ease-out', fill: 'forwards' });
    setTimeout(function () { el.remove(); }, dur + 50);
  }

  /* ═══ RESET ═══ */
  function reset() {
    heartWrap.className = 'cr-heart'; heartWrap.style.cssText = ''; heartWrap.style.display = '';
    var hsvg = heartWrap.querySelector('svg'); if (hsvg) hsvg.style.filter = '';
    clockEl.className = 'cr-clock'; clockEl.style.cssText = ''; clockEl.style.filter = ''; clockEl.style.display = '';
    clockEl.querySelectorAll('.cr-num').forEach(function (e) { e.classList.remove('show'); });
    handM.className = 'cr-hand cr-hand-m'; handM.style.transform = '';
    handH.className = 'cr-hand cr-hand-h'; handH.style.transform = '';
    var handMSvg = handM.querySelector('svg'); var handHSvg = handH.querySelector('svg');
    if (handMSvg) handMSvg.style.filter = ''; if (handHSvg) handHSvg.style.filter = '';
    dot.className = 'cr-dot';
    glow.style.opacity = '0'; glow.style.transform = '';
    burstEl.style.opacity = '0';
    whiteout.style.opacity = '0'; whiteout.style.transition = '';
    wave.style.cssText = 'position:absolute;left:50%;top:50%;width:0;height:0;border:2.5px solid rgba(255,105,180,.6);border-radius:50%;transform:translate(-50%,-50%);opacity:0;z-index:8;pointer-events:none';
    scene.querySelectorAll('.cr-spark').forEach(function (e) { e.remove(); });
  }

  /* ═══ TIMERS ═══ */
  var _tm = [], _anim = null, _run = false;
  function L(f, ms) { var id = setTimeout(f, ms); _tm.push(id); }
  function clr() { _tm.forEach(clearTimeout); _tm = []; if (_anim) { cancelAnimationFrame(_anim); _anim = null; } }

  /* ═══ MAIN ═══ */
  window.showClockReveal = function (done) {
    if (_run) return;
    _run = true; reset();
    overlay.classList.add('active');
    overlay.style.opacity = '0';
    overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'forwards' });

    L(function () { heartWrap.classList.add('show'); L(function () { heartWrap.classList.add('pulse'); }, 900); }, 200);
    L(function () {
      clockEl.classList.add('show');
      clockEl.querySelectorAll('.cr-num').forEach(function (el, i) { L(function () { el.classList.add('show'); }, i * 55); });
    }, 1200);
    L(function () { handM.classList.add('show'); handH.classList.add('show'); dot.classList.add('show'); spin(done); }, 2400);
  };

  /* ═══ SPIN ═══ */
  function spin(done) {
    var t0 = null, angle = 0, prev = 0, sTimer = 0;
    var dur = 4800, maxSpd = 12000;
    var scR = scene.getBoundingClientRect();
    var hsvg = heartWrap.querySelector('svg');
    var handMSvg = _mob ? null : handM.querySelector('svg'); /* skip SVG filter on mobile */
    var handHSvg = _mob ? null : handH.querySelector('svg');

    function tick(ts) {
      if (!t0) { t0 = ts; prev = ts; }
      var el = ts - t0, dt = Math.min((ts - prev) / 1000, .08);
      prev = ts;
      var p = Math.min(el / dur, 1);
      var spd = maxSpd * p * p * p;
      angle += spd * dt;

      handM.style.transform = 'rotate(' + angle + 'deg)';
      handH.style.transform = 'rotate(' + (angle / 12) + 'deg)';

      var g = Math.min(p * 1.2, 1);
      glow.style.opacity = (g * .9).toFixed(2);
      glow.style.transform = 'scale(' + (1 + g * .5).toFixed(2) + ')';

      /* Hand glow — desktop only (expensive drop-shadow) */
      if (!_mob) {
        var bl = 8 + g * 40;
        var hf = 'drop-shadow(0 0 ' + bl.toFixed(0) + 'px rgba(255,105,180,' + (.5 + g * .5).toFixed(2) + '))';
        if (g > .3) hf += ' drop-shadow(0 0 ' + (bl * 2).toFixed(0) + 'px rgba(255,20,147,' + (g * .35).toFixed(2) + '))';
        if (handMSvg) handMSvg.style.filter = hf;
        if (handHSvg) handHSvg.style.filter = hf;
      }

      /* Sparks — fewer on mobile */
      if (p > .25) {
        sTimer += dt;
        var si = _mob ? Math.max(.04, .15 - p * .11) : Math.max(.008, .1 - p * .092);
        if (sTimer > si) {
          sTimer = 0;
          var hL = handM.offsetHeight || 140, ar = angle * DEG;
          mkSpark(scR.width / 2 + Math.sin(ar) * hL * .85, scR.height / 2 - Math.cos(ar) * hL * .85);
        }
      }

      /* Heart glow — simplified on mobile */
      if (p > .2 && hsvg) {
        if (_mob) {
          hsvg.style.filter = 'drop-shadow(0 0 ' + (10 + (p - .2) / .8 * 40).toFixed(0) + 'px rgba(255,20,147,.7))';
        } else {
          var hi = (p - .2) / .8;
          hsvg.style.filter = 'drop-shadow(0 0 ' + (12 + hi * 60).toFixed(0) + 'px rgba(255,20,147,' + (.5 + hi * .5).toFixed(2) + ')) drop-shadow(0 0 ' + (30 + hi * 100).toFixed(0) + 'px rgba(255,105,180,' + (.2 + hi * .8).toFixed(2) + '))';
        }
      }

      /* Dissolve in final 40% */
      if (p > .6) {
        var wp = (p - .6) / .4;
        whiteout.style.opacity = Math.min(wp * wp * .9, .85).toFixed(3);
        if (_mob) {
          /* Mobile: just opacity fade, no blur (expensive) */
          var op = Math.max(1 - wp * 1.4, 0).toFixed(2);
          clockEl.style.opacity = op;
          heartWrap.style.opacity = op;
        } else {
          var blurAmt = (wp * 20).toFixed(1);
          var brightAmt = (1 + wp * 5).toFixed(1);
          var opAmt = Math.max(1 - wp * 1.3, 0).toFixed(2);
          clockEl.style.filter = 'blur(' + blurAmt + 'px) brightness(' + brightAmt + ')';
          clockEl.style.opacity = opAmt;
          heartWrap.style.filter = 'blur(' + blurAmt + 'px) brightness(' + brightAmt + ')';
          heartWrap.style.opacity = opAmt;
        }
      }

      if (p < 1) _anim = requestAnimationFrame(tick);
      else doBurst(done);
    }
    _anim = requestAnimationFrame(tick);
  }

  /* ═══ BURST ═══ */
  function doBurst(done) {
    heartWrap.style.display = 'none';
    clockEl.style.display = 'none';
    glow.style.opacity = '0';

    whiteout.style.opacity = '.85';
    burstEl.animate([{ opacity: 0 }, { opacity: .9, offset: .06 }, { opacity: .7, offset: .3 }, { opacity: 0 }], { duration: 2000, easing: 'ease-out', fill: 'forwards' });

    var mx = Math.max(window.innerWidth, window.innerHeight) * 1.6;
    wave.animate([
      { width: '0px', height: '0px', opacity: .8 },
      { width: mx + 'px', height: mx + 'px', opacity: 0 }
    ], { duration: 1000, easing: 'ease-out', fill: 'forwards' });

    /* Particle counts: mobile 45+15, desktop 120+40 */
    var neonCount = _mob ? 45 : 120, burstCount = _mob ? 15 : 40;
    for (var i = 0; i < neonCount; i++) L(mkNeonBurst, i * (_mob ? 12 : 8));
    for (var i = 0; i < burstCount; i++) L(mkBurst, 150 + i * 18);

    window.__giftBoxReveal = true;

    L(function () {
      whiteout.style.transition = 'opacity 2.5s ease-out';
      whiteout.style.opacity = '0';
      overlay.style.transition = 'opacity 3s ease-out';
      overlay.style.opacity = '0';
    }, 600);

    L(function () {
      overlay.classList.remove('active');
      overlay.style.opacity = ''; overlay.style.transition = '';
      reset(); _run = false;
      if (typeof done === 'function') done();
    }, 4000);
  }

  /* ═══ HIDE ═══ */
  window.hideClockReveal = function () {
    clr(); overlay.classList.remove('active');
    overlay.style.opacity = ''; overlay.style.transition = '';
    reset(); _run = false;
  };
})();
