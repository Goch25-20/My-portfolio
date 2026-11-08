/* ============================================================
   MAIN.JS — SPA navigation + mobile menu + accessibility
   Hash-based routing: each section gets its own URL hash.
   Home (#hero or empty) shows hero + home-cards + footer.
   All other hashes show only that section.
============================================================ */
(function () {
  'use strict';

  /* ── Section IDs in order ── */
  var SECTIONS = ['hero', 'about', 'work', 'journey', 'skills', 'education', 'certifications', 'contact'];

  /* ── Elements ── */
  var allSections   = [];   /* filled on DOMContentLoaded */
  var homeCards     = null;
  var impactBand    = null;
  var whatIDo       = null;
  var howIWork      = null;
  var footer        = null;
  var menuBtn       = document.getElementById('menu-btn');
  var mainNav       = document.getElementById('main-nav');
  var navLinks      = [];
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Mobile menu ── */
  function closeMenu() {
    if (!mainNav) return;
    mainNav.classList.remove('open');
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'Open navigation menu');
    }
  }
  function openMenu() {
    if (!mainNav) return;
    mainNav.classList.add('open');
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', 'true');
      menuBtn.setAttribute('aria-label', 'Close navigation menu');
    }
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      mainNav.classList.contains('open') ? closeMenu() : openMenu();
    });
  }
  if (mainNav) {
    mainNav.querySelectorAll('.nav-link').forEach(function (l) {
      l.addEventListener('click', closeMenu);
    });
  }
  document.addEventListener('click', function (e) {
    var hdr = document.getElementById('site-header');
    if (hdr && !hdr.contains(e.target)) closeMenu();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeMenu(); if (menuBtn) menuBtn.focus(); }
  });

  /* ── Routing ── */
  function getHash() {
    var h = window.location.hash.replace('#', '').trim();
    return h || 'hero';
  }

  function isHome(hash) {
    return hash === 'hero' || hash === '' || hash === 'home';
  }

  function showSection(targetId) {
    var isHomePage = isHome(targetId);

    /* Show/hide every section */
    allSections.forEach(function (sec) {
      var id = sec.getAttribute('id');
      if (!id) return;

      if (isHomePage) {
        /* Home: show hero + home-cards + impact band + what I do + how I work. Hide the rest. */
        if (id === 'hero') {
          sec.removeAttribute('hidden');
          sec.classList.remove('section-hidden');
        } else {
          sec.setAttribute('hidden', '');
          sec.classList.add('section-hidden');
        }
      } else {
        /* Section view: show only the target section */
        if (id === targetId) {
          sec.removeAttribute('hidden');
          sec.classList.remove('section-hidden');
          if (!reducedMotion) {
            sec.classList.remove('section-enter');
            /* Force reflow so animation restarts */
            void sec.offsetWidth;
            sec.classList.add('section-enter');
          }
        } else {
          sec.setAttribute('hidden', '');
          sec.classList.add('section-hidden');
        }
      }
    });

    /* Show/hide the home-cards panel */
    if (homeCards) {
      if (isHomePage) {
        homeCards.removeAttribute('hidden');
      } else {
        homeCards.setAttribute('hidden', '');
      }
    }

    /* Show/hide impact band, what-I-do, how-I-work (home only) */
    [impactBand, whatIDo, howIWork].forEach(function (el) {
      if (!el) return;
      if (isHomePage) {
        el.removeAttribute('hidden');
      } else {
        el.setAttribute('hidden', '');
      }
    });

    /* Footer: always visible */
    if (footer) footer.removeAttribute('hidden');

    /* Highlight active nav link */
    navLinks.forEach(function (link) {
      var href = (link.getAttribute('href') || '').replace('#', '');
      link.classList.toggle('active', href === targetId || (isHomePage && href === 'hero'));
    });

    /* Scroll to top when switching sections */
    window.scrollTo(0, 0);
  }

  function navigate(hash) {
    /* Validate — only known section IDs + hero */
    var valid = SECTIONS.indexOf(hash) !== -1 || isHome(hash);
    var target = valid ? hash : 'hero';
    showSection(target);
  }

  /* ── Intercept all internal hash links ── */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var href = link.getAttribute('href');
    if (!href || href === '#') return;
    var hash = href.replace('#', '');
    /* Only intercept known section hashes */
    if (SECTIONS.indexOf(hash) === -1 && !isHome(hash)) return;
    e.preventDefault();
    history.pushState(null, '', '#' + hash);
    navigate(hash);
    closeMenu();
  });

  /* ── Browser back/forward ── */
  window.addEventListener('popstate', function () {
    navigate(getHash());
  });

  /* ── Init on DOM ready ── */
  document.addEventListener('DOMContentLoaded', function () {
    /* Gather all top-level sections */
    allSections = Array.from(document.querySelectorAll('main > section'));

    homeCards = document.getElementById('home-cards');
    footer    = document.querySelector('.site-footer');
    navLinks  = Array.from(document.querySelectorAll('.nav-link'));

    /* Find impact band, what-I-do, how-I-work by their landmarks */
    allSections.forEach(function (sec) {
      if (sec.classList.contains('impact'))        impactBand = sec;
      if (!sec.id && sec.querySelector('.do-grid')) whatIDo    = sec;
      if (!sec.id && sec.querySelector('.how-grid')) howIWork  = sec;
    });

    /* Initial render */
    navigate(getHash());
  });

}());
