/* Game view: map with route overlay, lantern, gate scene, question panel, effects.
 * Reads GameEngine state, sends actions back; all game rules live in game-engine.js.
 * Depends on GameEngine, QUESTION_BANK, MAP_DATA, Sfx, Presentation. Exposes window.GameView. */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var STORE = 'nguuan-game';
  var BANK = window.QUESTION_BANK, M = window.MAP_DATA, G = window.GameEngine;
  var W = M.viewBox[0], H = M.viewBox[1];
  var LETTERS = ['A', 'B', 'C', 'D'];
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var phaseAt = 0, restartArmedAt = 0, repeating = false, root, el = {}, state, token = 0, timer = { id: null, left: 0, total: 0, on: true }, active = false, lantern = [1000, 943];

  /* ---------- helpers ---------- */
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function s(tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function wait(ms, fn) { var t = token; setTimeout(function () { if (t === token) fn(); }, ms); }

  function save() { try { sessionStorage.setItem(STORE, G.serialize(state)); } catch (e) { /* storage unavailable */ } }
  function load() { try { return G.resume(sessionStorage.getItem(STORE)); } catch (e) { return G.create(); } }

  function dispatch(action) {
    if (!G.acceptInput(action.type, Date.now() - phaseAt, repeating)) return;
    var next = G.dispatch(state, action, BANK);
    if (next === state) return;
    var prev = state;
    state = next;
    if (prev.phase !== next.phase) phaseAt = Date.now();
    save();
    render(prev);
  }

  /* ---------- lantern movement along SVG paths ---------- */
  function nearestLength(path, pt) {
    var L = path.getTotalLength(), best = 0, bd = Infinity;
    for (var i = 0; i <= 120; i++) {
      var p = path.getPointAtLength(L * i / 120), d = (p.x - pt[0]) * (p.x - pt[0]) + (p.y - pt[1]) * (p.y - pt[1]);
      if (d < bd) { bd = d; best = L * i / 120; }
    }
    return best;
  }
  function placeLantern(x, y) {
    lantern = [x, y];
    el.lantern.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
  }
  function walk(path, from, to, ms, done) {
    var t = token, start = null, dur = reduced ? 0 : ms;
    function step(ts) {
      if (t !== token) return;
      if (start === null) start = ts;
      var k = dur ? Math.min(1, (ts - start) / dur) : 1, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      var p = path.getPointAtLength(from + (to - from) * e);
      placeLantern(p.x, p.y);
      if (k < 1) requestAnimationFrame(step); else if (done) done();
    }
    requestAnimationFrame(step);
  }

  /* ---------- camera: zoom so a point sits in the free left part of the screen ---------- */
  function camera(pt, scale) {
    if (!pt) { el.cam.style.transform = 'none'; return; }
    var k = scale || 1.25, tx = 0.3 * W - k * pt[0], ty = 0.52 * H - k * pt[1];
    tx = Math.min(0, Math.max(W - k * W, tx)); ty = Math.min(0, Math.max(H - k * H, ty));
    el.cam.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + k + ')';
  }

  /* ---------- build DOM ---------- */
  function buildMap() {
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'xMidYMid slice', 'class': 'g-svg' });
    svg.innerHTML =
      '<defs><radialGradient id="g-lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF7D1"/>' +
      '<stop offset=".35" stop-color="#FFE07A" stop-opacity=".85"/><stop offset="1" stop-color="#FFE07A" stop-opacity="0"/></radialGradient>' +
      '<filter id="g-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>' +
      '<filter id="g-shadow"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#0b2a22" flood-opacity=".5"/></filter></defs>';
    var cam = s('g', { 'class': 'g-cam' });
    var img = s('image', { href: 'assets/images/map.webp', x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'xMidYMid slice' });
    cam.appendChild(img);
    el.detours = []; el.routes = []; el.mists = []; el.gates = []; el.stations = [];
    M.detours.forEach(function (pts) {
      var p = s('path', { d: M.smooth(pts), 'class': 'g-detour' });
      cam.appendChild(p); el.detours.push(p);
    });
    M.route.forEach(function (pts) {
      var p = s('path', { d: M.smooth(pts), 'class': 'g-route' });
      cam.appendChild(p); el.routes.push(p);
    });
    el.final = s('path', { d: M.smooth(M.final), 'class': 'g-route' });
    cam.appendChild(el.final);
    M.gates.forEach(function (g, i) {
      var mist = s('ellipse', { cx: g.x, cy: g.y, rx: 120, ry: 70, 'class': 'g-mist', filter: 'url(#g-blur)' });
      cam.appendChild(mist); el.mists.push(mist);
    });
    M.gates.forEach(function (g, i) {
      var grp = s('g', { 'class': 'g-gate', transform: 'translate(' + g.x + ' ' + g.y + ')', filter: 'url(#g-shadow)' });
      var name = (i + 1) + ' · ' + BANK.gates[i].name;
      var w = 30 + name.length * 9.5, x = g.side === 'left' ? -w - 34 : 34;
      grp.innerHTML = '<circle r="24" class="g-dot"/><text class="g-num" y="7">' + (i + 1) + '</text>' +
        '<path class="g-ok" d="M-9 0 L-2 7 L10 -7"/><path class="g-x" d="M-7 -7 L7 7 M7 -7 L-7 7"/>' +
        '<g class="g-tag"><rect x="' + x + '" y="-17" width="' + w + '" height="34" rx="17"/>' +
        '<text x="' + (x + w / 2) + '" y="6">' + esc(name) + '</text></g>';
      cam.appendChild(grp); el.gates.push(grp);
    });
    el.detours.forEach(function (p, i) {
      var c = s('circle', { r: 9, 'class': 'g-station' });
      cam.appendChild(c); el.stations.push(c);
    });
    var goal = s('g', { 'class': 'g-goal', transform: 'translate(' + (M.goal[0] + 250) + ' ' + (M.goal[1] - 30) + ')', filter: 'url(#g-shadow)' });
    goal.innerHTML = '<rect x="-90" y="-18" width="180" height="36" rx="18"/><text y="7">Đỉnh Pháp Bảo</text>';
    cam.appendChild(goal);
    var start = s('g', { 'class': 'g-goal', transform: 'translate(' + M.start[0] + ' ' + (M.start[1] - 34) + ')', filter: 'url(#g-shadow)' });
    start.innerHTML = '<rect x="-66" y="-17" width="132" height="34" rx="17"/><text y="6">Chân núi</text>';
    cam.appendChild(start);
    el.lantern = s('g', { 'class': 'g-lantern' });
    el.lantern.innerHTML = '<circle r="46" fill="url(#g-lamp)"/><circle r="8" class="g-lamp-core"/>';
    cam.appendChild(el.lantern);
    svg.appendChild(cam);
    el.cam = cam;
    return svg;
  }

  function build(section) {
    root = section;
    root.innerHTML = '';
    var map = h('div', 'g-map'); map.appendChild(buildMap()); root.appendChild(map);

    el.scene = h('div', 'g-scene',
      '<img src="assets/images/gate.webp" alt="Tam quan chùa cổ giữa cây xanh">' +
      '<div class="g-light"></div><div class="g-fog"></div><div class="g-closed">Lối chính đã khép lại</div><div class="g-veil"></div>');
    root.appendChild(el.scene);

    el.hud = h('div', 'g-hud',
      '<div class="g-pill"><div class="g-lotus">' + '<i></i><i></i><i></i><i></i><i></i>' + '</div><b class="g-count">0 / 5</b></div>' +
      '<div class="g-sp"></div><button class="g-btn" data-act="restart">⟲ Chơi lại</button>');
    root.appendChild(el.hud);

    el.panel = h('div', 'g-panel');
    el.panel.innerHTML =
      '<div class="g-ph"><div class="g-where"></div><div class="g-timer"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" class="g-tr"/>' +
      '<circle cx="20" cy="20" r="17" class="g-tf"/></svg><span></span></div></div>' +
      '<div class="g-result"></div><div class="g-q"></div><div class="g-opts"></div><div class="g-explain"></div>' +
      '<div class="g-actions">' +
      '<button class="g-primary" data-act="confirm">Xác nhận →</button><button class="g-primary" data-act="continue">Tiếp tục →</button></div>';
    root.appendChild(el.panel);
    el.opts = el.panel.querySelector('.g-opts');
    for (var i = 0; i < 4; i++) {
      var b = h('button', 'g-opt', '<i>' + LETTERS[i] + '</i><span></span>');
      b.setAttribute('data-index', i);
      el.opts.appendChild(b);
    }

    el.start = h('div', 'g-start',
      '<div class="g-start-card"><div class="kicker">Mini game · 5 cổng Ngũ Uẩn</div><div class="g-start-title">Chinh Phục Núi Pháp Bảo</div>' +
      '<p>Cả lớp Định chúng ta là một đội · 5 cổng · trả lời sai sẽ phải đi đường vòng</p>' +
      '<button class="g-primary" data-act="start">Bắt đầu hành trình →</button></div>');
    root.appendChild(el.start);

    el.victory = h('div', 'g-victory',
      '<div class="g-v-card"><div class="g-v1">Chúc mừng! Chúng ta đã cùng nhau chinh phục Núi&nbsp;Pháp&nbsp;Bảo.</div>' +
      '<div class="g-v2">Hiểu Ngũ Uẩn để thấy rõ thân tâm đang vận hành, nhận diện sự sinh diệt và học cách buông bỏ chấp thủ.</div></div>');
    root.appendChild(el.victory);

    el.drawer = h('div', 'g-drawer',
      '<b>Người dẫn</b><button data-act="start">Bắt đầu</button><button data-act="skip">Bỏ câu khởi động (S)</button>' +
      '<button data-act="continue">Tiếp tục (N)</button><button data-act="timer">Bật/tắt đồng hồ (T)</button>' +
      '<button data-act="restart">Chơi lại (R)</button><small>Giữ H để xem đáp án · 1–4 / A–D chọn · Enter xác nhận</small>');
    root.appendChild(el.drawer);

    root.addEventListener('click', onClick);
  }

  /* ---------- rendering ---------- */
  function where() {
    switch (state.phase) {
      case 'WARMUP_Q': case 'WARMUP_EXPLAIN': return 'Khởi hành · Chân núi · Câu khởi động';
      case 'SIDE_Q': case 'SIDE_EXPLAIN': case 'SIDE_REVEAL': return 'Đường vòng · Trạm dừng chân · Cổng ' + (state.gate + 1);
      default: return 'Cổng ' + (state.gate + 1) + ' · ' + BANK.gates[Math.min(state.gate, 4)].name;
    }
  }

  function renderPanel() {
    var ph = state.phase, q = G.question(state, BANK);
    var asking = /_Q$/.test(ph), explaining = /EXPLAIN|REVEAL/.test(ph);
    if (!q || !(asking || explaining)) return;
    el.panel.querySelector('.g-where').textContent = where();
    el.panel.querySelector('.g-q').textContent = q.text;
    var btns = el.opts.children;
    for (var i = 0; i < 4; i++) {
      var b = btns[i];
      b.querySelector('span').textContent = q.options[i];
      b.className = 'g-opt' +
        (state.selected === i ? ' sel' : '') +
        (i === q.answer ? ' is-answer' : '') +
        (explaining && i === q.answer ? ' right' : '') +
        (explaining && state.selected === i && i !== q.answer ? ' wrong' : '');
      b.disabled = !asking;
    }
    var res = el.panel.querySelector('.g-result');
    res.className = 'g-result' + (explaining ? ' show ' + (state.result === 'correct' ? 'ok' : 'no') : '');
    res.textContent = !explaining ? '' :
      state.result === 'correct' ? 'Chính xác!' :
      ph === 'SIDE_REVEAL' ? 'Chặng này mình học thêm một điều' :
      ph === 'WARMUP_EXPLAIN' ? 'Chưa đúng — không sao, câu khởi động không tính' : 'Chưa chính xác';
    var ex = el.panel.querySelector('.g-explain');
    ex.textContent = explaining ? q.explain : '';
    ex.classList.toggle('show', explaining);
    var conf = el.panel.querySelector('[data-act="confirm"]');
    conf.style.display = asking ? '' : 'none';
    conf.disabled = state.selected === null;
    var cont = el.panel.querySelector('[data-act="continue"]');
    cont.style.display = explaining ? '' : 'none';
    cont.textContent = ph === 'WARMUP_EXPLAIN' ? 'Xuất phát →' : 'Tiếp tục →';
  }

  function renderMap() {
    var gate = state.gate, done = state.phase === 'VICTORY';
    el.routes.forEach(function (p, i) {
      p.setAttribute('class', 'g-route' + (i < gate || (i === gate && /MAIN_EXPLAIN/.test(state.phase)) || done ? ' done' : ''));
    });
    el.final.setAttribute('class', 'g-route' + (done ? ' done' : ''));
    el.detours.forEach(function (p, i) {
      var taken = state.detoured.indexOf(i) >= 0;
      p.setAttribute('class', 'g-detour' + (taken ? ' lit' : ''));
      el.mists[i].setAttribute('class', 'g-mist' + (taken ? ' on' : ''));
      var L = p.getTotalLength(), mid = p.getPointAtLength(L / 2);
      el.stations[i].setAttribute('cx', mid.x); el.stations[i].setAttribute('cy', mid.y);
      el.stations[i].setAttribute('class', 'g-station' + (taken ? ' on' : ''));
    });
    el.gates.forEach(function (g, i) {
      var passed = i < gate || done, blocked = state.detoured.indexOf(i) >= 0;
      g.setAttribute('class', 'g-gate' + (passed && !blocked ? ' passed' : '') + (blocked ? ' blocked' : '') + (i === gate && !done ? ' current' : ''));
    });
    var lot = el.hud.querySelectorAll('.g-lotus i');
    for (var k = 0; k < 5; k++) lot[k].classList.toggle('on', k < state.passed);
    el.hud.querySelector('.g-count').textContent = state.passed + ' / 5';
  }

  function stopTimer() { clearInterval(timer.id); timer.id = null; }
  function drawTimer() {
    var t = el.panel.querySelector('.g-timer');
    t.style.visibility = timer.on ? '' : 'hidden';
    t.querySelector('span').textContent = timer.left + 's';
    t.querySelector('.g-tf').style.strokeDashoffset = (106.8 * (1 - timer.left / (timer.total || 1))).toFixed(1);
    t.classList.toggle('up', timer.left <= 0);
  }
  function startTimer(sec) {
    stopTimer(); timer.left = sec; timer.total = sec; drawTimer();
    if (timer.on) Sfx.play('countdown');   // same length as the timer
    timer.id = setInterval(function () { if (timer.left > 0) { timer.left--; drawTimer(); } }, 1000);
  }

  /* confetti bursting from the correct option */
  function cheer(count) {
    var q = G.question(state, BANK);
    if (q) Fx.fromEl(el.opts.children[q.answer], { count: count, spread: 110, speed: 1000 });
  }

  /* Visual layer for the current phase; effects run when the phase changes. */
  function render(prev) {
    var ph = state.phase, prevPh = prev ? prev.phase : null, changed = !prev || prevPh !== ph || prev.gate !== state.gate;
    root.setAttribute('data-phase', ph);
    root.classList.toggle('g-started', ph !== 'IDLE');
    renderMap();
    renderPanel();
    if (active) Sfx.apply(Sfx.cue(prev, state));
    if (!changed || !active) { if (!active) stopTimer(); return; }

    token++;
    stopTimer();
    if (/_Q$/.test(ph)) startTimer(Sfx.QUESTION_SECONDS);

    var sceneOn = /^MAIN_|^BLOCKED$/.test(ph);
    el.scene.classList.toggle('on', sceneOn);
    el.scene.classList.remove('lit', 'closed');
    root.classList.toggle('g-panel-on', /_Q$|EXPLAIN|REVEAL/.test(ph));

    switch (ph) {
      case 'IDLE':
        camera(null); placeLantern(M.start[0], M.start[1] - 10); break;
      case 'WARMUP_Q': case 'WARMUP_EXPLAIN':
        placeLantern(M.start[0], M.start[1] - 10); camera([M.start[0], M.start[1] - 120], 1.25);
        if (prev && ph === 'WARMUP_EXPLAIN' && state.result === 'correct') cheer(60);
        break;
      case 'WALKING': {
        camera(null);
        var seg = el.routes[state.gate];
        var fromPt = (prevPh === 'MERGE' || prevPh === 'MAIN_EXPLAIN' || prevPh === 'WARMUP_EXPLAIN' || prevPh === 'WARMUP_Q') ? lantern : M.route[state.gate][0];
        if (!prev) fromPt = M.route[state.gate][0];
        wait(prevPh === 'MAIN_EXPLAIN' ? 700 : 300, function () {
          walk(seg, nearestLength(seg, fromPt), seg.getTotalLength(), 1600, function () { wait(250, function () { dispatch({ type: 'ANIM_DONE' }); }); });
        });
        break;
      }
      case 'MAIN_Q':
        placeLantern(M.gates[state.gate].x, M.gates[state.gate].y); break;
      case 'MAIN_EXPLAIN':
        if (state.result === 'correct') { el.scene.classList.add('lit'); if (prev) cheer(110); }
        break;
      case 'BLOCKED':
        el.scene.classList.add('closed');
        wait(2600, function () { dispatch({ type: 'ANIM_DONE' }); });
        break;
      case 'DETOUR_WALK': {
        camera(null);
        var i = state.gate, path = el.detours[i], segB = el.routes[i];
        var g = M.gates[i];
        placeLantern(g.x, g.y);
        wait(1300, function () {
          walk(segB, segB.getTotalLength(), nearestLength(segB, M.detours[i][0]), 700, function () {
            walk(path, 0, path.getTotalLength() / 2, 1800, function () { wait(200, function () { dispatch({ type: 'ANIM_DONE' }); }); });
          });
        });
        break;
      }
      case 'SIDE_Q': case 'SIDE_EXPLAIN': case 'SIDE_REVEAL': {
        var p = el.detours[state.gate], mid = p.getPointAtLength(p.getTotalLength() / 2);
        placeLantern(mid.x, mid.y); camera([mid.x, mid.y], 1.3);
        if (prev && ph === 'SIDE_EXPLAIN') cheer(90);
        break;
      }
      case 'MERGE': {
        camera(null);
        var d = el.detours[state.gate];
        walk(d, d.getTotalLength() / 2, d.getTotalLength(), 1600, function () { wait(200, function () { dispatch({ type: 'ANIM_DONE' }); }); });
        break;
      }
      case 'VICTORY': {
        if (!prev) {   // re-entering a finished game: show the end state directly
          placeLantern(M.goal[0], M.goal[1]); camera([M.statue[0], M.statue[1] + 120], 1.12); root.classList.add('g-won'); break;
        }
        camera(null);
        var startPt = lantern;
        wait(400, function () {
          walk(el.final, nearestLength(el.final, startPt), el.final.getTotalLength(), 2600, function () {
            Sfx.play('victory', function () { if (active) Sfx.music('award'); });
            Fx.cannons(); Fx.rain(4); Fx.petals(true);
            camera([M.statue[0], M.statue[1] + 120], 1.12);
            root.classList.add('g-won');
          });
        });
        break;
      }
    }
    if (ph !== 'VICTORY') root.classList.remove('g-won');
  }

  /* ---------- input ---------- */
  function act(name) {
    switch (name) {
      case 'start': dispatch({ type: 'START' }); break;
      case 'skip': dispatch({ type: 'SKIP_WARMUP' }); break;
      case 'confirm': dispatch({ type: 'CONFIRM' }); break;
      case 'continue': dispatch({ type: 'CONTINUE' }); break;
      case 'timer': timer.on = !timer.on; drawTimer(); if (!timer.on) Sfx.stop('countdown'); Presentation.toast(timer.on ? 'Đã bật đồng hồ' : 'Đã tắt đồng hồ'); break;
      case 'restart':
        // no native confirm(): a browser dialog would drop fullscreen on the projector
        if (G.needsRestartConfirm(state.phase) && Date.now() - restartArmedAt > 2500) {
          restartArmedAt = Date.now(); Presentation.toast('Bấm R (hoặc Chơi lại) lần nữa để chơi lại từ đầu');
        } else {
          restartArmedAt = 0;
          token++; stopTimer(); Sfx.stopEffects(); Fx.clear(); state = G.dispatch(state, { type: 'RESTART' }, BANK); save(); root.classList.remove('g-won'); render(null);
        }
        break;
    }
  }

  function onClick(e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-index')) dispatch({ type: 'SELECT', index: +b.getAttribute('data-index') });
    else act(b.getAttribute('data-act'));
    b.blur();
  }

  function onKey(e) {
    if (!active || e.ctrlKey || e.altKey || e.metaKey) return;
    repeating = e.repeat;
    try { handleKey(e); } finally { repeating = false; }
  }
  function handleKey(e) {
    var k = e.key.toLowerCase();
    if (k === 'h') { root.classList.add('g-reveal'); return; }
    var idx = '1234'.indexOf(k) >= 0 ? +k - 1 : 'abcd'.indexOf(k);
    if (idx >= 0 && k.length === 1) { dispatch({ type: 'SELECT', index: idx }); return; }
    switch (k) {
      case 'enter':
        e.preventDefault();
        if (state.phase === 'IDLE') act('start');
        else if (/_Q$/.test(state.phase)) act('confirm');
        else act('continue');
        break;
      case 'n': act('continue'); break;
      case 's': act('skip'); break;
      case 't': act('timer'); break;
      case 'r': if (!e.repeat) act('restart'); break;
      case 'p': root.classList.toggle('g-drawer-on'); break;
    }
  }
  function onKeyUp(e) { if (e.key.toLowerCase() === 'h') root.classList.remove('g-reveal'); }

  window.GameView = {
    mount: function (section) {
      build(section);
      state = load();
      document.addEventListener('keydown', onKey);
      document.addEventListener('keyup', onKeyUp);
      window.addEventListener('blur', function () { root.classList.remove('g-reveal'); });
      renderMap(); renderPanel();
      root.setAttribute('data-phase', state.phase);
      root.classList.toggle('g-started', state.phase !== 'IDLE');
    },
    enter: function () { active = true; render(null); },
    leave: function () { active = false; token++; stopTimer(); Sfx.stopEffects(); Fx.petals(false); root.classList.remove('g-reveal'); },
    phase: function () { return state.phase; }
  };
})();
