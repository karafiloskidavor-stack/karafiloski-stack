/* site-fx.js - scroll reveal, count-up stats, ribbon dismiss, intent mini-widget */
(function () {
  'use strict';

  /* redirect pages.dev mirror -> primary domain */
  if (location.hostname === 'davorkarafiloski.pages.dev') {
    location.replace('https://davorkarafiloski.com' + location.pathname + location.search + location.hash);
  }


  function onReady(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function init() {
    var root = document.querySelector('[data-screen-label]');
    if (!root) { setTimeout(init, 120); return; }
    if (window.__dkFx) return;
    window.__dkFx = true;

    /* ---- scroll reveal ---- */
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var sections = Array.prototype.slice.call(root.children);
      var targets = [];
      sections.forEach(function (sec, i) {
        if (i < 3) return; // ribbon, nav, hero handle themselves
        targets.push(sec);
      });
      var pending = [];
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var el = e.target;
          io.unobserve(el);
          el.style.opacity = '1';
          el.style.transform = 'none';
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      targets.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.9) return; // already visible on load - don't blink
        el.style.opacity = '0';
        el.style.transform = 'translateY(26px)';
        el.style.transition = 'opacity .7s ease, transform .7s cubic-bezier(.16,1,.3,1)';
        io.observe(el);
      });
    }

    /* ---- count-up stats ---- */
    var counters = document.querySelectorAll('[data-count]');
    if (counters.length && 'IntersectionObserver' in window) {
      var fmt = function (n, dec) {
        var s = n.toFixed(dec);
        var parts = s.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return parts.join('.');
      };
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          cio.unobserve(e.target);
          var el = e.target;
          var target = parseFloat(el.getAttribute('data-count'));
          var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
          var pre = el.getAttribute('data-prefix') || '';
          var suf = el.getAttribute('data-suffix') || '';
          var dur = 1300, t0 = null;
          function step(ts) {
            if (!t0) t0 = ts;
            var p = Math.min(1, (ts - t0) / dur);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = pre + fmt(target * eased, dec) + suf;
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { cio.observe(el); });
    }

    /* ---- ribbon dismiss ---- */
    var close = document.getElementById('ribbon-close');
    if (close) {
      close.addEventListener('click', function () {
        var ribbon = close.closest('[data-ribbon]');
        if (ribbon) ribbon.style.display = 'none';
      });
    }

    /* intent sorter machine lives outside init() - see delegated block below */

    /* ---- SERP climb demo ---- */
    var serp = document.getElementById('serp-demo');
    if (serp && 'IntersectionObserver' in window) {
      var slots = [0, 38, 76, 114];
      var others = ['c1', 'c2', 'c3'].map(function (id) { return serp.querySelector('[data-serp="' + id + '"]'); });
      var you = serp.querySelector('[data-serp="you"]');
      var rankEl = document.getElementById('serp-rank');
      var capEl = document.getElementById('serp-caption');
      var pos = 3;
      var place = function () {
        var slotIdx = 0;
        for (var i = 0; i < 4; i++) {
          if (i === pos) { you.style.top = slots[i] + 'px'; }
          else { others[slotIdx].style.top = slots[i] + 'px'; slotIdx++; }
        }
        if (rankEl) rankEl.textContent = '#' + (pos + 1);
      };
      var running = false;
      var cycle = function () {
        if (pos > 0) {
          pos--;
          place();
          if (capEl && pos === 0) capEl.textContent = '#1. that\u2019s the job. - audit \u2192 roadmap \u2192 execution';
          setTimeout(cycle, pos === 0 ? 3600 : 1500);
        } else {
          pos = 3;
          you.style.transition = 'none';
          you.style.opacity = '0';
          place();
          setTimeout(function () {
            you.style.transition = 'top .6s cubic-bezier(.3,.7,.3,1), opacity .4s ease';
            you.style.opacity = '1';
            if (capEl) capEl.textContent = 'new keyword. same playbook \u2192';
            setTimeout(cycle, 1400);
          }, 450);
        }
      };
      var serpIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting && !running) { running = true; setTimeout(cycle, 900); serpIo.disconnect(); }
        });
      }, { threshold: 0.4 });
      serpIo.observe(serp);
    }

    /* ---- command palette (\u2318K) ---- */
    if (!document.getElementById('dk-palette')) {
      var items = [
        { label: 'Book a 30-min call', hint: 'Contact', action: 'book' },
        { label: 'Home', hint: 'Page', href: '/' },
        { label: 'About', hint: 'Page', href: '/about' },
        { label: 'Case Studies', hint: 'Page', href: '/case-studies' },
        { label: 'Speaking', hint: 'Page', href: '/speaking' },
        { label: 'SEO Glossary', hint: '87 terms', href: '/glossary' },
        { label: 'SEO Health Check', hint: 'Free tool', href: '/seo-health-check' },
        { label: 'QueryMind - LLM Journey Mapper', hint: 'Free tool', href: '/querymind' },
        { label: 'SEO Consultancy', hint: 'Service', href: '/seo-consultancy' },
        { label: 'SEO Auditing + Roadmaps', hint: 'Service', href: '/seo-audits-and-roadmaps' },
        { label: 'Content Team Guidance', hint: 'Service', href: '/content-team-guidance' },
        { label: 'CRO SEO', hint: 'Service', href: '/cro-seo' },
        { label: 'Email Davor', hint: 'Contact', href: 'mailto:hello@davorkarafiloski.com' },
        { label: 'LinkedIn', hint: 'Contact', href: 'https://www.linkedin.com/in/davor-karafiloski-88a472131/' },
        { label: 'Toggle dark mode', hint: 'Action', action: 'theme' }
      ];
      var overlay = document.createElement('div');
      overlay.id = 'dk-palette';
      overlay.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(14,30,54,.45);z-index:999;backdrop-filter:blur(3px);padding:14vh 20px 0;box-sizing:border-box';
      var panel = document.createElement('div');
      panel.style.cssText = 'max-width:520px;margin:0 auto;background:#fff;border-radius:16px;box-shadow:0 30px 80px rgba(14,30,54,.35);overflow:hidden;font-family:Manrope,sans-serif';
      var pInput = document.createElement('input');
      pInput.placeholder = 'Search pages, services, actions\u2026';
      pInput.style.cssText = 'width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #eef1f6;padding:18px 22px;font-size:15px;font-weight:600;color:#0e1e36;outline:none;font-family:inherit';
      var list = document.createElement('div');
      list.style.cssText = 'max-height:330px;overflow:auto;padding:8px';
      panel.appendChild(pInput);
      panel.appendChild(list);
      overlay.appendChild(panel);
      document.body.appendChild(overlay);
      var sel = 0, visible = [];
      var runItem = function (it) {
        overlay.style.display = 'none';
        if (it.action === 'book') {
          var bb = document.createElement('a');
          bb.setAttribute('data-book', 'palette');
          bb.style.display = 'none';
          document.body.appendChild(bb);
          bb.click();
          setTimeout(function () { bb.remove(); }, 100);
          return;
        }
        if (it.action === 'theme') {
          var tb = document.getElementById('theme-toggle');
          if (tb) tb.click();
        } else if (it.href) window.location.href = it.href;
      };
      var render = function () {
        var q = pInput.value.trim().toLowerCase();
        visible = items.filter(function (it) { return !q || (it.label + ' ' + it.hint).toLowerCase().indexOf(q) >= 0; });
        if (sel >= visible.length) sel = 0;
        list.innerHTML = '';
        visible.forEach(function (it, i) {
          var row = document.createElement('div');
          row.style.cssText = 'display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:10px;cursor:pointer;font-size:14px;font-weight:700;color:#0e1e36' + (i === sel ? ';background:#e9f0fc' : '');
          var lab = document.createElement('span'); lab.textContent = it.label;
          var hint = document.createElement('span'); hint.textContent = it.hint;
          hint.style.cssText = 'margin-left:auto;font-size:11px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:.05em';
          row.appendChild(lab); row.appendChild(hint);
          row.addEventListener('click', function () { runItem(it); });
          row.addEventListener('mousemove', function () { if (sel !== i) { sel = i; render(); } });
          list.appendChild(row);
        });
        if (!visible.length) {
          var empty = document.createElement('div');
          empty.style.cssText = 'padding:20px;text-align:center;font-size:13px;color:#64748b;font-weight:600';
          empty.textContent = 'No results - that\u2019s a zero-click search.';
          list.appendChild(empty);
        }
      };
      var open = function () { overlay.style.display = 'block'; pInput.value = ''; sel = 0; render(); setTimeout(function () { pInput.focus(); }, 30); };
      var closePal = function () { overlay.style.display = 'none'; };
      document.addEventListener('keydown', function (e) {
        if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); overlay.style.display === 'block' ? closePal() : open(); }
        else if (overlay.style.display === 'block') {
          if (e.key === 'Escape') closePal();
          else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, visible.length - 1); render(); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); render(); }
          else if (e.key === 'Enter' && visible[sel]) runItem(visible[sel]);
        }
      });
      overlay.addEventListener('click', function (e) { if (e.target === overlay) closePal(); });
      document.addEventListener('click', function (e) {
        var hb = e.target && e.target.closest ? e.target.closest('#palette-hint') : null;
        if (hb) open();
      });
      if (navigator.platform && navigator.platform.indexOf('Mac') < 0) {
        document.querySelectorAll('[data-kbd]').forEach(function (k) { k.textContent = 'Ctrl K'; });
      }
      pInput.addEventListener('input', function () { sel = 0; render(); });
    }

    /* ---- cannibalization visual ---- */
    var cannVis = document.getElementById('cann-vis');
    if (cannVis) {
      var chips = ['p1', 'p2', 'p3'].map(function (id) { return cannVis.querySelector('[data-cann="' + id + '"]'); });
      var cannBtn = document.getElementById('cann-btn');
      var cannCap = document.getElementById('cann-caption');
      var cannNote = document.getElementById('cann-note');
      var cannAnchor = document.getElementById('cann-anchor');
      var rankTop = function (r) { return ((r - 1) / 19 * 100) + '%'; };
      var stuck = [[14, '\u2693 crm software'], [15, '\u2693 crm software'], [20, '\u2693 crm software']];
      var freed = [[2, '\u2702 crm software'], [4, '\u2702 crm pricing'], [5, '\u2702 best crm tools']];
      var cut = false;
      var apply = function (state, freedMode) {
        chips.forEach(function (chip, i) {
          chip.style.top = rankTop(state[i][0]);
          chip.style.transform = state[i][0] === 20 ? 'translateY(-100%)' : 'none';
          var tag = chip.querySelector('[data-cann-tag]');
          if (tag) {
            tag.textContent = state[i][1];
            tag.style.color = freedMode ? '#0e7a47' : '#e04e2b';
            tag.style.background = freedMode ? '#e6f8ef' : '#fff1ec';
          }
        });
      };
      var doCut = function () {
        if (cut) {
          cut = false;
          apply(stuck, false);
          if (cannAnchor) { cannAnchor.style.opacity = '1'; cannAnchor.style.transform = 'none'; }
          if (cannCap) { cannCap.textContent = '3 pages \u00b7 1 keyword \u00b7 Google can\u2019t pick a winner'; cannCap.style.color = '#e04e2b'; }
          if (cannNote) cannNote.textContent = 'each page dragged down by the same shared keyword';
          if (cannBtn) cannBtn.textContent = '\u2702 Cut the anchor';
          return;
        }
        cut = true;
        apply(freed, true);
        if (cannAnchor) { cannAnchor.style.opacity = '0'; cannAnchor.style.transform = 'translateY(40px)'; }
        if (cannCap) { cannCap.textContent = '1 keyword per page \u00b7 all three in the top 5'; cannCap.style.color = '#0e7a47'; }
        if (cannNote) cannNote.textContent = 'anchor cut - every page freed to rank for its own keyword';
        if (cannBtn) cannBtn.textContent = '\u21ba Reset';
      };
      if (cannBtn) cannBtn.addEventListener('click', doCut);
      if ('IntersectionObserver' in window) {
        var cio2 = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              cio2.disconnect();
              setTimeout(function () { if (!cut) doCut(); }, 2200);
            }
          });
        }, { threshold: 0.5 });
        cio2.observe(cannVis);
      }
    }

    /* ---- scroll progress bar ---- */
    if (!document.getElementById('dk-progress')) {
      var prog = document.createElement('div');
      prog.id = 'dk-progress';
      prog.style.cssText = 'position:fixed;top:0;left:0;height:3px;width:0%;background:linear-gradient(90deg,oklch(0.55 0.17 255),#8b5cf6);z-index:1000;transition:width .1s linear;pointer-events:none';
      document.body.appendChild(prog);
      var updProg = function () {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        prog.style.width = (h > 0 ? (window.scrollY / h * 100) : 0) + '%';
      };
      window.addEventListener('scroll', updProg, { passive: true });
      updProg();
    }

    /* ---- SEO health check quiz ---- */
    var hcQuiz = document.getElementById('hc-quiz');
    if (hcQuiz) {
      var hcQs = [
        { q: 'How has your organic traffic moved over the last 6 months?', opts: [['Growing steadily', 2], ['Flat', 1], ['Declining', 0], ['We don\u2019t really track it', 0]] },
        { q: 'Do you know which keywords actually drive revenue - not just traffic?', opts: [['Yes - mapped to pipeline', 2], ['Roughly', 1], ['No', 0]] },
        { q: 'Do multiple pages on your site rank for the same keyword?', opts: [['No - one page per keyword, by design', 2], ['Not sure', 1], ['Yes, several overlap', 0]] },
        { q: 'Does ChatGPT / AI Overviews ever cite or recommend you?', opts: [['Yes - and we track it', 2], ['Occasionally, by luck', 1], ['No idea', 0]] },
        { q: 'How often do you refresh and reoptimise old content?', opts: [['Regular programme', 2], ['Occasionally', 1], ['Never - we only publish new', 0]] }
      ];
      var hcIdx = 0, hcScore = 0, hcAnswers = [];
      var hcQEl = document.getElementById('hc-question');
      var hcOEl = document.getElementById('hc-options');
      var hcSteps = document.querySelectorAll('[data-hc-step]');
      var hcShow = function () {
        var item = hcQs[hcIdx];
        hcQEl.textContent = (hcIdx + 1) + '. ' + item.q;
        hcOEl.innerHTML = '';
        item.opts.forEach(function (o) {
          var b = document.createElement('button');
          b.className = 'hc-opt';
          b.textContent = o[0];
          b.addEventListener('click', function () {
            hcScore += o[1];
            hcAnswers.push(item.q + ' \u2192 ' + o[0]);
            hcSteps[hcIdx].style.background = 'oklch(0.55 0.17 255)';
            hcIdx++;
            if (hcIdx < hcQs.length) hcShow();
            else hcDone();
          });
          hcOEl.appendChild(b);
        });
      };
      var hcDone = function () {
        hcQuiz.style.display = 'none';
        var res = document.getElementById('hc-result');
        res.style.display = 'block';
        var v;
        if (hcScore >= 8) v = ['Strong foundation', 'Your channel is in good shape - the wins now are in AI visibility, CRO, and compounding what works. That\u2019s exactly where a strategist adds leverage over an agency checklist.', '#0e7a47'];
        else if (hcScore >= 5) v = ['Solid, but leaking', 'The basics are there, but you\u2019re likely losing rankings to cannibalization, decay, or untracked AI answers. A focused quarter of fixes usually moves the needle fast.', '#b58900'];
        else v = ['Sitting on untapped potential', 'You\u2019re almost certainly leaving traffic and revenue on the table. The good news: sites in this position show the steepest growth once a real strategy lands - that\u2019s where my 275\u2013700% results came from.', '#e04e2b'];
        document.getElementById('hc-score').textContent = hcScore + '/10';
        document.getElementById('hc-score').style.color = v[2];
        document.getElementById('hc-verdict').textContent = v[0];
        document.getElementById('hc-detail').textContent = v[1];
        var cta = document.getElementById('hc-cta');
        if (cta) cta.href = 'mailto:hello@davorkarafiloski.com?subject=' + encodeURIComponent('SEO Health Check: ' + hcScore + '/10 - ' + v[0]) + '&body=' + encodeURIComponent('My answers:\n\n' + hcAnswers.join('\n') + '\n\nMy site: ');
      };
      var hcRestart = document.getElementById('hc-restart');
      if (hcRestart) hcRestart.addEventListener('click', function () {
        hcIdx = 0; hcScore = 0; hcAnswers = [];
        hcSteps.forEach(function (s) { s.style.background = '#e3e9f2'; });
        document.getElementById('hc-result').style.display = 'none';
        hcQuiz.style.display = 'block';
        hcShow();
      });
      hcShow();
    }

    /* ---- ROI forecast calculator (delegated: survives late render) ---- */
    var roiCalc = function () {
      var out = document.getElementById('roi-out');
      if (!out) return;
      var visits = parseFloat((document.getElementById('roi-visits') || {}).value) || 0;
      var conv = parseFloat((document.getElementById('roi-conv') || {}).value) || 0;
      var val = parseFloat((document.getElementById('roi-value') || {}).value) || 0;
      var growth = parseFloat((document.getElementById('roi-growth') || {}).value) || 0;
      var gl = document.getElementById('roi-growth-label');
      if (gl) gl.textContent = '+' + growth + '%';
      var current = visits * (conv / 100) * val * 12;
      var extra = current * (growth / 100);
      var fmtMoney = function (n) {
        if (n >= 1000000) return '$' + (n / 1000000).toFixed(1) + 'M';
        if (n >= 1000) return '$' + Math.round(n / 1000) + 'K';
        return '$' + Math.round(n);
      };
      out.textContent = fmtMoney(extra);
      var note = document.getElementById('roi-note');
      if (note) note.textContent = 'on top of ' + fmtMoney(current) + ' you\u2019re making from organic today';
    };
    document.addEventListener('input', function (e) {
      if (e.target && /^roi-/.test(e.target.id || '')) roiCalc();
    });
    var roiTries = 0;
    var roiBoot = function () {
      if (document.getElementById('roi-out')) { roiCalc(); return; }
      if (++roiTries < 40) setTimeout(roiBoot, 250);
    };
    roiBoot();

    /* ---- smart contact ---- */
    var scWrap = document.getElementById('sc-chips');
    if (scWrap) {
      var scData = {
        drop: ['My traffic dropped', 'Traffic drops are diagnosable - algorithm update, decay, cannibalization, or technical. I\u2019ve recovered sites from all four. First step: a diagnosis, not a proposal.'],
        plateau: ['We\u2019ve plateaued', 'Plateaus usually mean the easy wins are done and the strategy needs a new layer - architecture, topical depth, or CRO on what already ranks.'],
        starting: ['We\u2019re starting SEO', 'Starting is the best time to get the foundations right: forecast first, then architecture, then content. You\u2019ll skip the two years most teams waste.'],
        ai: ['AI / LLM visibility', 'Rankings don\u2019t tell you what ChatGPT says about you. I map how LLMs answer your buyers\u2019 questions and build the citation strategy to own those answers.']
      };
      scWrap.querySelectorAll('[data-sc]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          scWrap.querySelectorAll('[data-sc]').forEach(function (c) { c.style.background = ''; c.style.color = ''; c.style.borderColor = ''; });
          chip.style.background = '#0e1e36';
          chip.style.color = '#fff';
          chip.style.borderColor = '#0e1e36';
          var d = scData[chip.getAttribute('data-sc')];
          var pitch = document.getElementById('sc-pitch');
          if (pitch) { pitch.textContent = d[1]; }
          var mail = document.getElementById('sc-mail');
          if (mail) mail.href = 'mailto:hello@davorkarafiloski.com?subject=' + encodeURIComponent(d[0]) + '&body=' + encodeURIComponent('Hi Davor,\n\nSituation: ' + d[0] + '\nMy site: \n\n');
        });
      });
    }

    /* ---- easter egg: "seo is dead" ---- */
    var eggBuf = '';
    document.addEventListener('keydown', function (e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key.length === 1) eggBuf = (eggBuf + e.key.toLowerCase()).slice(-11);
      if (eggBuf === 'seo is dead') {
        eggBuf = '';
        var toast = document.createElement('div');
        toast.style.cssText = 'position:fixed;bottom:28px;left:50%;transform:translateX(-50%) translateY(20px);background:#0e1e36;color:#fff;border-radius:14px;padding:18px 26px;font-family:Manrope,sans-serif;font-size:14.5px;font-weight:700;box-shadow:0 20px 50px rgba(14,30,54,.4);z-index:1001;opacity:0;transition:opacity .4s ease,transform .4s ease;max-width:90vw;text-align:center';
        toast.textContent = 'SEO isn\u2019t dead. It\u2019s just harder to fake now. - said after every algorithm update since 2011';
        document.body.appendChild(toast);
        requestAnimationFrame(function () { toast.style.opacity = '1'; toast.style.transform = 'translateX(-50%)'; });
        setTimeout(function () { toast.style.opacity = '0'; setTimeout(function () { toast.remove(); }, 500); }, 4200);
      }
    });

    /* ---- dark mode toggle (delegated: survives re-renders) ---- */
    var setIcon = function () {
      var tt = document.getElementById('theme-toggle');
      if (tt) tt.textContent = document.body.classList.contains('dk-dark') ? '\u2600' : '\u263E';
    };
    try {
      if (localStorage.getItem('dk-theme') === 'dark') document.body.classList.add('dk-dark');
    } catch (err) {}
    setIcon();
    setTimeout(setIcon, 800);
    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('#theme-toggle') : null;
      if (!btn) return;
      document.body.classList.toggle('dk-dark');
      try { localStorage.setItem('dk-theme', document.body.classList.contains('dk-dark') ? 'dark' : 'light'); } catch (err) {}
      setIcon();
    });
  }


  /* ---- youtube facade click-to-play (delegated) ---- */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('[data-yt]') : null;
    if (!a) return;
    e.preventDefault();
    var wrap = a.parentElement;
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube.com/embed/' + a.getAttribute('data-yt') + '?start=' + a.getAttribute('data-start') + '&autoplay=1';
    f.allow = 'autoplay; encrypted-media; fullscreen';
    f.allowFullscreen = true;
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
    wrap.replaceChild(f, a);
  });

  /* ---- email CTAs ----
     The address is never written as a literal mailto: in the HTML, because
     Cloudflare's Email Address Obfuscation rewrites those into
     /cdn-cgi/l/email-protection interstitials. Links carry the parts in
     data-em / data-emd and we assemble the address at click time. ---- */
  function emailFrom(el) {
    var user = el.getAttribute('data-em'), host = el.getAttribute('data-emd');
    if (!user || !host) return '';
    return user + String.fromCharCode(64) + host;
  }
  function mailtoFrom(el, addr) {
    var q = [];
    var sub = el.getAttribute('data-sub');
    var body = el.getAttribute('data-body');
    if (sub) q.push('subject=' + encodeURIComponent(sub));
    if (body) q.push('body=' + encodeURIComponent(body.split('||').join('\n')));
    return 'mailto:' + addr + (q.length ? '?' + q.join('&') : '');
  }
  function copyText(txt) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt); return; }
      var ta = document.createElement('textarea');
      ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(ta);
    } catch (_) {}
  }

  // fill any visible address placeholders once the DOM is up
  onReady(function () {
    [].forEach.call(document.querySelectorAll('[data-em-text]'), function (el) {
      var addr = emailFrom(el.closest('[data-em]') || el);
      if (addr) el.textContent = addr;
    });
  });

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-em]') : null;
    if (el) {
      var addr = emailFrom(el);
      if (!addr) return;
      e.preventDefault();
      copyText(addr);
      showToast('Email copied: ' + addr);
      try { if (window.gtag) gtag('event', 'email_click', { page: location.pathname }); } catch (_) {}
      // still try to hand off to a mail client if one is registered
      var url = mailtoFrom(el, addr);
      setTimeout(function () { try { window.location.href = url; } catch (_) {} }, 60);
      return;
    }
    // legacy plain mailto links (kept as a safety net)
    var m = e.target && e.target.closest ? e.target.closest('a[href^="mailto:"]') : null;
    if (!m) return;
    var ad = m.getAttribute('href').slice(7).split('?')[0];
    copyText(ad);
    showToast('Email copied: ' + ad);
  });

  function showToast(msg) {
    var t = document.getElementById('dk-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'dk-toast';
      t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%) translateY(16px);background:#0e1e36;color:#fff;padding:13px 22px;border-radius:12px;font-size:14px;font-weight:700;box-shadow:0 10px 30px rgba(14,30,54,.35);z-index:9999;opacity:0;transition:opacity .22s ease,transform .22s ease;max-width:88vw;text-align:center;font-family:inherit';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(function () {
      t.style.opacity = '1';
      t.style.transform = 'translateX(-50%) translateY(0)';
    });
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      t.style.opacity = '0';
      t.style.transform = 'translateX(-50%) translateY(16px)';
    }, 2600);
  }

  /* ---- Calendly booking: popup from any [data-book], inline embed on /book ---- */
  var CAL_URL = 'https://calendly.com/karafiloskidavor';
  var calState = 0; // 0 idle, 1 loading, 2 ready, 3 failed

  function calUrl(placement) {
    var q = 'hide_gdpr_banner=1&primary_color=2d6cdf' +
      '&utm_source=website&utm_medium=' + encodeURIComponent(placement || 'site') +
      '&utm_content=' + encodeURIComponent(location.pathname);
    return CAL_URL + '?' + q;
  }

  function loadCalendly(cb) {
    if (calState === 2) return cb(true);
    if (calState === 3) return cb(false);
    if (calState !== 1) {
      calState = 1;
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'https://assets.calendly.com/assets/external/widget.css';
      document.head.appendChild(css);
      var s = document.createElement('script');
      s.src = 'https://assets.calendly.com/assets/external/widget.js';
      s.async = true;
      s.onload = function () { calState = 2; fireCal(true); };
      s.onerror = function () { calState = 3; fireCal(false); };
      document.head.appendChild(s);
      setTimeout(function () { if (calState === 1) { calState = 3; fireCal(false); } }, 6000);
    }
    (loadCalendly._q = loadCalendly._q || []).push(cb);
  }
  function fireCal(ok) {
    var q = loadCalendly._q || [];
    loadCalendly._q = [];
    q.forEach(function (fn) { try { fn(ok); } catch (e) {} });
  }

  // warm the widget on intent so the popup feels instant
  document.addEventListener('pointerover', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-book]') : null;
    if (t && calState === 0) loadCalendly(function () {});
  }, { passive: true });

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-book]') : null;
    if (!t) return;
    e.preventDefault();
    var placement = t.getAttribute('data-book') || 'site';
    var url = calUrl(placement);
    try { if (window.gtag) gtag('event', 'book_click', { placement: placement, page: location.pathname }); } catch (err) {}
    var label = t.textContent;
    t.style.opacity = '.72';
    loadCalendly(function (ok) {
      t.style.opacity = '';
      if (ok && window.Calendly) Calendly.initPopupWidget({ url: url });
      else window.open(url, '_blank', 'noopener'); // blocked/offline fallback
    });
  });

  // inline embed (booking page)
  onReady(function () {
    var slot = document.getElementById('cal-inline');
    if (!slot) return;
    loadCalendly(function (ok) {
      if (ok && window.Calendly) {
        Calendly.initInlineWidget({ url: calUrl('book-page'), parentElement: slot, prefill: {}, utm: {} });
        var ph = document.getElementById('cal-fallback');
        if (ph) ph.style.display = 'none';
      }
    });
  });

  // track completed bookings in GA4
  window.addEventListener('message', function (e) {
    if (!e.data || typeof e.data.event !== 'string') return;
    if (e.data.event.indexOf('calendly.') !== 0) return;
    var name = e.data.event.replace('calendly.', '');
    try {
      if (window.gtag && (name === 'event_scheduled' || name === 'date_and_time_selected')) {
        gtag('event', name === 'event_scheduled' ? 'booking_scheduled' : 'booking_time_selected',
          { page: location.pathname });
      }
    } catch (err) {}
  });

  /* ---- intent sorter machine (delegated + self-healing) ----
     Registered once at module scope. The page renderer can replace these nodes
     after load, so every element is looked up lazily and all listeners live on
     document/window rather than on the widget itself. ---- */
  (function () {
    var el = function (id) { return document.getElementById(id); };
    var classify = function (kw) {
      var k = ' ' + kw.toLowerCase() + ' ';
      if (/\b(buy|pricing|price|cost|discount|coupon|deal|order|purchase|cheap|subscription|trial|demo|book|hire)\b/.test(k)) return ['transactional', '#FF7A55', 'landing / pricing page'];
      if (/\b(best|top|vs|versus|review|reviews|compare|comparison|alternatives?|tools?|software|platforms?|agencies|services)\b/.test(k)) return ['commercial', '#7ea6ff', 'comparison or listicle'];
      if (/\b(login|log in|sign in|signin|dashboard|download|app|account|support|contact)\b/.test(k)) return ['navigational', '#a78bfa', 'brand / product page'];
      return ['informational', '#1DB06A', 'blog post or guide'];
    };
    var demo = ['how does programmatic seo work', 'ahrefs vs semrush', 'salesforce pricing', 'hubspot login', 'best crm for startups', 'what is keyword cannibalization'];
    var queue = [], busy = false, started = false;

    var chip = function (text) {
      var c = document.createElement('span');
      c.style.cssText = 'font-family:ui-monospace,monospace;font-size:11px;color:#b6c0d2;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:4px 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%';
      c.textContent = text;
      return c;
    };
    var renderQueue = function () {
      var q = el('sorter-queue');
      if (!q) return;
      q.innerHTML = '';
      queue.forEach(function (k) { q.appendChild(chip(k)); });
    };
    var process = function () {
      if (busy || !queue.length) return;
      var kwEl = el('sorter-kw');
      if (!kwEl) return;
      busy = true;
      var kw = queue.shift();
      renderQueue();
      var c = classify(kw);
      var statusEl = el('sorter-status'), fillEl = el('sorter-fill');
      kwEl.textContent = kw;
      if (statusEl) statusEl.textContent = 'reading modifiers, phrasing, context\u2026';
      if (fillEl) {
        fillEl.style.transition = 'none';
        fillEl.style.width = '0%';
        requestAnimationFrame(function () {
          fillEl.style.transition = 'width 1.1s cubic-bezier(.3,.7,.4,1)';
          fillEl.style.width = '100%';
        });
      }
      setTimeout(function () {
        var st = el('sorter-status');
        if (st) st.textContent = '\u2192 ' + c[0] + ' \u00b7 ' + c[2];
        var bucket = el('bucket-' + c[0]);
        if (bucket) {
          var item = document.createElement('div');
          item.style.cssText = 'font-family:ui-monospace,monospace;font-size:11px;color:' + c[1] + ';background:rgba(255,255,255,.05);border-radius:7px;padding:5px 9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0;transform:translateY(-6px);transition:opacity .4s ease,transform .4s ease';
          item.textContent = kw;
          item.title = 'Suggested: ' + c[2];
          bucket.insertBefore(item, bucket.firstChild);
          requestAnimationFrame(function () { item.style.opacity = '1'; item.style.transform = 'none'; });
          while (bucket.children.length > 3) bucket.removeChild(bucket.lastChild);
        }
        var hint = el('intent-hint');
        if (hint) hint.textContent = '\u2192 \u201c' + kw + '\u201d \u2192 ' + c[2];
        busy = false;
        setTimeout(process, 650);
      }, 1250);
    };
    var startDemo = function () {
      if (started) return;
      var q = el('sorter-queue');
      if (!q) return;
      started = true;
      var statusEl = el('sorter-status');
      if (statusEl) statusEl.textContent = 'feeding keywords\u2026';
      queue = demo.slice();
      renderQueue();
      setTimeout(process, 600);
    };
    var submit = function () {
      var input = el('intent-input');
      if (!input) return;
      var kw = input.value.trim();
      if (!kw) return;
      started = true;
      queue.unshift(kw);
      renderQueue();
      input.value = '';
      try { if (window.gtag) gtag('event', 'intent_classify', { keyword: kw }); } catch (e) {}
      process();
    };

    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('#intent-go') : null;
      if (!b) return;
      e.preventDefault();
      submit();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.id === 'intent-input') { e.preventDefault(); submit(); }
    });

    // Auto-start when the widget scrolls into view. Polling + scroll rather than
    // IntersectionObserver so a re-rendered node is still picked up.
    var maybeStart = function () {
      if (started) return;
      var q = el('sorter-queue');
      if (!q) return;
      var r = q.getBoundingClientRect();
      if (r.bottom > 0 && r.top < (window.innerHeight || 0) * 0.92) startDemo();
    };
    window.addEventListener('scroll', maybeStart, { passive: true });
    window.addEventListener('resize', maybeStart);
    var iv = setInterval(function () { if (started) { clearInterval(iv); return; } maybeStart(); }, 400);
    setTimeout(function () { clearInterval(iv); }, 90000);
  })();

  onReady(init);
})();
