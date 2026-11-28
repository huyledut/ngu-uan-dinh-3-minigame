/* Game-show sounds and music (files in assets/audio, taken from the class's earlier game deck).
 * cue(prev, next) is pure: which sounds a game phase change plays, stops, and which background
 * music it wants (undefined = leave music as is, null = silence). Press M to mute everything.
 * Browser: exposes window.Sfx. Node: exports { SOUNDS, SLIDE_MUSIC, SLIDE_STING, cue }. */
(function (root) {
  'use strict';

  var A = 'assets/audio/';
  var SOUNDS = {
    welcome:   { src: A + 'nhac-chao-mung.m4a', vol: 0.45, loop: true },      // cover
    rules:     { src: A + 'nhac-nen-luat-choi.mp3', vol: 0.4, loop: true },   // game intro slide
    award:     { src: A + 'nhac-chao-mung.m4a', vol: 0.35, loop: true },      // after the victory sting
    chime:     { src: A + 'chuyen-slide.wav', vol: 0.8 },                     // entering the map
    start:     { src: A + 'khoi-hanh.mp3', vol: 0.75 },                       // the journey begins
    countdown: { src: A + 'dem-nguoc-15s.wav', vol: 0.8 },                    // starts with every question
    select:    { src: A + 'chon-dap-an.wav', vol: 0.6 },
    correct:   { src: A + 'dung.wav', vol: 1 },
    wrong:     { src: A + 'sai.wav', vol: 1 },
    obstacle:  { src: A + 'chuong-ngai.wav', vol: 0.9 },                      // the detour appears
    victory:   { src: A + 'chien-thang-olympia.mp3', vol: 0.8 }
  };
  var SLIDE_MUSIC = { 's-cover': 'welcome', 's-15': 'rules' };
  var SLIDE_STING = { 's-game': 'chime' };
  var QUESTION_SOUNDS = ['countdown', 'start'];
  var QUESTION_SECONDS = 15;   // every question; the countdown track's finale lands on 0

  function cue(prev, next) {
    if (!prev) {
      return { play: [], stop: [], music: next.phase === 'VICTORY' ? 'award' : null };
    }
    if (prev.phase === next.phase && prev.gate === next.gate) {
      var picked = next.selected !== null && next.selected !== prev.selected;
      return { play: picked ? ['select'] : [], stop: [], music: undefined };
    }
    var play = [], music = null;
    switch (next.phase) {
      case 'WARMUP_EXPLAIN': case 'MAIN_EXPLAIN': play.push(next.result === 'correct' ? 'correct' : 'wrong'); break;
      case 'WALKING': if (/^(IDLE|WARMUP_Q|WARMUP_EXPLAIN)$/.test(prev.phase)) play.push('start'); break;
      case 'BLOCKED': case 'SIDE_REVEAL': play.push('wrong'); break;
      case 'DETOUR_WALK': play.push('obstacle'); break;
      case 'SIDE_EXPLAIN': play.push('correct'); break;
    }
    return { play: play, stop: QUESTION_SOUNDS.slice(), music: music };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SOUNDS: SOUNDS, SLIDE_MUSIC: SLIDE_MUSIC, SLIDE_STING: SLIDE_STING, QUESTION_SECONDS: QUESTION_SECONDS, cue: cue };
    return;
  }

  /* ---------- browser player ---------- */
  var muted = false, els = {}, current = null, wanted = null, fades = {}, log = [], blocked = {};
  try { muted = localStorage.getItem('nguuan-muted') === '1'; } catch (e) { /* storage unavailable */ }

  function el(name) {
    if (!els[name]) {
      var s = SOUNDS[name], a = new Audio(s.src);
      a.preload = 'auto'; a.loop = !!s.loop; a.volume = s.vol;
      els[name] = a;
    }
    return els[name];
  }
  function note(what) { log.push(what); if (log.length > 60) log.shift(); }

  function fade(name, to, ms, done) {
    var a = el(name), from = a.volume, t0 = Date.now();
    clearInterval(fades[name]);
    fades[name] = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / ms);
      a.volume = from + (to - from) * k;
      if (k >= 1) { clearInterval(fades[name]); if (done) done(); }
    }, 40);
  }

  function play(name, onEnd) {
    if (!SOUNDS[name] || muted) return;
    var a = el(name);
    a.onended = onEnd || null;
    try { a.currentTime = 0; } catch (e) { /* not loaded yet */ }
    a.volume = SOUNDS[name].vol;
    note('play ' + name);
    var p = a.play();
    delete blocked[name];
    if (p && p.catch) p.catch(function (err) {   // blocked until the first key press: remember when it should have started
      if (err && err.name === 'NotAllowedError') blocked[name] = Date.now();
    });
  }
  function stop(name) {
    delete blocked[name];
    var a = els[name];
    if (a && !a.paused) { a.pause(); a.onended = null; note('stop ' + name); }
  }

  /* One background track at a time. A track that is no longer wanted fades out and pauses,
   * even if the browser only reports that it started after the switch. */
  function music(name) {
    wanted = name || null;
    if (current && current !== wanted) {
      var old = current;
      note('music off ' + old);
      fade(old, 0, 500, function () { if (current !== old) els[old].pause(); });
      current = null;
    }
    if (!wanted || muted || current === wanted) return;
    var a = el(wanted), mine = wanted;
    clearInterval(fades[mine]);
    a.volume = 0;
    try { a.currentTime = 0; } catch (e) { /* not loaded yet */ }
    note('music ' + mine);
    current = mine;
    var p = a.play();
    var started = function () {
      if (current === mine) fade(mine, SOUNDS[mine].vol, 900);
      else { clearInterval(fades[mine]); a.pause(); }   // switched away while starting
    };
    if (p && p.then) p.then(started, function () { if (current === mine) current = null; });
    else started();
  }
  /* Browsers block sound until the first key press/click (e.g. after reloading in the middle of a
   * question). Then: start the wanted music, and resume blocked sounds at the point they would have
   * reached, so the countdown stays in step with the timer. */
  function unlock() {
    if (wanted && current !== wanted) music(wanted);
    Object.keys(blocked).forEach(function (n) {
      var a = els[n], elapsed = (Date.now() - blocked[n]) / 1000;
      delete blocked[n];
      if (muted || (a.duration && elapsed > a.duration - 0.3)) return;
      try { a.currentTime = elapsed; } catch (e) { /* not loaded yet */ }
      note('resume ' + n);
      var p = a.play();
      if (p && p.catch) p.catch(function () { /* still blocked */ });
    });
  }
  document.addEventListener('keydown', unlock, true);
  document.addEventListener('pointerdown', unlock, true);

  function stopEffects() { Object.keys(els).forEach(function (n) { if (!SOUNDS[n].loop) stop(n); }); }

  function apply(c) {
    c.stop.forEach(stop);
    c.play.forEach(function (n) { play(n); });
    if (c.music !== undefined) music(c.music);
  }

  root.Sfx = {
    SOUNDS: SOUNDS, cue: cue, apply: apply, play: play, stop: stop, music: music,
    QUESTION_SECONDS: QUESTION_SECONDS,
    stopEffects: stopEffects,
    // a new slide: the previous slide's music and stings stop, this slide's start
    slide: function (id) {
      stopEffects();
      if (id !== 's-game') music(SLIDE_MUSIC[id] || null);   // the game sets its own (cue)
      if (SLIDE_STING[id]) play(SLIDE_STING[id]);
    },
    playing: function () { return Object.keys(els).filter(function (n) { return !els[n].paused; }); },
    log: function () { return log.slice(); },
    muted: function () { return muted; },
    setMuted: function (v) {
      muted = !!v;
      try { localStorage.setItem('nguuan-muted', muted ? '1' : '0'); } catch (e) { /* ignore */ }
      if (muted) {
        Object.keys(els).forEach(function (n) { els[n].pause(); });
        current = null;
      } else if (wanted) music(wanted);
    }
  };
})(this);
