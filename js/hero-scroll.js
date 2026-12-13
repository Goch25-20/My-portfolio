/* Home hero: as the page scrolls, the video stretches upward
   and the words rise after it, trailing slightly behind. */
(function () {
  var hero = document.querySelector('.c-hero');
  if (!hero) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var media = hero.querySelectorAll('.c-hero__video, .c-hero__poster-fallback');
  var overlay = hero.querySelector('.c-hero__overlay');
  var content = hero.querySelector('.c-hero__content');
  var target = 0, text = 0, ticking = false;

  hero.classList.add('c-hero--scroll');

  function progress() {
    var h = hero.offsetHeight || 1;
    return Math.min(Math.max(window.scrollY / h, 0), 1);
  }

  function paint() {
    var p = target;
    /* video: grows from its bottom edge, so it reaches upward */
    var s = 1 + p * 0.28;
    for (var i = 0; i < media.length; i++) {
      media[i].style.transform = 'translate3d(0,' + (-p * 12) + '%,0) scale(' + s + ')';
    }
    if (overlay) overlay.style.backgroundColor = 'rgba(29,29,31,' + (0.72 + p * 0.2).toFixed(3) + ')';

    /* words: follow the video up with a soft lag */
    text += (p - text) * 0.14;
    if (Math.abs(p - text) < 0.0005) text = p;
    if (content) {
      content.style.transform = 'translate3d(0,' + (-text * 38).toFixed(2) + 'vh,0) scale(' + (1 - text * 0.08).toFixed(4) + ')';
      content.style.opacity = String(Math.max(1 - text * 1.3, 0).toFixed(3));
    }

    if (text !== p) requestAnimationFrame(paint);
    else ticking = false;
  }

  function onScroll() {
    target = progress();
    if (!ticking) { ticking = true; requestAnimationFrame(paint); }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
