/* Karatuluk case page. Vanilla, one frame loop. Without .anim (reduced motion, ?shot=1, no JS) every state is final. */
(function () {
  'use strict';
  window.__case = 1;
  var d = document, root = d.documentElement, anim = root.classList.contains('anim');
  var $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  /* reveals */
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); if (e.target.__go) e.target.__go(); } });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('[data-rv]').forEach(function (el) { seen.observe(el); });
  var map = $('#map'); seen.observe(map);

  /* chats: one message after another */
  $$('.chat').forEach(function (c) {
    c.__go = function () { $$(':scope > *', c).forEach(function (m, i) { setTimeout(function () { m.classList.add('on'); if (m.id !== 'x') tick(); }, 350 + i * 900); }); };
    seen.observe(c);
  });

  /* insight: words light up with the scroll */
  var ins = $('#ins'), words = [];
  if (anim) {
    $$('#ins').forEach(function split(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (t) {
        if (t.nodeType === 1) return split(t);
        var f = d.createDocumentFragment();
        t.textContent.split(/(\s+)/).forEach(function (w) { if (!w.trim()) { f.appendChild(d.createTextNode(w)); return; } var s = d.createElement('span'); s.textContent = w; words.push(s); f.appendChild(s); });
        n.replaceChild(f, t);
      });
    });
  }

  /* hero: the link card in the chat grows into the real site */
  var hero = $('.hero'), stage = $('#stage'), lens = $('#lens'), vid = $('video', lens), copy = $('.copy'), chat = $('#chat'), card = $('.link', chat), thumb = $('img', card), geo = null;
  function pinned() { return anim && getComputedStyle(lens).visibility === 'visible' && getComputedStyle(lens).display !== 'none'; }
  function measure() {
    geo = null; if (!pinned()) return;
    var sw = stage.clientWidth, sh = stage.clientHeight, w = Math.min(sw * .86, (sh - 64 - 38 - 90) * 16 / 9, 1440);
    lens.style.width = w + 'px';
    var x = 0, y = 0, el = thumb; while (el && el !== stage) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
    geo = { s: thumb.offsetWidth / w, x0: x, y0: y, x1: (sw - w) / 2, y1: 64 + 38 + (sh - 64 - 38 - 44 - w * 9 / 16) / 2 };
  }
  function heroFrame() {
    if (!geo) return;
    var p = clamp(-hero.getBoundingClientRect().top / (hero.offsetHeight - innerHeight)), e = ease(clamp((p - .06) / .56)), on = card.classList.contains('on');
    lens.style.transform = 'translate(' + (geo.x0 + (geo.x1 - geo.x0) * e) + 'px,' + (geo.y0 + (geo.y1 - geo.y0) * e) + 'px) scale(' + (geo.s + (1 - geo.s) * e) + ')';
    lens.style.opacity = on && e > 0 ? 1 : 0;
    $('.winbar', lens).style.opacity = clamp((e - .5) * 3); $('p', lens).style.opacity = clamp((e - .85) * 7);
    copy.style.opacity = chat.style.opacity = 1 - clamp(e * 2.6); copy.style.pointerEvents = chat.style.pointerEvents = e > .3 ? 'none' : '';
    if (e > .6 && vid.paused) { var q = vid.play(); if (q) q.catch(function () {}); } else if (e < .1 && !vid.paused) vid.pause();
  }

  /* service page strip + its five steps */
  var tall = $('#tall'), strip = $('img', tall), steps = $$('#steps li'), stops = [0, .08, .78, .88, .97];
  function tallFrame() {
    var r = tall.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    var p = anim ? clamp((innerHeight * .8 - r.top) / (innerHeight * .8 + r.height * .35)) : 0;
    strip.style.transform = 'translateY(' + -p * (strip.offsetHeight - tall.clientHeight) + 'px)';
    var k = 0; stops.forEach(function (s, i) { if (p >= s) k = i; });
    steps.forEach(function (li, i) { li.classList.toggle('on', !anim || i === k); });
  }

  /* woven pictures drift a little slower than the page */
  var lays = $$('.lay img');
  function layFrame() {
    if (!anim) return;
    lays.forEach(function (im) {
      var r = im.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      im.style.transform = 'translateY(' + ((r.top + r.height / 2 - innerHeight / 2) / (innerHeight + r.height) * -13).toFixed(2) + '%)';
    });
  }

  /* guide parts */
  var parts = $$('#parts li'), shots = $$('#gscr img');
  function partsFrame() {
    if (!anim) return;
    var best = 0, bd = 1e9; parts.forEach(function (li, i) { var r = li.getBoundingClientRect(), q = Math.abs(r.top + r.height / 2 - innerHeight / 2); if (q < bd) { bd = q; best = i; } });
    parts.forEach(function (li, i) { li.classList.toggle('on', i === best); shots[i].classList.toggle('on', i === best); });
  }

  var prog = $('#prog'), queued = false;
  function frame() {
    queued = false;
    prog.style.transform = 'scaleX(' + clamp(scrollY / (root.scrollHeight - innerHeight)) + ')';
    heroFrame(); tallFrame(); partsFrame(); layFrame();
    if (words.length) { var r = ins.getBoundingClientRect(), n = clamp((innerHeight * .82 - r.top) / (innerHeight * .55)) * words.length; words.forEach(function (w, i) { w.classList.toggle('on', i < n); }); }
  }
  function tick() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  function remeasure() { measure(); tick(); }
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', remeasure); addEventListener('load', remeasure);
  if (d.fonts) d.fonts.ready.then(remeasure);
  remeasure();

  /* double-entry sitemap: hover or press a line; it turns its own pages until touched */
  var book = $('#book'), btns = $$('button', book), sets = $$('#pair .scr').map(function (s) { return $$('img', s); }), cur = 0, timer = 0, held = false, near = false;
  function show(i) { cur = i; btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); }); sets.forEach(function (s) { s.forEach(function (im, k) { im.classList.toggle('on', k === i); }); }); }
  function auto() { clearInterval(timer); var run = anim && near && !held; book.classList.toggle('auto', run); if (run) timer = setInterval(function () { show((cur + 1) % btns.length); }, 3400); }
  btns.forEach(function (b, i) { ['click', 'focus', 'pointerenter'].forEach(function (ev) { b.addEventListener(ev, function () { held = true; auto(); show(i); }); }); });
  new IntersectionObserver(function (es) { near = es[0].isIntersecting; if (near) sets.forEach(function (s) { s.forEach(function (im) { im.loading = 'eager'; }); }); auto(); }, { rootMargin: '0px 0px -20% 0px' }).observe($('#structure .pair'));

  /* Turkish | English */
  var cmp = $('#cmp'), rng = $('input', cmp);
  function setX() { cmp.style.setProperty('--x', rng.value + '%'); }
  rng.addEventListener('input', setX); setX();

  /* link map: one guide at a time */
  function focusG(g) {
    map.classList.toggle('on', g !== null); $$('.hit', map).forEach(function (e) { e.classList.remove('hit'); }); if (g === null) return;
    $('.gd[data-g="' + g + '"]', map).classList.add('hit');
    $$('.ln[data-g="' + g + '"]', map).forEach(function (l) { l.classList.add('hit'); var t = l.dataset.t, n = t[0] === 'g' ? $('.gd[data-g="' + t.slice(1) + '"]', map) : $('.sv[data-t="' + t + '"]', map); n.classList.add('hit'); });
  }
  $$('.gd', map).forEach(function (g) { ['pointerenter', 'focus', 'click'].forEach(function (e) { g.addEventListener(e, function () { focusG(g.dataset.g); }); }); ['pointerleave', 'blur'].forEach(function (e) { g.addEventListener(e, function () { focusG(null); }); }); });

  if (!anim) { $$('img[loading]').forEach(function (i) { i.loading = 'eager'; }); $$('video').forEach(function (v) { v.pause(); }); steps.forEach(function (s) { s.classList.add('on'); }); }
})();
