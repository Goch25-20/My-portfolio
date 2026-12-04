/* Experience page: the pinned photo swings from its pin when it comes
   into view, then settles. Hovering or tapping sets it off again. */
(function () {
  var photo = document.querySelector('.xr-me');
  if (!photo || !photo.animate || !('IntersectionObserver' in window)) return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var rest = 2;
  var angles = [0, 1, -0.82, 0.62, -0.45, 0.3, -0.18, 0.08, 0];
  var running = null;

  function swing() {
    if (still.matches || (running && running.playState === 'running')) return;
    var reach = window.innerWidth < 821 ? 3.5 : 7;
    running = photo.animate(
      angles.map(function (a) {
        return { transform: 'rotate(' + (rest + a * reach) + 'deg)', easing: 'ease-in-out' };
      }),
      { duration: 4900 }
    );
  }

  var seen = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) { seen.disconnect(); swing(); }
  }, { threshold: 0.4 });
  seen.observe(photo);
  photo.addEventListener('pointerenter', swing);
  photo.addEventListener('click', swing);
})();
