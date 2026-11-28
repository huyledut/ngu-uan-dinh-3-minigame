/* Slide navigation logic (pure). Each slide may reveal a number of fragments
 * one by one before "next" moves on to the following slide. */
(function (root) {
  'use strict';

  function create() {
    return { slide: 0, frag: 0 };
  }

  function next(state, counts) {
    if (state.frag < counts[state.slide]) return { slide: state.slide, frag: state.frag + 1 };
    if (state.slide < counts.length - 1) return { slide: state.slide + 1, frag: 0 };
    return { slide: state.slide, frag: state.frag };
  }

  function prev(state, counts) {
    if (state.frag > 0) return { slide: state.slide, frag: state.frag - 1 };
    if (state.slide > 0) return { slide: state.slide - 1, frag: counts[state.slide - 1] };
    return { slide: state.slide, frag: state.frag };
  }

  function goto(state, index, counts) {
    return { slide: Math.max(0, Math.min(counts.length - 1, index)), frag: 0 };
  }

  /* Slide counter text: a cover slide is not numbered. */
  function label(ids, index) {
    var cover = ids[0] === 's-cover' ? 1 : 0;
    return cover && index === 0 ? 'Bìa' : (index + 1 - cover) + ' / ' + (ids.length - cover);
  }

  var Nav = { create: create, next: next, prev: prev, goto: goto, label: label };
  if (typeof module !== 'undefined' && module.exports) module.exports = Nav;
  else root.Nav = Nav;
})(this);
