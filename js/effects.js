/* Confetti and falling lotus petals on a full-window canvas (no library, works offline).
 * Browser: window.Fx = { burst, fromEl, cannons, rain, petals, clear }.
 * Node: exports the pure particle maths { makeParticle, step, COLORS, MAX_PARTICLES } for tests. */
(function (root) {
  'use strict';

  var COLORS = ['#F6C445', '#FFE07A', '#3FA45B', '#BFE3B4', '#4BA9DC', '#DCEFF8', '#E9799B', '#FFFFFF'];
  var PETALS = ['#F7B6C8', '#F3A0B8', '#FBD8E3', '#FFE3EC'];
  var MAX_PARTICLES = 420;
  var GRAVITY = 1500;          // px/s² at 1080p
  var DRAG = 1.6;              // per second (confetti)

  /* opts: x, y, angle (deg, -90 = up), spread (deg), speed (px/s at 1080p), scale, size (×), kind, rand */
  function makeParticle(o) {
    var r = o.rand || Math.random, kind = o.kind || (r() < 0.5 ? 'rect' : r() < 0.6 ? 'circle' : 'strip');
    var a = (o.angle + (r() - 0.5) * (o.spread || 0)) * Math.PI / 180;
    var sp = o.speed * (0.6 + r() * 0.8) * o.scale;
    var petal = kind === 'petal';
    return {
      kind: kind, x: o.x, y: o.y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      size: (petal ? 16 + r() * 10 : 9 + r() * 9) * o.scale * (o.size || 1),
      color: petal ? PETALS[Math.floor(r() * PETALS.length)] : COLORS[Math.floor(r() * COLORS.length)],
      rot: r() * Math.PI * 2, vr: (r() - 0.5) * (petal ? 3 : 12),
      tilt: r() * Math.PI * 2, vt: 4 + r() * 6,
      wobble: r() * Math.PI * 2, age: 0,
      life: petal ? 9 + r() * 4 : 2.6 + r() * 1.6
    };
  }

  /* advance one particle by dt seconds; returns false when it should be removed */
  function step(p, dt, height) {
    var petal = p.kind === 'petal', k = height / 1080;
    p.age += dt;
    if (petal) {   // drift down gently, swaying
      p.vy += (60 * k - p.vy) * Math.min(1, dt * 1.5);
      p.wobble += dt * 1.6;
      p.x += (p.vx + Math.sin(p.wobble) * 40 * k) * dt;
    } else {
      p.vy += GRAVITY * k * dt;
      var d = Math.exp(-DRAG * dt);
      p.vx *= d; p.vy *= d;
      p.x += p.vx * dt;
    }
    p.y += p.vy * dt;
    p.rot += p.vr * dt; p.tilt += p.vt * dt;
    return p.age < p.life && p.y < height + 60;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { makeParticle: makeParticle, step: step, COLORS: COLORS, MAX_PARTICLES: MAX_PARTICLES };
    return;
  }

  /* ---------- browser renderer ---------- */
  var canvas, ctx, parts = [], raf = null, last = 0, petalTimer = null, dpr = 1;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function off() { return document.documentElement.classList.contains('no-anim'); }   // screenshot mode

  function ensure() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.className = 'fx-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  }
  // same factor the slides are scaled by, so confetti looks alike on any screen
  function scale() { return Math.min(window.innerWidth / 1920, window.innerHeight / 1080); }

  function add(opts, n) {
    if (off()) return;
    ensure();
    if (reduced) n = Math.ceil(n / 4);
    n = Math.min(n, MAX_PARTICLES - parts.length);
    var s = scale();
    for (var i = 0; i < n; i++) parts.push(makeParticle(Object.assign({ scale: s }, opts)));
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function draw(p) {
    var fade = Math.min(1, (p.life - p.age) / 0.6);
    ctx.globalAlpha = Math.max(0, fade) * (p.kind === 'petal' ? 0.9 : 1);
    ctx.fillStyle = p.color;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    if (p.kind === 'circle') {
      ctx.beginPath(); ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'petal') {
      ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(p.tilt * 0.3)));
      ctx.beginPath();
      ctx.moveTo(0, -p.size / 2);
      ctx.quadraticCurveTo(p.size * 0.42, 0, 0, p.size / 2);
      ctx.quadraticCurveTo(-p.size * 0.42, 0, 0, -p.size / 2);
      ctx.fill();
    } else {   // rect / strip flip as they tumble
      var w = p.kind === 'strip' ? p.size * 0.35 : p.size * 0.7, h = p.kind === 'strip' ? p.size * 1.3 : p.size * 0.5;
      ctx.scale(1, Math.cos(p.tilt));
      ctx.fillRect(-w / 2, -h / 2, w, h);
    }
    ctx.restore();
  }

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var H = window.innerHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, window.innerWidth, H);
    parts = parts.filter(function (p) { return step(p, dt, H); });
    parts.forEach(draw);
    ctx.globalAlpha = 1;
    raf = parts.length || petalTimer ? requestAnimationFrame(frame) : null;
  }

  var Fx = {
    /* burst of confetti from a point in window pixels */
    burst: function (x, y, opts) {
      opts = opts || {};
      add({ x: x, y: y, angle: opts.angle == null ? -90 : opts.angle, spread: opts.spread || 80, speed: opts.speed || 950,
        size: opts.size || 1 }, opts.count || 90);
    },
    /* burst from the centre (or top edge) of an element */
    fromEl: function (el, opts) {
      if (!el) return;
      var r = el.getBoundingClientRect();
      Fx.burst(r.left + r.width / 2, r.top + r.height * 0.35, opts);
    },
    /* two cannons from the bottom corners; opts: count (each), size (×), speed */
    cannons: function (count, opts) {
      opts = opts || {};
      var W = window.innerWidth, H = window.innerHeight, sp = opts.speed || 1500, sz = opts.size || 1;
      Fx.burst(0, H, { angle: -62, spread: 34, speed: sp, size: sz, count: count || 110 });
      Fx.burst(W, H, { angle: -118, spread: 34, speed: sp, size: sz, count: count || 110 });
    },
    /* confetti raining from the top for a while */
    rain: function (seconds) {
      var end = performance.now() + (seconds || 3) * 1000;
      (function drop() {
        if (performance.now() > end) return;
        for (var i = 0; i < 6; i++) add({ x: Math.random() * window.innerWidth, y: -20, angle: 90, spread: 30, speed: 220 }, 1);
        setTimeout(drop, 90);
      })();
    },
    /* gentle lotus petals falling while on = true */
    petals: function (on) {
      clearInterval(petalTimer); petalTimer = null;
      if (!on || off() || reduced) return;
      var drop = function () {
        add({ x: Math.random() * window.innerWidth, y: -30, angle: 90, spread: 50, speed: 50, kind: 'petal' }, 1);
      };
      for (var i = 0; i < 6; i++) setTimeout(drop, i * 180);
      petalTimer = setInterval(drop, 420);
    },
    clear: function () { parts = []; Fx.petals(false); },
    count: function () { return parts.length; }
  };
  root.Fx = Fx;
})(this);
