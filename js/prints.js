/* Project pictures: each settles into place once, when it scrolls into view.
   Without JavaScript, or with reduced motion, they are simply there. */
(function () {
  'use strict';
  var scenes = document.querySelectorAll('.scene');
  if (!scenes.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.remove('scene--wait');
      e.target.classList.add('scene--play');
      seen.unobserve(e.target);
    });
  }, { threshold: 0.3 });
  scenes.forEach(function (s) { s.classList.add('scene--wait'); seen.observe(s); });
}());
