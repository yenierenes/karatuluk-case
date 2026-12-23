/* Pictures. One line lies on a real edge in each of seven photographs (traced points in #ldata) and turns into the next edge
   while the next photograph opens through ruled slats. Scroll drives everything; without .anim the plain figures show. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, shelf = d.getElementById('shelf');

  /* the shelf: one picture open at a time */
  var li = Array.prototype.slice.call(shelf.children), cap = d.getElementById('shcap');
  li.forEach(function (el, i) {
    var b = el.firstElementChild; b.style.setProperty('--n', i);
    ['pointerenter', 'focus', 'click'].forEach(function (ev) { b.addEventListener(ev, function () { li.forEach(function (x) { x.classList.toggle('on', x === el); }); cap.innerHTML = el.lastElementChild.innerHTML; }); });
  });
  if (!root.classList.contains('anim')) { Array.prototype.forEach.call(d.querySelectorAll('.pics img'), function (i) { i.loading = 'eager'; }); return; }

  var track = d.getElementById('ltrack'), stage = track.firstElementChild, cv = d.getElementById('lcv'), g = cv.getContext('2d');
  var data = JSON.parse(d.getElementById('ldata').textContent), imgs = Array.prototype.slice.call(d.querySelectorAll('#lfig img')), caps = Array.prototype.slice.call(d.querySelectorAll('#lcaps p'));
  var N = data.length, SL = 18, SIDE = [.5, .36, .6, .37, .62, .36, .5], W = 0, H = 0, R = [], near = false, queued = false;
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, mix = function (a, b, t) { return a + (b - a) * t; }, ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  function size() {
    W = stage.clientWidth; H = stage.clientHeight; var k = Math.min(2, devicePixelRatio || 1), small = W < 900;
    cv.width = W * k; cv.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingQuality = 'high';
    R = data.map(function (q, i) {
      var a = small ? Math.min(q.a, 1.15) : q.a, h = H * (small ? .6 : .74), w = h * a, m = W * (small ? .86 : .82); if (w > m) { w = m; h = w / a; }
      var x = small ? (W - w) / 2 : Math.min(Math.max(W * SIDE[i] - w / 2, W * .06), W * .94 - w); return { x: x, y: 64 + (H - 64 - 84 - h) / 2, w: w, h: h };
    });
  }
  /* cover-fit of a picture (aspect a) in rect r: where its own 0..1 square lands */
  function cover(a, r) { var w = r.w, h = w / a; if (h < r.h) { h = r.h; w = h * a; } return { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w: w, h: h }; }
  function paint(i, r) { var c = cover(data[i].a, r); if (imgs[i].naturalWidth) g.drawImage(imgs[i], c.x, c.y, c.w, c.h); }

  function draw() {
    queued = false; var t = track.getBoundingClientRect(); if (t.bottom < -50 || t.top > innerHeight + 50) return;
    var p = clamp(-t.top / (t.height - H)) * (N - 1 + .55), i = Math.min(N - 1, Math.floor(p)), f = i === N - 1 ? 0 : clamp((p - i - .42) / .58), e = ease(f), j = Math.min(N - 1, i + 1);
    var a = R[i], b = R[j], r = { x: mix(a.x, b.x, e), y: mix(a.y, b.y, e), w: mix(a.w, b.w, e), h: mix(a.h, b.h, e) };
    g.clearRect(0, 0, W, H);
    g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip(); paint(i, r);
    if (f > 0) { g.beginPath(); for (var s = 0; s < SL; s++) { var c = ease(clamp(f * 1.9 - s / SL * .9)), sh = r.h / SL; if (c > 0) g.rect(r.x, r.y + sh * (s + .5) - sh * c / 2 - .4, r.w, sh * c + .8); } g.clip(); paint(j, r); }
    g.restore();
    /* the line: flat across the page, then along the edge, then flat again */
    var ca = cover(data[i].a, r), cb = cover(data[j].a, r), pa = data[i].p, pb = data[j].p, q = [], n = pa.length;
    for (var k = 0; k < n; k++) q.push([mix(ca.x + pa[k][0] * ca.w, cb.x + pb[k][0] * cb.w, e), mix(ca.y + pa[k][1] * ca.h, cb.y + pb[k][1] * cb.h, e)]);
    q.unshift([-4, q[0][1]]); q.push([W + 4, q[n][1]]);
    var len = [0]; for (k = 1; k < q.length; k++) len.push(len[k - 1] + Math.hypot(q[k][0] - q[k - 1][0], q[k][1] - q[k - 1][1]));
    var L = len[len.length - 1], shown = clamp((innerHeight * .75 - t.top) / (innerHeight * .75)) * L;
    g.beginPath(); q.forEach(function (v, k) { if (k) g.lineTo(v[0], v[1]); else g.moveTo(v[0], v[1]); });
    g.setLineDash([shown, L + 10]); g.lineWidth = W < 900 ? 2 : 2.5; g.lineJoin = 'round'; g.strokeStyle = '#FF3913'; g.stroke(); g.setLineDash([]);
    var at = Math.min(shown, L * (.06 + .88 * p / (N - .45))); for (k = 1; k < q.length - 1 && len[k] < at; k++); var u = (at - len[k - 1]) / (len[k] - len[k - 1] || 1);
    g.beginPath(); g.arc(mix(q[k - 1][0], q[k][0], u), mix(q[k - 1][1], q[k][1], u), W < 900 ? 6 : 7.5, 0, 7); g.fillStyle = '#FF3913'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke();
    caps.forEach(function (c, k) { var o = k === i ? 1 - clamp(f * 3) : k === j ? clamp(f * 3 - 2) : 0; c.style.opacity = o; if (o) c.style.transform = 'translate(' + r.x + 'px,' + (r.y + r.h + 16) + 'px)'; });
  }
  function tick() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
  function load() { if (near) return; near = true; imgs.forEach(function (im) { im.loading = 'eager'; if (im.decode) im.decode().then(tick, tick); im.addEventListener('load', tick); }); }
  new IntersectionObserver(function (es) { if (es[0].isIntersecting) load(); }, { rootMargin: '150% 0px' }).observe(track);
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', function () { size(); tick(); }); size(); tick();
})();
