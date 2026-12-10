(function () {
  var root = document.documentElement;
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  // theme (रात्रि / दिवस पठन)
  var tb = document.querySelector('.theme');
  if (tb) tb.addEventListener('click', function () {
    var dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    var t = dark ? 'light' : 'dark';
    root.dataset.theme = t; save('ag-theme', t);
  });

  // font size
  document.querySelectorAll('[data-fs]').forEach(function (b) {
    b.addEventListener('click', function () {
      var cur = parseFloat(getComputedStyle(root).getPropertyValue('--fs')) || 19;
      var n = Math.max(14, Math.min(28, cur + parseFloat(b.dataset.fs)));
      root.style.setProperty('--fs', n + 'px'); save('ag-fs', n);
    });
  });

  // mobile menu
  var mb = document.querySelector('.menu'), nav = document.getElementById('tabs');
  if (mb && nav) mb.addEventListener('click', function () {
    var o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o);
  });

  // back to top
  var tt = document.querySelector('.totop');
  if (tt) {
    window.addEventListener('scroll', function () { tt.classList.toggle('show', window.scrollY > 900); }, { passive: true });
    tt.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  // front / back cover
  document.querySelectorAll('.cover-switch button').forEach(function (b) {
    b.addEventListener('click', function () {
      var img = document.getElementById(b.dataset.target);
      img.src = b.dataset.src; img.alt = b.dataset.alt;
      b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    });
  });

  // ---------- dohas: search and doha of the day ----------
  var D = window.DOHAS;
  // ignore differences of chandrabindu / anusvara / nukta / halant while searching
  function norm(s) { return s.replace(/[ँं़्‌‍]/g, '').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var q = document.getElementById('q'), out = document.getElementById('results'), info = document.getElementById('rinfo');
  if (q && D) {
    var idx = D.map(function (d) { return norm(d[2] + ' ' + d[3]); });
    var base = q.dataset.base || '';
    var run = function () {
      var v = q.value.trim(), hits = [];
      if (!v) { out.innerHTML = ''; info.textContent = ''; return; }
      if (/^\d+$/.test(v)) {
        var n = +v; D.forEach(function (d) { if (d[0] === n) hits.push(d); });
      } else {
        var nv = norm(v);
        D.forEach(function (d, i) { if (idx[i].indexOf(nv) > -1) hits.push(d); });
      }
      info.textContent = hits.length ? hits.length + (hits.length === 1 ? ' दोहा मिला' : ' दोहे मिले') + (hits.length > 60 ? ' (पहले 60 दिखाए गए हैं)' : '') : 'कोई दोहा नहीं मिला';
      var re = /^\d+$/.test(v) ? null : new RegExp(v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
      out.innerHTML = hits.slice(0, 60).map(function (d) {
        var t = esc(d[2]) + '<br>' + esc(d[3]);
        if (re) t = t.replace(re, function (m) { return '<mark>' + m + '</mark>'; });
        return '<li><a href="' + base + d[1] + '.html#d' + d[0] + '"><span class="rn">॥ ' + d[0] + ' ॥</span><span>' + t + '<span class="rs">' + esc(d[4]) + '</span></span></a></li>';
      }).join('');
    };
    q.addEventListener('input', run);
    if (q.value) run();
  }
  var daily = document.getElementById('daily');
  if (daily && D) {
    var now = new Date(), day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
    var d = D[(day * 7919) % D.length];
    daily.querySelector('.l1').textContent = d[2] + '।';
    daily.querySelector('.l2').innerHTML = esc(d[3]) + ' <span class="dn">॥ ' + d[0] + ' ॥</span>';
    var a = daily.querySelector('.lk'); a.href = (daily.dataset.base || '') + d[1] + '.html#d' + d[0];
    a.textContent = d[4] + ' — दोहा ' + d[0];
  }

  // ---------- हंसनाद गीतामृतं: verse search ("2.47", or words) ----------
  var V = window.VERSES, vq = document.getElementById('vq');
  if (V && vq) {
    var vout = document.getElementById('vresults'), vinfo = document.getElementById('vinfo');
    var vidx = V.map(function (v) { return norm(v[4]); });
    var vrun = function () {
      var s = vq.value.trim(), hits = [], m = s.match(/^(\d{1,2})\s*[.:\s,\-]\s*(\d{1,2})$/);
      if (!s) { vout.innerHTML = ''; vinfo.textContent = ''; return; }
      if (m) {
        var c = +m[1], n = +m[2];
        V.forEach(function (v) { if (v[0] === c && v[1] <= n && n <= v[2]) hits.push(v); });
      } else {
        var ns = norm(s);
        V.forEach(function (v, i) { if (vidx[i].indexOf(ns) > -1) hits.push(v); });
      }
      vinfo.textContent = hits.length ? hits.length + ' पद मिले' + (hits.length > 60 ? ' (पहले 60 दिखाए गए हैं)' : '') : 'कुछ नहीं मिला';
      var re = m ? null : new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
      vout.innerHTML = hits.slice(0, 60).map(function (v) {
        var t = esc(v[4]);
        if (re) t = t.replace(re, function (x) { return '<mark>' + x + '</mark>'; });
        var lab = v[1] ? (v[0] + '.' + v[1] + (v[2] > v[1] ? '–' + v[2] : '')) : v[0] + '.–';
        return '<li><a href="' + v[6] + '.html#' + v[3] + '"><span class="rn">' + lab + '</span><span>' + t + '<span class="rs">' + esc(v[5]) + '</span></span></a></li>';
      }).join('');
    };
    vq.addEventListener('input', vrun);
  }

  // ---------- visitor counter (आगंतुक संख्या) ----------
  // Free public counter (abacus.jasoncameron.dev). One count per browser session, on whichever page the visitor
  // arrives; the total is shown on the home page only.
  (function () {
    var vc = document.querySelector('.visitors .vc');
    var API = 'https://abacus.jasoncameron.dev', NS = 'adhyatm-granthavali-k7q2', KEY = 'visitors';
    var host = location.hostname;
    var local = location.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1' || host === '';
    var fmt = function (n) { return Number(n).toLocaleString('hi-IN'); };
    var cached = null, counted = null;
    try { cached = sessionStorage.getItem('ag-vc'); counted = sessionStorage.getItem('ag-counted'); } catch (e) {}
    if (local) {
      if (vc) { vc.textContent = '—'; vc.title = 'स्थानीय पूर्वावलोकन में गिनती नहीं होती; वेबसाइट प्रकाशित होने पर संख्या दिखेगी'; }
      return;
    }
    if (!vc && counted) return;              // already counted this visit, nothing to show here
    if (vc && cached) vc.textContent = fmt(cached);
    fetch(API + (counted ? '/get/' : '/hit/') + NS + '/' + KEY)
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (j) {
        if (typeof j.value !== 'number') return;
        try { sessionStorage.setItem('ag-counted', '1'); sessionStorage.setItem('ag-vc', j.value); } catch (e) {}
        if (vc) vc.textContent = fmt(j.value);
      })
      .catch(function () { if (vc && !cached) vc.textContent = '—'; });
  })();
})();
