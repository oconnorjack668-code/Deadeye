// D12 mockup: the animated drill diagram, draft only. Made-up routes, no real player.
// It is written to be lifted: the maths is the same as src/lib/plays/animation.ts (easeDeadeye, pointAlong)
// and the court is the same line work as src/components/basketball/CourtMarkings.tsx (S = 10 units a foot).
// A route is plain data (spots in feet), so the real build needs no database change: src/lib/drillRoutes.ts.
//
// Motion: one clock sets SVG attributes (the real build moves the player and ball with transform only),
// eased with the app curve. One pass on load, then it rests with a Replay button; a pause button is
// always visible; under prefers-reduced-motion it never moves and the player steps through the spots.
// ?still in the address freezes every diagram at its data-t, for the PNG exports.
(function () {
  var S = 10;
  var NS = 'http://www.w3.org/2000/svg';
  var HOOP = { x: 25, y: 5.25 };

  function ease(p) {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    function bez(t, a, b) { return 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t; }
    var lo = 0, hi = 1;
    for (var i = 0; i < 30; i++) { var m = (lo + hi) / 2; if (bez(m, 0.2, 0) < p) lo = m; else hi = m; }
    return bez((lo + hi) / 2, 0, 1);
  }
  function lerp(a, b, r) { return { x: a.x + (b.x - a.x) * r, y: a.y + (b.y - a.y) * r }; }

  var ROUTES = {
    five: {
      kind: 'shoot',
      spots: [
        { x: 10, y: 3, n: 'left short corner' },
        { x: 17, y: 19, n: 'left elbow' },
        { x: 25, y: 20, n: 'top of the key' },
        { x: 33, y: 19, n: 'right elbow' },
        { x: 40, y: 3, n: 'right short corner' }
      ],
      shootMs: 1100, moveMs: 500
    },
    weave: {
      kind: 'dribble',
      spots: [
        { x: 25, y: 27, n: 'start' },
        { x: 19.5, y: 23, n: 'cone 1' },
        { x: 30.5, y: 19, n: 'cone 2' },
        { x: 19.5, y: 15, n: 'cone 3' },
        { x: 30.5, y: 11, n: 'cone 4' },
        { x: 25, y: 8, n: 'finish' }
      ],
      cones: [{ x: 25, y: 23 }, { x: 25, y: 19 }, { x: 25, y: 15 }, { x: 25, y: 11 }],
      moveMs: 750
    }
  };

  function segments(r) {
    var segs = [], at = 0, i;
    for (i = 0; i < r.spots.length; i++) {
      if (r.kind === 'shoot') { segs.push({ t: 'shoot', i: i, s: at, e: at + r.shootMs }); at += r.shootMs; }
      if (i < r.spots.length - 1) { segs.push({ t: 'move', i: i, s: at, e: at + r.moveMs }); at += r.moveMs; }
    }
    return { segs: segs, total: at };
  }

  function sceneAt(r, t) {
    var tl = segments(r), seg = tl.segs[tl.segs.length - 1], i;
    for (i = 0; i < tl.segs.length; i++) { if (t < tl.segs[i].e) { seg = tl.segs[i]; break; } }
    var p = Math.min(Math.max((t - seg.s) / (seg.e - seg.s), 0), 1);
    var a = r.spots[seg.i], b = r.spots[Math.min(seg.i + 1, r.spots.length - 1)];
    var player, ball, rim = 0, spot = seg.i;
    if (seg.t === 'move') {
      player = lerp(a, b, ease(p));
      spot = p > 0.5 ? seg.i + 1 : seg.i;
      if (r.kind === 'dribble') {
        var side = Math.floor(p * 5) % 2 === 0 ? 1 : -1;
        var bounce = Math.abs(Math.sin(p * 5 * Math.PI));
        ball = { x: player.x + 1.9 * side, y: player.y + 1.0 - bounce * 1.8, bounce: bounce };
      } else {
        ball = { x: player.x + 1.6, y: player.y + 1.1, bounce: 0 };
      }
    } else {
      player = { x: a.x, y: a.y };
      var hand = { x: a.x + 1.6, y: a.y + 1.1 };
      if (p < 0.3) {
        var q = ease(p / 0.3), pt = lerp(hand, HOOP, q);
        ball = { x: pt.x, y: pt.y - Math.sin(q * Math.PI) * 5, bounce: 0 };
      } else if (p < 0.75) {
        var qb = ease((p - 0.3) / 0.45), pb = lerp(HOOP, hand, qb);
        ball = { x: pb.x, y: pb.y - Math.sin(qb * Math.PI) * 1.2, bounce: 0 };
        if (p < 0.5) rim = (p - 0.3) / 0.2;
      } else {
        ball = { x: hand.x, y: hand.y, bounce: 0 };
      }
    }
    return { seg: seg, player: player, ball: ball, rim: rim, spot: spot, total: tl.total };
  }

  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  var LINE = 'rgb(161 161 170 / 0.55)';

  function mount(svg) {
    var r = ROUTES[svg.getAttribute('data-route')];
    svg.setAttribute('viewBox', '-10 -10 520 320');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', svg.getAttribute('data-label') || 'Drill diagram');
    var g = el('g', { fill: 'none', stroke: LINE, 'stroke-width': 2 }, svg);
    el('rect', { x: 170, y: 0, width: 160, height: 190 }, g);
    el('circle', { cx: 250, cy: 190, r: 60 }, g);
    el('path', { d: 'M 30 0 L 30 140 A 237.5 237.5 0 0 0 470 140 L 470 0' }, g);
    el('path', { d: 'M 210 52.5 A 40 40 0 0 0 290 52.5' }, g);
    el('line', { x1: 220, y1: 40, x2: 280, y2: 40, 'stroke-width': 3 }, g);
    el('circle', { cx: 250, cy: 52.5, r: 7.5, stroke: 'var(--color-orange-600)', 'stroke-width': 3 }, g);
    var pts = r.spots.map(function (s) { return (s.x * S) + ',' + (s.y * S); }).join(' ');
    el('polyline', { points: pts, fill: 'none', stroke: 'var(--color-zinc-500)', 'stroke-width': 3, 'stroke-dasharray': '3 9', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    var done = el('polyline', { points: '', fill: 'none', stroke: 'var(--color-orange-600)', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    if (r.cones) r.cones.forEach(function (c) {
      el('path', { d: 'M ' + (c.x * S) + ' ' + (c.y * S - 11) + ' l 9 18 h -18 z', fill: 'var(--color-zinc-400)' }, svg);
    });
    var rimPulse = el('circle', { cx: 250, cy: 52.5, r: 7.5, fill: 'none', stroke: 'var(--color-orange-600)', 'stroke-width': 3, opacity: 0 }, svg);
    var marks = r.spots.map(function (s, i) {
      if (r.kind === 'dribble') {
        if (i !== 0 && i !== r.spots.length - 1) return { c: null, t: null };
        var m0 = el('circle', { cx: s.x * S, cy: s.y * S, r: 13, fill: 'var(--color-zinc-800)', stroke: 'var(--color-zinc-500)', 'stroke-width': 2.5 }, svg);
        return { c: m0, t: null };
      }
      var c = el('circle', { cx: s.x * S, cy: s.y * S, r: 19, fill: 'var(--color-zinc-800)', stroke: 'var(--color-zinc-500)', 'stroke-width': 2.5 }, svg);
      var t = el('text', { x: s.x * S, y: s.y * S, dy: '0.35em', 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 800, fill: 'var(--color-zinc-300)', style: 'font-variant-numeric:tabular-nums' }, svg);
      t.textContent = String(i + 1);
      return { c: c, t: t };
    });
    var playerG = el('g', {}, svg);
    el('circle', { r: 21, fill: 'none', stroke: 'var(--color-orange-600)', 'stroke-width': 3, opacity: 0.9 }, playerG);
    el('circle', { r: 16, fill: 'var(--color-white)' }, playerG);
    var ballG = el('g', {}, svg);
    var shadow = el('ellipse', { rx: 7, ry: 3, cy: 8, fill: '#000', opacity: 0 }, ballG);
    el('circle', { r: 10, fill: 'var(--color-amber-400)', stroke: 'var(--color-zinc-950)', 'stroke-width': 2 }, ballG);
    el('path', { d: 'M -10 0 H 10 M 0 -10 V 10', stroke: 'var(--color-zinc-950)', 'stroke-width': 1.4, opacity: 0.55 }, ballG);
    return { svg: svg, r: r, done: done, rimPulse: rimPulse, marks: marks, playerG: playerG, ballG: ballG, shadow: shadow };
  }

  function render(m, t) {
    var sc = sceneAt(m.r, t), r = m.r, i;
    m.playerG.setAttribute('transform', 'translate(' + sc.player.x * S + ' ' + sc.player.y * S + ')');
    m.ballG.setAttribute('transform', 'translate(' + sc.ball.x * S + ' ' + sc.ball.y * S + ')');
    var onFloor = sc.seg.t === 'move' && r.kind === 'dribble';
    m.shadow.setAttribute('opacity', onFloor ? 0.35 * (1 - sc.ball.bounce) : 0);
    var visited = [];
    for (i = 0; i < r.spots.length; i++) {
      if (i <= sc.seg.i) visited.push(r.spots[i].x * S + ',' + r.spots[i].y * S);
    }
    if (sc.seg.t === 'move') visited.push(sc.player.x * S + ',' + sc.player.y * S);
    if (t >= sc.total) visited = r.spots.map(function (s) { return s.x * S + ',' + s.y * S; });
    m.done.setAttribute('points', visited.length > 1 ? visited.join(' ') : '');
    for (i = 0; i < m.marks.length; i++) {
      var mk = m.marks[i];
      if (!mk.c) continue;
      var isDone = i < sc.spot || t >= sc.total;
      var isNow = i === sc.spot && t < sc.total;
      mk.c.setAttribute('fill', isNow ? 'var(--color-orange-600)' : isDone ? 'var(--color-zinc-600)' : 'var(--color-zinc-800)');
      mk.c.setAttribute('stroke', isNow ? 'var(--color-orange-600)' : 'var(--color-zinc-500)');
      if (mk.t) mk.t.setAttribute('fill', isNow ? '#fff' : isDone ? 'var(--color-zinc-50)' : 'var(--color-zinc-300)');
    }
    m.rimPulse.setAttribute('opacity', sc.rim > 0 ? (1 - sc.rim) * 0.9 : 0);
    m.rimPulse.setAttribute('r', 7.5 + sc.rim * 17);
    return sc;
  }

  function caption(m, sc, t) {
    var cap = m.svg.parentNode.querySelector('[data-cap]');
    if (!cap) return;
    var s = m.r.spots[sc.spot], last = m.r.spots.length - 1;
    var txt;
    if (t >= sc.total - 1) txt = m.r.kind === 'shoot' ? 'All five spots done' : 'Finished the line';
    else if (m.r.kind === 'shoot') txt = 'Spot ' + (sc.spot + 1) + ' of ' + (last + 1) + ': ' + s.n;
    else txt = sc.spot === 0 ? 'Start in the middle' : sc.spot === last ? 'Finish at the basket end' : 'Weave round ' + s.n;
    cap.textContent = txt;
  }

  var live = [];
  function boot() {
    var still = /still/.test(location.search);
    var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var svgs = document.querySelectorAll('svg.drill');
    for (var i = 0; i < svgs.length; i++) {
      (function (svg) {
        var m = mount(svg);
        var t0 = Number(svg.getAttribute('data-t') || 0);
        var sc = render(m, t0); caption(m, sc, t0);
        if (!svg.hasAttribute('data-live') || still || reduced) return;
        var box = { m: m, t: 0, playing: true, last: null, total: sc.total, btn: svg.parentNode.querySelector('[data-play]') };
        live.push(box);
        function label() {
          if (!box.btn) return;
          var end = box.t >= box.total;
          box.btn.querySelector('[data-label]').textContent = box.playing ? 'Pause' : end ? 'Replay' : 'Play';
          var ip = box.btn.querySelector('[data-ic-pause]'), ipl = box.btn.querySelector('[data-ic-play]');
          if (ip) ip.style.display = box.playing ? '' : 'none';
          if (ipl) ipl.style.display = box.playing ? 'none' : '';
          box.btn.setAttribute('aria-label', box.playing ? 'Pause the diagram' : end ? 'Replay the diagram' : 'Play the diagram');
        }
        if (box.btn) box.btn.addEventListener('click', function () {
          if (box.playing) box.playing = false;
          else { if (box.t >= box.total) box.t = 0; box.playing = true; box.last = null; }
          label();
        });
        label();
        function tick(now) {
          if (box.playing) {
            if (box.last !== null) box.t = Math.min(box.t + (now - box.last), box.total);
            box.last = now;
            var s2 = render(m, box.t); caption(m, s2, box.t);
            if (box.t >= box.total) { box.playing = false; label(); }
          }
          requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      })(svgs[i]);
    }
  }
  // used by the video render script: put every live diagram at t ms and stop it
  window.__setT = function (ms) {
    live.forEach(function (b) { b.playing = false; b.t = ms; var s = render(b.m, ms); caption(b.m, s, ms); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
