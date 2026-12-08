/* ════════════════════════════════════════════════════════════
   SANGHELIOS · i18n.js
   Selector de idioma ES / EN para toda la app.

   - El español es el idioma original de las plantillas y del JS.
   - El inglés vive en i18n-en.js (window.I18N_EN): claves exactas
     y plantillas con huecos {0}, {1}… para textos con valores.
   - Traduce el DOM al cargar y todo lo que se inserte después
     (MutationObserver), más atributos (placeholder, title, …).
   - t('texto') traduce cadenas que no pasan por el DOM (canvas).
   - LOCALE da el formato de fechas y números del idioma activo.
   - La elección se guarda en localStorage ('sanghelios-lang'),
     la comparte el reporte, y se puede forzar con ?lang=en.
   ════════════════════════════════════════════════════════════ */
(function () {
  var KEY = 'sanghelios-lang';
  var q = new URLSearchParams(location.search).get('lang');
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* sin almacenamiento */ }
  if (q === 'en' || q === 'es') { try { localStorage.setItem(KEY, q); } catch (e) { /* ignorar */ } }
  var lang = (q === 'en' || q === 'es') ? q : (saved === 'en' ? 'en' : 'es');

  window.LANG = lang;
  window.LOCALE = lang === 'en' ? 'en-US' : 'es-CO';
  document.documentElement.lang = lang;

  var norm = function (s) { return String(s).replace(/\s+/g, ' ').trim(); };
  var exact = new Map(), pats = [];
  var dict = window.I18N_EN || {};
  Object.keys(dict).forEach(function (k) {
    var v = dict[k], key = norm(k);
    if (key.indexOf('re:') === 0) {          /* regla con expresión regular, p. ej. números */
      pats.push({ re: new RegExp(key.slice(3)), raw: true, out: v, weight: 1000 });
      return;
    }
    if (!/\{\d+\}/.test(key)) { if (key !== v) exact.set(key, v); return; }
    var order = [];
    var src = key.split(/(\{\d+\})/).map(function (part) {
      var m = part.match(/^\{(\d+)\}$/);
      if (m) { order.push(+m[1]); return '(.+?)'; }
      return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('');
    pats.push({ re: new RegExp('^' + src + '$'), order: order, out: v, weight: key.replace(/\{\d+\}/g, '').length });
  });
  pats.sort(function (a, b) { return b.weight - a.weight; });

  function lookup(text) {
    var n = norm(text);
    if (!n) return null;
    var v = exact.get(n);
    if (v != null) return v;
    for (var i = 0; i < pats.length; i++) {
      var p = pats[i], m = n.match(p.re);
      if (!m) continue;
      if (p.raw) return n.replace(p.re, p.out);
      var vals = {};
      p.order.forEach(function (idx, j) {
        var g = m[j + 1];
        vals[idx] = exact.has(norm(g)) ? exact.get(norm(g)) : g;
      });
      return p.out.replace(/\{(\d+)\}/g, function (_, i2) { return vals[i2] != null ? vals[i2] : ''; });
    }
    return null;
  }

  /* t(): para textos que no pasan por el DOM (etiquetas de gráficas en canvas). */
  window.t = function (s) {
    if (lang !== 'en') return s;
    var v = lookup(s);
    return v == null ? s : v;
  };

  /* Selector en la barra de navegación (se crea aunque el idioma sea español). */
  function buildSwitch() {
    var host = document.querySelector('nav .nav-right');
    if (!host || host.querySelector('.lang-switch')) return;
    var box = document.createElement('div');
    box.className = 'lang-switch';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Idioma / Language');
    box.setAttribute('data-i18n-skip', '');
    ['es', 'en'].forEach(function (l) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = l.toUpperCase();
      b.setAttribute('lang', l);
      b.setAttribute('aria-pressed', String(l === lang));
      b.addEventListener('click', function () {
        if (l === lang) return;
        try { localStorage.setItem(KEY, l); } catch (e) { /* ignorar */ }
        var u = new URL(location.href);
        u.searchParams.delete('lang');
        if (u.href === location.href) location.reload(); else location.href = u.href;
      });
      box.appendChild(b);
    });
    host.insertBefore(box, host.firstChild);
  }

  if (lang !== 'en') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildSwitch);
    else buildSwitch();
    return;
  }

  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var SKIP = { SCRIPT: 1, STYLE: 1, CODE: 1, TEXTAREA: 1, NOSCRIPT: 1 };

  function skipped(el) {
    for (var e = el; e && e.nodeType === 1; e = e.parentNode) {
      if (SKIP[e.tagName] || e.hasAttribute('data-i18n-skip')) return true;
    }
    return false;
  }

  function doText(node) {
    var raw = node.nodeValue;
    if (!raw || !/[A-Za-zÁÉÍÓÚáéíóúñÑ¿¡]/.test(raw)) return;
    if (node.parentNode && skipped(node.parentNode)) return;
    var v = lookup(raw);
    if (v == null) return;
    var lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
    var out = lead + v + trail;
    if (out !== raw) node.nodeValue = out;
  }

  function doAttrs(el) {
    if (el.hasAttribute('data-en') && !el.__i18nDone) {
      el.__i18nDone = true;
      el.innerHTML = el.getAttribute('data-en');
    }
    if (el.hasAttribute('data-en-href')) el.setAttribute('href', el.getAttribute('data-en-href'));
    for (var i = 0; i < ATTRS.length; i++) {
      var a = el.getAttribute(ATTRS[i]);
      if (!a) continue;
      var v = lookup(a);
      if (v != null && v !== a) el.setAttribute(ATTRS[i], v);
    }
  }

  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (skipped(root)) return; doAttrs(root); }
    var els = root.querySelectorAll ? root.querySelectorAll('*') : [];
    for (var i = 0; i < els.length; i++) if (!SKIP[els[i].tagName]) doAttrs(els[i]);
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n, list = [];
    while ((n = tw.nextNode())) list.push(n);
    list.forEach(doText);
  }

  var obs = new MutationObserver(function (records) {
    records.forEach(function (r) {
      if (r.type === 'childList') r.addedNodes.forEach(walk);
      else if (r.type === 'characterData') doText(r.target);
      else if (r.type === 'attributes' && r.target.nodeType === 1 && !skipped(r.target)) doAttrs(r.target);
    });
  });
  obs.observe(document.documentElement, {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ATTRS,
  });

  /* Diálogos nativos del navegador. */
  var _alert = window.alert, _confirm = window.confirm;
  window.alert = function (m) { return _alert.call(window, window.t(String(m))); };
  window.confirm = function (m) { return _confirm.call(window, window.t(String(m))); };

  /* ?i18n-debug: lista en <pre id="i18n-miss"> los textos que siguen en español. */
  function debugMisses() {
    var es = /[áéíóúñ¿¡]|\b(de|del|la|las|los|el|que|para|con|por|una|sin|más|está|días?)\b/i;
    var seen = {};
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) {
      var s = norm(n.nodeValue);
      if (s && es.test(s) && !skipped(n.parentNode)) seen[s] = 1;
    }
    var pre = document.getElementById('i18n-miss');
    if (!pre) { pre = document.createElement('pre'); pre.id = 'i18n-miss'; pre.hidden = true; pre.setAttribute('data-i18n-skip', ''); document.body.appendChild(pre); }
    pre.textContent = JSON.stringify(Object.keys(seen));
  }

  function start() {
    buildSwitch();
    walk(document.body);
    var tt = lookup(document.title);
    if (tt) document.title = tt;
    if (/[?&]i18n-debug\b/.test(location.search)) setInterval(debugMisses, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
