/* Máy trạng thái trò chơi "Chinh Phục Núi Pháp Bảo" (thuần, không chạm DOM).
 * dispatch() trả về CHÍNH object cũ khi action không hợp lệ ở phase hiện tại,
 * nhờ vậy bấm liên tục hay bấm lúc đang có hiệu ứng không làm sai trạng thái. */
(function (root) {
  'use strict';

  var VERSION = 2;   // 2: no second try on the side question
  var GATES = 5;
  var PHASES = ['IDLE', 'WARMUP_Q', 'WARMUP_EXPLAIN', 'WALKING', 'MAIN_Q', 'MAIN_EXPLAIN', 'BLOCKED',
    'DETOUR_WALK', 'SIDE_Q', 'SIDE_EXPLAIN', 'SIDE_REVEAL', 'MERGE', 'VICTORY'];
  var QUESTION_PHASES = ['WARMUP_Q', 'MAIN_Q', 'SIDE_Q'];

  function create() {
    return { v: VERSION, phase: 'IDLE', gate: 0, passed: 0, selected: null, result: null, detoured: [] };
  }

  function with_(state, patch) {
    var next = {};
    for (var k in state) next[k] = state[k];
    for (var p in patch) next[p] = patch[p];
    return next;
  }

  function question(state, bank) {
    switch (state.phase) {
      case 'WARMUP_Q': case 'WARMUP_EXPLAIN': return bank.warmup;
      case 'MAIN_Q': case 'MAIN_EXPLAIN': case 'BLOCKED': return bank.gates[state.gate].main;
      case 'SIDE_Q': case 'SIDE_EXPLAIN': case 'SIDE_REVEAL': return bank.gates[state.gate].side;
      default: return null;
    }
  }

  function afterGate(state, patch) {
    var gate = state.gate + 1;
    return with_(state, Object.assign({ gate: gate, phase: gate >= GATES ? 'VICTORY' : 'WALKING',
      selected: null, result: null }, patch || {}));
  }

  function confirm(state, bank) {
    if (state.selected === null) return state;
    var q = question(state, bank);
    var ok = state.selected === q.answer;
    var base = { result: ok ? 'correct' : 'wrong' };
    switch (state.phase) {
      case 'WARMUP_Q':
        return with_(state, Object.assign(base, { phase: 'WARMUP_EXPLAIN' }));
      case 'MAIN_Q':
        return ok
          ? with_(state, Object.assign(base, { phase: 'MAIN_EXPLAIN', passed: state.passed + 1 }))
          : with_(state, Object.assign(base, { phase: 'BLOCKED', detoured: state.detoured.concat([state.gate]) }));
      case 'SIDE_Q':   // one try only: a wrong answer reveals the right one
        return with_(state, Object.assign(base, { phase: ok ? 'SIDE_EXPLAIN' : 'SIDE_REVEAL' }));
    }
    return state;
  }

  function dispatch(state, action, bank) {
    var ph = state.phase;
    switch (action.type) {
      case 'RESTART':
        return create();
      case 'START':
        return ph === 'IDLE' ? with_(state, { phase: 'WARMUP_Q' }) : state;
      case 'SKIP_WARMUP':
        return ph === 'WARMUP_Q' || ph === 'WARMUP_EXPLAIN'
          ? with_(state, { phase: 'WALKING', gate: 0, selected: null, result: null }) : state;
      case 'SELECT':
        if (QUESTION_PHASES.indexOf(ph) < 0) return state;
        if (!(action.index >= 0 && action.index <= 3)) return state;
        return state.selected === action.index ? state : with_(state, { selected: action.index });
      case 'CONFIRM':
        return QUESTION_PHASES.indexOf(ph) >= 0 ? confirm(state, bank) : state;
      case 'CONTINUE':
        if (ph === 'WARMUP_EXPLAIN') return with_(state, { phase: 'WALKING', gate: 0, selected: null, result: null });
        if (ph === 'MAIN_EXPLAIN') return afterGate(state);
        if (ph === 'SIDE_EXPLAIN' || ph === 'SIDE_REVEAL') return with_(state, { phase: 'MERGE' });
        return state;
      case 'ANIM_DONE':
        if (ph === 'WALKING') return with_(state, { phase: 'MAIN_Q', selected: null, result: null });
        if (ph === 'BLOCKED') return with_(state, { phase: 'DETOUR_WALK' });
        if (ph === 'DETOUR_WALK') return with_(state, { phase: 'SIDE_Q', selected: null, result: null });
        if (ph === 'MERGE') return afterGate(state, { passed: state.passed + 1 });
        return state;
    }
    return state;
  }

  function serialize(state) {
    return JSON.stringify(state);
  }

  function restore(str) {
    try {
      var s = JSON.parse(str);
      if (!s || typeof s !== 'object' || s.v !== VERSION || PHASES.indexOf(s.phase) < 0) return null;
      return isValid(s) ? s : null;
    } catch (e) {
      return null;
    }
  }

  function isInt(v, min, max) { return typeof v === 'number' && v % 1 === 0 && v >= min && v <= max; }
  function isList(v, max) {
    return Array.isArray(v) && v.length <= max && v.every(function (i) { return isInt(i, 0, GATES - 1); });
  }
  function isValid(s) {
    return isInt(s.gate, 0, s.phase === 'VICTORY' ? GATES : GATES - 1) && isInt(s.passed, 0, GATES) &&
      (s.selected === null || isInt(s.selected, 0, 3)) && isList(s.detoured, GATES);
  }

  /* State to start with after (re)loading the page: a finished game is not carried over. */
  function resume(str) {
    var s = restore(str);
    return s && s.phase !== 'VICTORY' ? s : create();
  }

  var LOCK_MS = 700;
  /* Guards against double press / held key: moving on is ignored right after the screen changed. */
  function acceptInput(type, msSincePhaseChange, isRepeat) {
    if (type !== 'CONFIRM' && type !== 'CONTINUE' && type !== 'SKIP_WARMUP') return true;
    return !isRepeat && msSincePhaseChange >= LOCK_MS;
  }

  function needsRestartConfirm(phase) { return phase !== 'IDLE' && phase !== 'VICTORY'; }

  var GameEngine = { create: create, dispatch: dispatch, question: question, serialize: serialize,
    restore: restore, resume: resume, acceptInput: acceptInput,
    needsRestartConfirm: needsRestartConfirm, PHASES: PHASES, GATES: GATES };
  if (typeof module !== 'undefined' && module.exports) module.exports = GameEngine;
  else root.GameEngine = GameEngine;
})(this);
