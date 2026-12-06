(function () {
  'use strict';
  var root = document.documentElement;
  root.className += ' js';

  document.addEventListener('DOMContentLoaded', function () {
    /* booking calendar: loaded on the page only when the visitor asks for it */
    var slot = document.getElementById('book-inline');
    var calHref = slot ? slot.getAttribute('data-cal').split('?')[0] : '';
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
      if (!slot || a.getAttribute('href') !== calHref) { return; }
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (!slot.firstChild) {
          var f = document.createElement('iframe');
          f.src = slot.getAttribute('data-cal');
          f.title = slot.getAttribute('data-title');
          f.loading = 'lazy';
          slot.appendChild(f);
        }
        slot.hidden = false;
        slot.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    /* mobile menu */
    var btn = document.getElementById('nav-toggle');
    var nav = document.getElementById('site-nav');
    if (btn && nav) {
      btn.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && nav.classList.contains('open')) {
          nav.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
          btn.focus();
        }
      });
    }

    /* header gets a hairline once the page scrolls */
    var head = document.querySelector('.site-head');
    function onScroll() { if (head) { head.classList.toggle('stuck', window.scrollY > 8); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* sections fade up as they come into view */
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      Array.prototype.forEach.call(document.querySelectorAll('main section > .wrap, .hero-aside'), function (el) {
        if (el.getBoundingClientRect().top > window.innerHeight * 0.9) { el.classList.add('rv'); io.observe(el); }
      });
    }

    /* quote cost calculator: arithmetic on the visitor's own inputs only */
    var form = document.getElementById('calc-form');
    if (!form) { return; }
    var ids = ['enq', 'mins', 'rate', 'weeks'];
    var dash = '–';
    function num(id) {
      var v = document.getElementById(id).value;
      if (v === '' || isNaN(Number(v)) || Number(v) < 0) { return null; }
      return Number(v);
    }
    function fmt(n, d) {
      return n.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
    }
    function update() {
      var e = num('enq'), m = num('mins'), r = num('rate'), w = num('weeks');
      var hw = (e !== null && m !== null) ? (e * m) / 60 : null;
      var hy = (hw !== null && w !== null) ? hw * w : null;
      var cy = (hy !== null && r !== null) ? hy * r : null;
      document.getElementById('out-hw').textContent = hw === null ? dash : fmt(hw, 1);
      document.getElementById('out-hy').textContent = hy === null ? dash : fmt(hy, 1);
      document.getElementById('out-cy').textContent = cy === null ? dash : '£' + fmt(cy, 2);
    }
    ids.forEach(function (id) {
      document.getElementById(id).addEventListener('input', update);
    });
    form.addEventListener('submit', function (ev) { ev.preventDefault(); update(); });
    update();
  });
})();
