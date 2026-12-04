/* ============================================================
   NAV.JS — Mobile menu + active link highlight
============================================================ */
(function () {
  'use strict';

  /* Mobile menu */
  var btn = document.getElementById('menu-btn');
  var nav = document.getElementById('main-nav');
  if (!btn || !nav) return;

  function closeMenu() {
    nav.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Open navigation menu');
  }
  function openMenu() {
    nav.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-label', 'Close navigation menu');
  }

  btn.addEventListener('click', function () {
    nav.classList.contains('open') ? closeMenu() : openMenu();
  });
  nav.querySelectorAll('a.nav-link, .nav-dd-link').forEach(function (l) {
    l.addEventListener('click', closeMenu);
  });

  /* Experience dropdown: click to show Experience, Achievements & Certifications and CV */
  var dds = nav.querySelectorAll('.nav-dd');
  function closeDropdowns(except) {
    dds.forEach(function (dd) {
      if (dd === except) return;
      dd.classList.remove('open');
      var b = dd.querySelector('.nav-dd-btn');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  dds.forEach(function (dd) {
    var b = dd.querySelector('.nav-dd-btn');
    if (!b) return;
    b.addEventListener('click', function () {
      var willOpen = !dd.classList.contains('open');
      closeDropdowns(dd);
      dd.classList.toggle('open', willOpen);
      b.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
    dd.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !dd.contains(e.relatedTarget)) closeDropdowns();
    });
  });

  document.addEventListener('click', function (e) {
    var hdr = document.getElementById('site-header');
    if (hdr && !hdr.contains(e.target)) closeMenu();
    if (!e.target.closest || !e.target.closest('.nav-dd')) closeDropdowns();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openDd = nav.querySelector('.nav-dd.open');
    if (openDd) { closeDropdowns(); openDd.querySelector('.nav-dd-btn').focus(); return; }
    closeMenu(); btn.focus();
  });

  /* Active nav link — match current page path */
  var path = window.location.pathname.replace(/\/$/, '') || '/';
  document.querySelectorAll('a.nav-link').forEach(function (link) {
    var href = (link.getAttribute('href') || '').replace(/\/$/, '') || '/';
    /* Exact match, or path starts with href (for sub-pages) */
    if (path === href || (href !== '/' && path.startsWith(href))) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
  /* Dropdown items: mark the page, and light up the Experience button */
  document.querySelectorAll('.nav-dd-link').forEach(function (link) {
    var href = (link.getAttribute('href') || '').replace(/\/$/, '');
    if (href && (path === href || path.startsWith(href + '/'))) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
      var dd = link.closest('.nav-dd');
      var b = dd && dd.querySelector('.nav-dd-btn');
      if (b) b.classList.add('active');
    }
  });

  /* Subscribe form */
  var form = document.getElementById('subscribe-form');
  var msg  = document.getElementById('sub-success');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.querySelector('#sub-email');
      if (!email || !email.value || !email.validity.valid) { if (email) email.focus(); return; }
      if (msg) { msg.style.display = 'block'; }
      form.reset();
      setTimeout(function () { if (msg) msg.style.display = 'none'; }, 6000);
    });
  }

  /* Contact form — async Formspree submission */
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var successMsg = document.getElementById('cf-success');
      var errorMsg   = document.getElementById('cf-error');
      var submitBtn  = contactForm.querySelector('.cf-btn');
      if (successMsg) successMsg.style.display = 'none';
      if (errorMsg)   errorMsg.style.display   = 'none';

      /* Basic client-side validation */
      var nameField    = contactForm.querySelector('#cf-name');
      var emailField   = contactForm.querySelector('#cf-email');
      var messageField = contactForm.querySelector('#cf-message');
      if (nameField && !nameField.value.trim())      { nameField.focus();    return; }
      if (emailField && !emailField.validity.valid)  { emailField.focus();   return; }
      if (messageField && !messageField.value.trim()) { messageField.focus(); return; }

      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }

      fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { 'Accept': 'application/json' }
      }).then(function (res) {
        if (res.ok) {
          if (successMsg) successMsg.style.display = 'block';
          contactForm.reset();
        } else {
          if (errorMsg) errorMsg.style.display = 'block';
        }
      }).catch(function () {
        if (errorMsg) errorMsg.style.display = 'block';
      }).finally(function () {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg> Send message'; }
      });
    });
  }
}());

/* ============================================================
   STATS BAND COUNT-UP
   - Runs only on pages that have [data-count] elements.
   - Starts when the band enters the viewport (IntersectionObserver).
   - Respects prefers-reduced-motion: shows final value immediately.
   - Runs once per page load; observer disconnects after firing.
============================================================ */
(function () {
  'use strict';

  var targets = document.querySelectorAll('.stats-band__num[data-count]');
  if (!targets.length) return;

  var DURATION = 1500; /* ms */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Ease-out cubic: starts fast, decelerates to the end */
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  /* Animate a single element from 0 to its target value */
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var start  = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var elapsed  = timestamp - start;
      var progress = Math.min(elapsed / DURATION, 1);
      var value    = Math.round(easeOutCubic(progress) * target);

      el.textContent = value + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        /* Guarantee the final value is exact */
        el.textContent = target + suffix;
      }
    }

    requestAnimationFrame(step);
  }

  /* If reduced motion is on, leave the HTML values as-is and exit */
  if (reduceMotion) return;

  /* Use IntersectionObserver to trigger only when band is visible */
  if (!('IntersectionObserver' in window)) {
    /* Fallback for very old browsers: animate immediately */
    targets.forEach(animateCount);
    return;
  }

  var observer = new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      /* Band is in view — animate all targets and stop observing */
      targets.forEach(animateCount);
      obs.disconnect();
    });
  }, { threshold: 0.25 });

  /* Observe the parent stats-band container */
  var band = document.querySelector('.stats-band');
  if (band) observer.observe(band);

}());

/* ============================================================
   QUOTE CARD — NAME SLIP SWING ON SCROLL
   Adds .pq-card--flipped once when the card enters the viewport.
   The CSS @keyframes pqSlip then swings the name slip once.
   Respects prefers-reduced-motion — no swing if motion is off.
============================================================ */
(function () {
  'use strict';

  var card = document.querySelector('.pq-card');
  if (!card) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  if (!('IntersectionObserver' in window)) return;

  var observer = new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      card.classList.add('pq-card--flipped');
      obs.disconnect();   /* fire only once */
    });
  }, { threshold: 0.3 });

  observer.observe(card);
}());
