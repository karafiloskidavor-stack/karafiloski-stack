/* davorkarafiloski.com, site-wide behaviour layer (Dec 2026)
   1. Top bar: glass look and a one-row phone header with a menu panel.
   2. Checklist lead forms: store the email via /api/lead, then start the download.
   Both are delegated, so they keep working if a page re-renders. */
(function () {
  if (window.__dkV2) return;
  window.__dkV2 = true;

  function closeMenu(nav) {
    nav.classList.remove('nav-open');
    var b = nav.querySelector('.nav-menu');
    if (b) { b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Open menu'); }
  }

  function enhanceNav() {
    var t = document.getElementById('theme-toggle');
    if (!t) return false;
    var links = t.parentElement, bar = links && links.parentElement, nav = bar && bar.parentElement;
    if (!nav) return false;
    if (!nav.classList.contains('nav-glass')) nav.classList.add('nav-glass');
    if (!bar.classList.contains('nav-bar')) bar.classList.add('nav-bar');
    if (!links.classList.contains('nav-links')) links.classList.add('nav-links');
    if (bar.querySelector('.nav-menu')) return true; // the homepage builds its own
    var cta = links.querySelector('[data-book="nav"]');
    if (cta && !bar.querySelector('.nav-cta-m')) {
      var c = cta.cloneNode(true);
      c.classList.add('nav-cta-m');
      c.removeAttribute('data-book');
      bar.appendChild(c);
    }
    var m = document.createElement('button');
    m.type = 'button'; m.className = 'nav-menu';
    m.setAttribute('aria-label', 'Open menu'); m.setAttribute('aria-expanded', 'false');
    m.innerHTML = '<span></span><span></span>';
    bar.appendChild(m);
    return true;
  }

  // retry until the page has rendered, then keep it in place if the page re-renders
  var tries = 0;
  (function boot() {
    if (!enhanceNav() && tries++ < 60) { setTimeout(boot, 100); return; }
    if ('MutationObserver' in window) {
      var pending = false;
      new MutationObserver(function () {
        if (pending) return; pending = true;
        setTimeout(function () { pending = false; enhanceNav(); }, 200);
      }).observe(document.body, { childList: true, subtree: true });
    }
  })();

  if (!window.__dkMenuBound) {
    window.__dkMenuBound = true;
    document.addEventListener('click', function (e) {
      var t = e.target; if (!t || !t.closest) return;
      var nav = document.querySelector('.nav-glass'); if (!nav) return;
      var btn = t.closest('.nav-menu');
      if (btn) {
        var open = !nav.classList.contains('nav-open');
        nav.classList.toggle('nav-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        return;
      }
      if (nav.classList.contains('nav-open') && (t.closest('.nav-links a') || !t.closest('.nav-glass'))) closeMenu(nav);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var nav = document.querySelector('.nav-glass.nav-open'); if (nav) closeMenu(nav);
    });
  }

  if (!window.__dkLeadBound) {
    window.__dkLeadBound = true;
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    document.addEventListener('submit', function (e) {
      var f = e.target;
      if (!f || !f.matches || !f.matches('form[data-lead]')) return;
      e.preventDefault();
      var card = f.closest('.lead-card, .lead-box') || f.parentElement;
      var inp = f.querySelector('input[type=email]');
      var msg = card.querySelector('.lead-msg');
      var btn = f.querySelector('button');
      var email = (inp && inp.value || '').trim();
      if (!EMAIL.test(email)) {
        if (inp) { inp.setAttribute('aria-invalid', 'true'); inp.focus(); }
        if (msg) msg.textContent = 'That email doesn’t look right. Check it and try again.';
        return;
      }
      if (inp) inp.removeAttribute('aria-invalid');
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      var hp = f.querySelector('.lead-hp');
      var file = f.getAttribute('data-file');
      function done() {
        card.classList.add('lead-done');
        if (msg) {
          msg.innerHTML = '';
          msg.appendChild(document.createTextNode('Thanks. Your download has started. '));
          var a = document.createElement('a');
          a.href = file; a.setAttribute('download', ''); a.textContent = 'Download it again';
          a.style.cssText = 'color:oklch(0.50 0.17 255);font-weight:700';
          msg.appendChild(a);
        }
        var d = document.createElement('a');
        d.href = file; d.setAttribute('download', '');
        document.body.appendChild(d); d.click(); d.remove();
        if (window.gtag) { try { window.gtag('event', 'generate_lead', { method: f.getAttribute('data-lead') }); } catch (x) {} }
      }
      var ctl = ('AbortController' in window) ? new AbortController() : null;
      var tm = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (x) {} }, 5000);
      fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, company: hp ? hp.value : '', source: f.getAttribute('data-lead'), page: location.pathname }),
        signal: ctl ? ctl.signal : undefined
      }).catch(function () { return null; }).then(function () { clearTimeout(tm); done(); });
    });
  }
})();
