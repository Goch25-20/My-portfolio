/* About page: the hero photo scrolls slower than the page, and the
   words slower still, so the torn edge of the next section slides up over them. */
(function () {
  var hero = document.querySelector('.ah');
  if (!hero) return;
  var photo = hero.querySelector('.ah-photo');
  var mid = hero.querySelector('.ah-mid');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var waiting = false;

  function move() {
    waiting = false;
    var y = still.matches ? 0 : Math.min(Math.max(window.scrollY, 0), hero.offsetTop + hero.offsetHeight);
    photo.style.transform = y ? 'translate3d(0,' + (y * 0.35).toFixed(1) + 'px,0)' : '';
    mid.style.transform = y ? 'translate3d(0,' + (y * 0.5).toFixed(1) + 'px,0)' : '';
  }
  function ask() {
    if (!waiting) { waiting = true; requestAnimationFrame(move); }
  }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  move();
})();
