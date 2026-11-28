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
  // game intro: big confetti cannons as the title lands, repeating until the slide changes; lotus petals too
  var introStart = null, introLoop = null;
  var fireIntro = function () { Fx.cannons(55, { size: 2, speed: 1750 }); };
  var stopIntro = function () { clearTimeout(introStart); clearInterval(introLoop); };
  Presentation.onEnter('s-15', function () {
    stopIntro();
    introStart = setTimeout(function () { fireIntro(); introLoop = setInterval(fireIntro, 2500); }, 700);
    Fx.petals(true);
  });
  Presentation.onLeave('s-15', function () { stopIntro(); Fx.petals(false); });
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
