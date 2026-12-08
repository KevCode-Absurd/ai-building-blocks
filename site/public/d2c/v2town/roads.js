/* Atlas Town's walkable cells (sand roads, the plaza, door steps), made from the day art, 8 art pixels a cell, and a path finder over them. town2.js walks every person in the hero town along these cells only. */
window.TOWN_ROADS = {"cell":8,"cols":192,"rows":128,"doors":{"store":[333,330],"hq":[765,380],"meta":[1200,338],"lab":[540,462],"library":[992,456],"creative":[242,535],"google":[1352,585],"warehouse":[285,880],"bank":[665,862],"radio":[940,868],"observatory":[1100,852],"home":[1408,842]},"rle":["0:192","0:192","0:192","0:192","0:192","0:192","0:192","0:192","0:192","0:192","0:192","0:192","0:192","0:192","0:192","0:192","0:192","0:173,3,16","0:172,4,16","0:171,4,17","0:170,4,18","0:169,5,18","0:169,3,20","0:169,3,20","0:169,3,20","0:169,3,20","0:169,3,20","0:169,3,20","0:169,3,20","0:169,3,20","0:169,3,20","0:169,3,20","0:169,3,20","0:169,3,20","0:169,3,20","0:169,3,20","0:169,3,20","0:169,3,20","0:169,4,19","0:169,3,20","0:40,3,126,3,20","0:40,3,108,1,17,3,20","0:40,3,105,1,1,3,15,4,20","0:24,27,92,6,2,21,20","0:23,29,90,29,21","0:25,27,42,4,44,12,2,13,23","0:49,3,41,5,44,3,47","0:49,3,41,5,44,3,47","0:49,3,41,5,44,3,47","0:49,3,41,5,44,3,47","0:49,3,41,5,44,3,47","0:49,3,41,5,44,3,47","0:49,3,41,5,44,3,47","0:49,3,41,5,44,3,47","0:49,3,41,5,44,3,47","0:49,3,41,5,44,3,47","0:49,3,14,1,24,10,41,3,47","0:49,3,14,3,20,13,20,1,1,3,15,3,47","0:49,4,13,1,20,17,18,1,2,1,16,3,47","0:49,23,14,19,12,6,2,20,47","0:50,24,11,21,9,8,2,19,48","0:52,24,8,23,7,28,50","0:72,6,5,22,1,2,5,5,74","0:74,31,1,11,75","0:75,41,76","0:76,17,5,16,78","0:30,2,47,1,2,10,7,10,2,1,80","0:30,2,47,1,2,9,8,10,2,1,80","0:30,2,47,1,2,9,8,10,2,1,80","0:30,2,40,19,8,20,73","0:29,3,38,21,8,22,71","0:29,3,37,23,6,24,70","0:29,3,36,4,11,10,4,11,10,5,44,1,2,1,21","0:29,3,35,5,11,25,11,5,43,1,1,3,20","0:29,3,34,4,14,23,13,5,42,1,2,1,21","0:29,3,34,3,16,21,15,5,41,4,21","0:29,4,31,5,17,19,17,5,40,4,21","0:29,5,30,4,19,16,21,4,39,3,22","0:30,6,20,1,2,8,21,14,23,5,8,1,25,6,22","0:32,34,24,11,24,44,23","0:33,32,27,6,28,43,23","0:57,4,32,5,29,3,62","0:57,4,32,5,29,3,62","0:57,4,32,5,29,3,62","0:57,4,32,5,29,3,62","0:57,4,32,5,29,3,62","0:57,4,32,5,29,3,62","0:57,4,32,5,29,3,62","0:57,4,32,5,29,3,62","0:57,4,32,5,29,3,62","0:57,4,33,4,29,3,62","0:57,4,36,1,29,3,62","0:57,4,66,3,62","0:57,4,66,3,62","0:57,4,66,2,63","0:57,4,66,2,63","0:57,4,66,2,63","0:57,4,66,3,62","0:57,4,65,4,62","0:57,4,64,4,63","0:57,4,64,4,63","0:57,4,63,4,64","0:57,4,63,3,65","0:57,4,63,3,65","0:57,4,63,3,65","0:57,4,63,3,47,1,1,2,14","0:57,4,63,3,10,2,35,4,14","0:58,3,22,2,39,3,9,2,36,3,15","0:58,3,21,2,1,1,31,4,3,3,9,1,37,4,14","0:33,4,21,3,21,1,2,1,33,1,4,3,9,1,37,3,15","0:33,4,20,4,21,1,2,1,33,1,4,3,9,3,35,3,15","0:33,4,20,4,21,4,32,2,4,3,9,4,34,4,14","0:33,5,19,4,21,4,31,3,4,3,9,4,34,4,14","0:18,43,21,4,31,3,4,3,9,4,34,4,14","0:17,112,2,12,31,3,15","0:16,11,2,12,3,100,30,3,15","0:15,4,38,65,2,15,2,36,15","0:14,5,76,4,43,35,15","0:12,7,76,4,45,32,16","0:18,1,76,4,93","0:95,4,93","0:95,4,93","0:95,4,93","0:95,4,93","0:95,4,93","0:95,4,93","0:95,4,93","0:95,4,93"]};
(function () {
  "use strict";
  var R = window.TOWN_ROADS, GRID = null, EDGE = null;
  function build() {
    if (GRID || !R) return;
    GRID = new Uint8Array(R.cols * R.rows);
    R.rle.forEach(function (row, y) {
      var v = +row[0], x = 0;
      row.slice(2).split(",").map(Number).forEach(function (n) { if (v) GRID.fill(1, y * R.cols + x, y * R.cols + x + n); x += n; v = 1 - v; });
    });
    /* distance (in cells, capped at 3) to the nearest grass: walks keep to the middle of the road */
    EDGE = new Uint8Array(GRID.length);
    for (var i = 0; i < GRID.length; i++) EDGE[i] = GRID[i] ? 3 : 0;
    for (var pass = 0; pass < 3; pass++) {
      for (var y = 0; y < R.rows; y++) for (var x = 0; x < R.cols; x++) {
        var k = y * R.cols + x; if (!GRID[k]) continue;
        var m = EDGE[k];
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          var nx = x + d[0], ny = y + d[1], e = nx < 0 || ny < 0 || nx >= R.cols || ny >= R.rows ? 0 : EDGE[ny * R.cols + nx];
          if (e + 1 < m) m = e + 1;
        });
        EDGE[k] = m;
      }
    }
  }
  function walkable(cx, cy) { return cx >= 0 && cy >= 0 && cx < R.cols && cy < R.rows && GRID[cy * R.cols + cx] === 1; }
  function snap(px, py) {
    var cx = Math.floor(px / R.cell), cy = Math.floor(py / R.cell);
    if (walkable(cx, cy)) return [cx, cy];
    for (var r = 1; r < 40; r++) {
      var best = null, bd = 1e9;
      for (var y = cy - r; y <= cy + r; y++) for (var x = cx - r; x <= cx + r; x++) {
        if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) !== r || !walkable(x, y)) continue;
        var d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (d < bd) { bd = d; best = [x, y]; }
      }
      if (best) return best;
    }
    return [cx, cy];
  }
  function centre(c) { return [(c[0] + 0.5) * R.cell, (c[1] + 0.5) * R.cell]; }
  /* A* over road cells (8 ways, no corner cutting), with a cost for walking near the edge of the road */
  function astar(a, b) {
    var W = R.cols, N = GRID.length, start = a[1] * W + a[0], goal = b[1] * W + b[0];
    if (start === goal) return [a];
    var g = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), shut = new Uint8Array(N), heap = [];
    function push(f, i) { heap.push([f, i]); var k = heap.length - 1; while (k > 0) { var p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; var t = heap[p]; heap[p] = heap[k]; heap[k] = t; k = p; } }
    function pop() { var top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; var k = 0; for (;;) { var l = 2 * k + 1, r = l + 1, m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; var t = heap[m]; heap[m] = heap[k]; heap[k] = t; k = m; } } return top; }
    function h(i) { var x = i % W, y = (i / W) | 0, dx = Math.abs(x - b[0]), dy = Math.abs(y - b[1]); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); }
    g[start] = 0; push(h(start), start);
    while (heap.length) {
      var i = pop()[1];
      if (shut[i]) continue;
      if (i === goal) break;
      shut[i] = 1;
      var x = i % W, y = (i / W) | 0;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        var nx = x + dx, ny = y + dy;
        if (!walkable(nx, ny)) continue;
        if (dx && dy && (!walkable(x + dx, y) || !walkable(x, y + dy))) continue;
        var j = ny * W + nx, ng = g[i] + (dx && dy ? 1.414 : 1) + (3 - EDGE[j]) * 0.9;
        if (ng < g[j]) { g[j] = ng; from[j] = i; push(ng + h(j), j); }
      }
    }
    if (from[goal] < 0) return null;
    var out = [];
    for (var k = goal; k !== -1; k = from[k]) out.push([k % W, (k / W) | 0]);
    return out.reverse();
  }
  /* a straight line between two cells that stays on the road and off its very edge */
  function clear(a, b) {
    var n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 2;
    for (var k = 0; k <= n; k++) {
      var x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (!walkable(x, y) || EDGE[y * R.cols + x] < 2) return false;
    }
    return true;
  }
  window.TOWN_PATHS = {
    /* the nearest point on a road to an art point */
    onRoad: function (p) { build(); return GRID ? centre(snap(p[0], p[1])) : [p[0], p[1]]; },
    isRoad: function (x, y) { build(); return !GRID || walkable(Math.floor(x / R.cell), Math.floor(y / R.cell)); },
    /* art points from one art point to another, along the roads only */
    route: function (from, to) {
      build();
      if (!GRID) return [[to[0], to[1]]];
      var a = snap(from[0], from[1]), b = snap(to[0], to[1]), cells = astar(a, b);
      if (!cells) return [centre(b)];
      var keep = [cells[0]], i = 0;
      while (i < cells.length - 1) { var j = cells.length - 1; while (j > i + 1 && !clear(cells[i], cells[j])) j--; keep.push(cells[j]); i = j; }
      return keep.slice(1).map(centre);
    }
  };
})();
