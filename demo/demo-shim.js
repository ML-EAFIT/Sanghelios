/* Demo estática: sirve la API desde JSON y avisa en lo que necesita servidor. */
(function () {
  var base = document.currentScript.src.replace(/demo-shim\.js.*$/, '');
  var GET = {"/api/serie-diaria": "api/serie-diaria.json", "/api/meta": "api/meta.json", "/api/campanas": "api/campanas.json", "/api/stock": "api/stock.json", "/api/flyer-templates": "api/flyer-templates.json"};
  var MSG = 'Esta función necesita el servidor completo, que ya no está en línea. ' +
            'Ejecuta el proyecto en local para usarla.';
  var orig = window.fetch.bind(window);
  var lastToast = 0;
  function toast() {
    if (Date.now() - lastToast < 4000) return;
    lastToast = Date.now();
    var t = document.createElement('div');
    t.className = 'demo-toast';
    t.textContent = MSG;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 6000);
  }
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : input.url;
    var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    var path = url.split('?')[0].replace(/^https?:\/\/[^\/]+/, '');
    if (method === 'GET' && GET[path]) return orig(base + GET[path]);
    if (path.indexOf('/api/') === 0 || /^\/(upload-foto|generate-)/.test(path)) {
      toast();
      return Promise.resolve(new Response(JSON.stringify({ detail: MSG }), {
        status: 503, headers: { 'Content-Type': 'application/json' } }));
    }
    return orig(input, init);
  };
})();
