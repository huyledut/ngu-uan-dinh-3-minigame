/* Coordinates traced on assets/images/map.webp (viewBox 1668×943): the stone path from the
 * foot of the hill up to the Buddha statue. route[i] runs from the previous gate (or the start)
 * to gate i; detours[i] leaves the main path before gate i and rejoins it after gate i. */
(function (root) {
  'use strict';

  var MAP_DATA = {
    viewBox: [1668, 943],
    start: [1000, 943],
    goal: [860, 298],
    statue: [870, 160],
    gates: [
      { x: 1016, y: 790, label: '1 · Hình Hài', side: 'left' },
      { x: 1036, y: 620, label: '2 · Cảm Thọ', side: 'right' },
      { x: 935, y: 480, label: '3 · Danh Tướng', side: 'right' },
      { x: 668, y: 392, label: '4 · Tạo Tác', side: 'left' },
      { x: 866, y: 327, label: '5 · Sáu Cửa', side: 'right' }
    ],
    route: [
      [[1000, 943], [1008, 860], [1016, 790]],
      [[1016, 790], [1026, 720], [1036, 665], [1036, 620]],
      [[1036, 620], [1030, 580], [995, 535], [960, 500], [935, 480]],
      [[935, 480], [900, 460], [850, 447], [780, 428], [715, 410], [668, 392]],
      [[668, 392], [690, 378], [760, 362], [830, 346], [866, 327]]
    ],
    final: [[866, 327], [830, 316], [760, 318], [722, 328], [750, 312], [805, 302], [860, 298]],
    detours: [
      [[1008, 860], [1100, 850], [1150, 800], [1110, 740], [1026, 720]],
      [[1030, 700], [960, 705], [890, 672], [878, 640], [905, 590], [960, 548], [995, 535]],
      [[960, 500], [1010, 470], [1040, 430], [1000, 405], [920, 420], [850, 447]],
      [[780, 428], [700, 460], [610, 445], [595, 400], [640, 368], [690, 378]],
      [[830, 346], [900, 370], [970, 350], [950, 315], [830, 316]]
    ]
  };

  /* Catmull-Rom spline through the points, as an SVG path "d" string. */
  MAP_DATA.smooth = function (pts) {
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) +
        ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) +
        ' ' + p2[0] + ' ' + p2[1];
    }
    return d;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = MAP_DATA;
  else root.MAP_DATA = MAP_DATA;
})(this);
