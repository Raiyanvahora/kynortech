/* ===================================================================
   KyNor Tech — Script
   Vanilla JS, no dependencies.
   =================================================================== */
(function () {
  'use strict';

  /* ── DOM refs ──────────────────────────────────────────────────── */
  var header  = document.getElementById('header');
  var burger  = document.getElementById('burger');
  var nav     = document.getElementById('nav');
  var form    = document.getElementById('quoteForm');
  var toast   = document.getElementById('toast');
  var toastTx = document.getElementById('toastMsg');

  /* ── Mobile overlay ────────────────────────────────────────────── */
  var overlay = document.createElement('div');
  overlay.className = 'mob-overlay';
  document.body.appendChild(overlay);

  /* ── Sticky header ─────────────────────────────────────────────── */
  function onScroll() {
    header.classList.toggle('hdr--scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Mobile menu ───────────────────────────────────────────────── */
  function openMenu() {
    nav.classList.add('open');
    burger.classList.add('open');
    burger.setAttribute('aria-expanded', 'true');
    overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    nav.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    overlay.classList.remove('show');
    document.body.style.overflow = '';
  }

  burger.addEventListener('click', function () {
    nav.classList.contains('open') ? closeMenu() : openMenu();
  });
  overlay.addEventListener('click', closeMenu);

  document.querySelectorAll('.hdr__link').forEach(function (l) {
    l.addEventListener('click', closeMenu);
  });

  /* ── Active nav on scroll ──────────────────────────────────────── */
  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.hdr__link');

  function activeNav() {
    var y = window.scrollY + 100;
    sections.forEach(function (s) {
      var top = s.offsetTop;
      var h = s.offsetHeight;
      var id = s.getAttribute('id');
      navLinks.forEach(function (l) {
        if (l.getAttribute('href') === '#' + id) {
          l.classList.toggle('active', y >= top && y < top + h);
        }
      });
    });
  }
  window.addEventListener('scroll', activeNav, { passive: true });

  /* ── Material selector tabs ────────────────────────────────────── */
  var tabs   = document.querySelectorAll('.mat-tab');
  var panels = document.querySelectorAll('.mat-panel');

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var idx = parseInt(this.dataset.index, 10);

      tabs.forEach(function (t) {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      this.classList.add('active');
      this.setAttribute('aria-selected', 'true');

      panels.forEach(function (p, i) {
        if (i === idx) {
          p.classList.add('active');
          p.removeAttribute('hidden');
        } else {
          p.classList.remove('active');
          p.setAttribute('hidden', '');
        }
      });
    });
  });

  /* ── Before-you-call checklist ──────────────────────────────────── */
  var checks   = document.querySelectorAll('.check-item__input');
  var fill     = document.getElementById('checkFill');
  var status   = document.getElementById('checkStatus');
  var total    = checks.length;

  function updateChecklist() {
    var done = 0;
    checks.forEach(function (c) { if (c.checked) done++; });
    fill.style.width = (done / total * 100) + '%';
    status.textContent = done + ' / ' + total + ' ready';
  }

  checks.forEach(function (c) {
    c.addEventListener('change', updateChecklist);
  });

  /* ── Hero counter animation ────────────────────────────────────── */
  function animateCounter(el) {
    var target = parseInt(el.dataset.count, 10);
    var dur = 1200;
    var start = null;

    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / dur, 1);
      // ease-out cubic
      var ease = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * ease);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var counterObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.querySelectorAll('[data-count]').forEach(animateCounter);
        counterObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });

  var heroStats = document.querySelector('.hero__stats');
  if (heroStats) counterObserver.observe(heroStats);

  /* ── Scroll reveal ─────────────────────────────────────────────── */
  var revealEls = document.querySelectorAll(
    '.reason, .work__item, .contact__card, .quote__form, .quote__left, .hero__visual'
  );

  revealEls.forEach(function (el) { el.classList.add('reveal'); });

  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });

  revealEls.forEach(function (el) { revealObs.observe(el); });

  /* ── Lightbox ──────────────────────────────────────────────────── */
  var lb     = document.getElementById('lightbox');
  var lbImg  = document.getElementById('lbImg');
  var lbCap  = document.getElementById('lbCap');
  var items  = document.querySelectorAll('.work__item');
  var curIdx = 0;

  function imgData(item) {
    var img = item.querySelector('img');
    return img ? { src: img.src, alt: img.alt || '' } : null;
  }

  function openLB(i) {
    var d = imgData(items[i]);
    if (!d) return; // no real image yet
    curIdx = i;
    lbImg.src = d.src;
    lbImg.alt = d.alt;
    lbCap.textContent = d.alt;
    lb.removeAttribute('hidden');
    void lb.offsetHeight;
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLB() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(function () { lb.setAttribute('hidden', ''); lbImg.src = ''; }, 300);
  }

  function stepLB(dir) {
    var start = curIdx;
    do {
      curIdx = (curIdx + dir + items.length) % items.length;
      var d = imgData(items[curIdx]);
      if (d) { lbImg.src = d.src; lbImg.alt = d.alt; lbCap.textContent = d.alt; return; }
    } while (curIdx !== start);
  }

  items.forEach(function (item, i) {
    item.addEventListener('click', function () { openLB(i); });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLB(i); }
    });
  });

  document.getElementById('lbClose').addEventListener('click', closeLB);
  document.getElementById('lbNext').addEventListener('click', function () { stepLB(1); });
  document.getElementById('lbPrev').addEventListener('click', function () { stepLB(-1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLB(); });

  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowRight') stepLB(1);
    if (e.key === 'ArrowLeft') stepLB(-1);
  });

  /* ── Quote form validation ─────────────────────────────────────── */
  function showErr(id, msg) {
    var inp = document.getElementById(id);
    var err = document.getElementById(id + 'Err');
    inp.classList.add('err');
    err.textContent = msg;
  }

  function clearErr(id) {
    var inp = document.getElementById(id);
    var err = document.getElementById(id + 'Err');
    inp.classList.remove('err');
    err.textContent = '';
  }

  ['fName', 'fPhone', 'fCity', 'fService'].forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('input', function () { clearErr(id); });
    el.addEventListener('change', function () { clearErr(id); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;

    var name = document.getElementById('fName').value.trim();
    if (!name) { showErr('fName', 'Enter your name.'); ok = false; }
    else if (name.length < 2) { showErr('fName', 'Name too short.'); ok = false; }
    else clearErr('fName');

    var phone = document.getElementById('fPhone').value.trim();
    var phoneRe = /^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/;
    if (!phone) { showErr('fPhone', 'Enter your phone number.'); ok = false; }
    else if (!phoneRe.test(phone.replace(/\s/g, ''))) { showErr('fPhone', 'Enter a valid Indian number.'); ok = false; }
    else clearErr('fPhone');

    var city = document.getElementById('fCity').value.trim();
    if (!city) { showErr('fCity', 'Enter your city / area.'); ok = false; }
    else clearErr('fCity');

    var svc = document.getElementById('fService').value;
    if (!svc) { showErr('fService', 'Select a service.'); ok = false; }
    else clearErr('fService');

    if (!ok) return;

    showToast('Thank you! We\'ll contact you within 24 hours.');
    form.reset();
  });

  /* ── Toast ─────────────────────────────────────────────────────── */
  var toastTimer = null;

  function showToast(msg) {
    toastTx.textContent = msg;
    toast.removeAttribute('hidden');
    void toast.offsetHeight;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
      setTimeout(function () { toast.setAttribute('hidden', ''); }, 350);
    }, 4000);
  }

  /* ── Smooth scroll (fallback + offset) ─────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var href = this.getAttribute('href');
      if (href === '#') return;
      var target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      var hdrH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 64;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - hdrH - 24, behavior: 'smooth' });
    });
  });

})();
