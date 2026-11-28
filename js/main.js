/* Start-up glue: mounts the game, wires slide hooks, global G key, and the rule that
 * slide navigation is blocked on the game slide while a game is in progress. */
(function (root) {
  'use strict';

  function shouldBlockNav(slideId, phase) {
    return slideId === 's-game' && phase !== 'IDLE' && phase !== 'VICTORY';
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { shouldBlockNav: shouldBlockNav };
    return;
  }

  var section = document.getElementById('s-game');
  try {
    GameView.mount(section);
  } catch (err) {   // never let saved game data blank the whole presentation
    try { sessionStorage.removeItem('nguuan-game'); } catch (e) { /* ignore */ }
    GameView.mount(section);
  }
  Presentation.onEnter('s-game', GameView.enter);
  Presentation.onLeave('s-game', GameView.leave);
  // game intro: confetti cannons as the title lands, then lotus petals while the slide is up
  var introTimer = null;
  Presentation.onEnter('s-15', function () {
    clearTimeout(introTimer);
    introTimer = setTimeout(function () { Fx.cannons(70); }, 700);
    Fx.petals(true);
  });
  Presentation.onLeave('s-15', function () { clearTimeout(introTimer); Fx.petals(false); });
  // background music and opening sting per slide (the game slide manages its own music)
  Array.prototype.forEach.call(document.querySelectorAll('section.slide'), function (s) {
    Presentation.onEnter(s.id, function () { Sfx.slide(s.id); });
  });
  Presentation.setGuard(function (slideId) { return shouldBlockNav(slideId, GameView.phase()); });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'g' || e.key === 'G') && !e.ctrlKey && !e.altKey && !e.metaKey && Presentation.current().id !== 's-game') {
      Presentation.goto(Presentation.indexOf('s-game'));
    }
  });
  Presentation.init();
})(this);
