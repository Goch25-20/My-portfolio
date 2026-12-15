/* Home page scroll motion.
   Headings rise out of a mask, text fades up, cards drop in and settle
   one after another, photos wipe open, the CV letters pop onto the page,
   and a thin red line at the top tracks how far down the page you are.
   Everything plays once. Without JS, or with reduced motion, nothing is hidden. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var main = document.querySelector('main');
  if (!main) return;

  function tag(sel, kind, step, cap) {
    main.querySelectorAll(sel).forEach(function (el) {
      if (el.closest('.c-hero') || el.hasAttribute('data-rv')) return;
      el.setAttribute('data-rv', kind);
      if (step) {
        var i = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.setProperty('--rv-d', Math.min(i, cap || 8) * step + 'ms');
      }
    });
  }

  /* headings */
  tag('.ht-title, .sk-heading, .speaking-heading, .pq-habits-title', 'mask');
  /* small labels, intros, body copy, links */
  tag('.section-label, .ht-intro, .ht-about__lead, .ht-about__bio, .ht-more, .sk-sub, .speaking-body, .speaking-cta, .ht-talk__btns, .pq-card, .cv-strip, .stats-band__item', 'up');
  main.querySelectorAll('.stats-band__item').forEach(function (el, i) { el.style.setProperty('--rv-d', i * 90 + 'ms'); });
  /* cards: drop in and settle, one after another */
  tag('.ht-do > li, .ht-exp > li, .ht-proj > li, .ht-imp > li, .ht-ach > li, .pq-habit', 'card', 110, 6);
  /* pictures */
  tag('.ht-about__photo, .speaking-frame', 'wipe');
  /* MY FULL CV: letters pop on one by one */
  main.querySelectorAll('.cv-tile').forEach(function (el, i) {
    el.setAttribute('data-rv', 'pop');
    el.style.setProperty('--rv-d', i * 70 + 'ms');
  });

  document.documentElement.classList.add('motion');

  /* Masked items are clipped to nothing at first, and the browser treats a
     fully clipped box as out of view, so those are watched through their parent. */
  var groups = new Map();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      (groups.get(e.target) || []).forEach(function (el) { el.classList.add('rv-in'); });
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  main.querySelectorAll('[data-rv]').forEach(function (el) {
    var k = el.getAttribute('data-rv');
    var target = (k === 'mask' || k === 'wipe') ? el.parentNode : el;
    if (!groups.has(target)) { groups.set(target, []); io.observe(target); }
    groups.get(target).push(el);
  });

  /* reading progress line */
  var meter = document.createElement('div');
  meter.className = 'scroll-meter';
  meter.setAttribute('aria-hidden', 'true');
  document.body.appendChild(meter);
  var busy = false;
  function update() {
    busy = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    meter.style.transform = 'scaleX(' + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ')';
  }
  window.addEventListener('scroll', function () { if (!busy) { busy = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();
