(function () {
  'use strict';
  var root = document.documentElement;
  root.className += ' js';

  document.addEventListener('DOMContentLoaded', function () {
    /* buttons that lead to the enquiry form scroll to it when it is on this page */
    var startEl = document.getElementById('start');
    Array.prototype.forEach.call(document.querySelectorAll('a[href="/#start"]'), function (a) {
      if (!startEl) { return; }
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        startEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        var first = startEl.querySelector('input');
        if (first) { setTimeout(function () { first.focus({ preventScroll: true }); }, 500); }
      });
    });

    /* arriving from another page with #start in the address: go to the form */
    if (startEl && location.hash === '#start') {
      window.addEventListener('load', function () {
        setTimeout(function () { startEl.scrollIntoView({ block: 'start', behavior: 'instant' }); }, 60);
      });
    }

    /* enquiry form */
    var lead= document.getElementById('lead-form');
    if (lead) {
      var err = lead.querySelector('.lead-err');
      var showErr = function (msg) { err.textContent = msg; err.hidden = false; };
      lead.addEventListener('submit', function (ev) {
        ev.preventDefault();
        err.hidden = true;
        if (lead.elements.website.value) { return; }
        if (!lead.checkValidity()) {
          showErr('Please fill in the fields marked with a star, with a valid email address.');
          var bad = lead.querySelector(':invalid');
          if (bad) { bad.focus(); }
          return;
        }
        var data = new URLSearchParams();
        Array.prototype.forEach.call(lead.elements, function (el) {
          if (el.name && el.name !== 'website') { data.append(el.name, el.value); }
        });
        var send = lead.querySelector('button[type="submit"]');
        send.disabled = true;
        send.textContent = 'Sending';
        fetch(lead.getAttribute('data-endpoint'), { method: 'POST', mode: 'no-cors', body: data })
          .then(function () {
            lead.querySelector('.lead-head').hidden = true;
            lead.querySelector('.lead-body').hidden = true;
            lead.querySelector('.lead-done').hidden = false;
            lead.scrollIntoView({ behavior: 'smooth', block: 'center' });
          })
          .catch(function () {
            send.disabled = false;
            send.textContent = 'Send';
            showErr('That did not send. Please try again, or email us instead.');
          });
      });
    }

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
