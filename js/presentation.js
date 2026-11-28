/* Presentation shell: stage scaling, slide/fragment navigation, keys, progress.
 * Depends on window.Nav. Exposes window.Presentation. */
(function () {
  'use strict';

  var stage, slides = [], counts = [], state = { slide: 0, frag: 0 };
  var enterHooks = {}, leaveHooks = {}, guard = null, toastTimer = null;

  /* Scale the 1920×1080 design to fit, then let the stage grow (up to 12%) to the window's own
   * shape so a browser window or a 16:10 screen has no empty bands above/below or at the sides. */
  var STRETCH = 1.12;
  function fit() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var k = Math.min(vw / 1920, vh / 1080);
    stage.style.setProperty('--k', k);
    stage.style.width = Math.min(vw / k, 1920 * STRETCH) + 'px';
    stage.style.height = Math.min(vh / k, 1080 * STRETCH) + 'px';
  }

  function render(prevSlide) {
    slides.forEach(function (el, i) {
      var active = i === state.slide;
      el.classList.toggle('active', active);
      el.setAttribute('aria-hidden', active ? 'false' : 'true');
      if (active) {
        el.setAttribute('data-frag', state.frag);
        var frags = el.querySelectorAll('.frag');
        for (var f = 0; f < frags.length; f++) frags[f].classList.toggle('on', f < state.frag);
      }
    });
    var p = stage.querySelector('.progress');
    if (p) p.style.width = ((state.slide + 1) / slides.length * 100) + '%';
    var c = stage.querySelector('.counter');
    if (c) c.textContent = Nav.label(slides.map(function (s) { return s.id; }), state.slide);
    if (prevSlide !== undefined && prevSlide !== state.slide) {
      var oldId = slides[prevSlide].id, newId = slides[state.slide].id;
      (leaveHooks[oldId] || []).forEach(function (fn) { fn(); });
      (enterHooks[newId] || []).forEach(function (fn) { fn(); });
    }
    try { history.replaceState(null, '', '#' + state.slide); } catch (e) { /* file:// may refuse */ }
  }

  function move(nextState, dir) {
    if (guard && guard(slides[state.slide].id, dir)) {
      toast('Đang chơi — bấm R để chơi lại hoặc chơi tiếp đến đích');
      return;
    }
    var prev = state.slide;
    state = nextState;
    render(prev);
  }

  function next() { move(Nav.next(state, counts), 'next'); }
  function prev() { move(Nav.prev(state, counts), 'prev'); }
  function goto(i) { var prevSlide = state.slide; state = Nav.goto(state, i, counts); render(prevSlide); }
  function indexOf(id) { for (var i = 0; i < slides.length; i++) if (slides[i].id === id) return i; return -1; }

  function toast(msg) {
    var t = stage.querySelector('.toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function fullscreen() {
    var d = document;
    if (!d.fullscreenElement) { if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen(); }
    else if (d.exitFullscreen) d.exitFullscreen();
  }

  function onKey(e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    switch (e.key) {
      case 'ArrowRight': case ' ': case 'PageDown': e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'PageUp': e.preventDefault(); prev(); break;
      case 'Home': move(Nav.goto(state, 0, counts), 'prev'); break;
      case 'End': move(Nav.goto(state, slides.length - 1, counts), 'next'); break;
      case 'f': case 'F': fullscreen(); break;
      case 'm': case 'M':
        if (window.Sfx) { Sfx.setMuted(!Sfx.muted()); toast(Sfx.muted() ? 'Đã tắt âm thanh' : 'Đã bật âm thanh'); }
        break;
    }
  }

  function init() {
    stage = document.getElementById('stage');
    slides = Array.prototype.slice.call(stage.querySelectorAll('section.slide'));
    counts = slides.map(function (s) { return s.querySelectorAll('.frag').length; });
    // images that fail to load switch their slide/card to the readable no-image style
    Array.prototype.forEach.call(stage.querySelectorAll('img[data-fallback]'), function (img) {
      var mark = function () { img.closest(img.getAttribute('data-fallback')).classList.add('no-img'); };
      if (img.complete && img.naturalWidth === 0) mark();
      img.addEventListener('error', mark);
    });
    var h = parseInt((location.hash || '').slice(1), 10);
    state = Nav.goto(state, isNaN(h) ? 0 : h, counts);
    if (/[?&]all\b/.test(location.search)) {   // check mode: reveal everything, no transitions
      state.frag = counts[state.slide];
      document.documentElement.classList.add('no-anim');
    }
    fit();
    window.addEventListener('resize', fit);
    document.addEventListener('keydown', onKey);
    var pb = stage.querySelector('.navbtn.prev'), nb = stage.querySelector('.navbtn.next');
    if (pb) pb.addEventListener('click', prev);
    if (nb) nb.addEventListener('click', next);
    render();
    (enterHooks[slides[state.slide].id] || []).forEach(function (fn) { fn(); });
  }

  window.Presentation = {
    init: init, next: next, prev: prev, goto: goto, indexOf: indexOf, toast: toast,
    current: function () { return { slide: state.slide, frag: state.frag, id: slides[state.slide].id }; },
    onEnter: function (id, fn) { (enterHooks[id] = enterHooks[id] || []).push(fn); },
    onLeave: function (id, fn) { (leaveHooks[id] = leaveHooks[id] || []).push(fn); },
    setGuard: function (fn) { guard = fn; }
  };
})();
