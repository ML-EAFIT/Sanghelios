"""Genera una demo estática de la app web en ``demo/`` para GitHub Pages.

La versión completa (FastAPI + IA) ya no está en línea. Este script renderiza
las páginas con el TestClient de FastAPI, exporta los endpoints GET de la API
como archivos JSON y reescribe las rutas absolutas para que todo funcione
desde https://<usuario>.github.io/Sanghelios/demo/.

Las funciones que necesitan el servidor (asistente de campañas con IA,
generación de flyers, subida de fotos, guardar campañas) muestran un aviso.

Uso:  uv run python scripts/build_static_demo.py
"""

from __future__ import annotations

import json
import re
import shutil
import sys
from datetime import date
from pathlib import Path

from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from src.app import app  # noqa: E402

OUT = ROOT / "demo"
STATIC_SRC = ROOT / "src" / "static"
REPO_URL = "https://github.com/josgarciave/Sanghelios"

# Ruta de la app -> archivo de la demo
PAGES = {
    "/": "index.html",
    "/about": "about.html",
    "/image_generation": "image_generation.html",
    "/donation": "donation.html",
}

# Endpoints GET que se congelan como JSON
APIS = ["serie-diaria", "meta", "campanas", "stock", "flyer-templates"]

# Reemplazos de rutas, aplicados a HTML, JS, CSS y JSON (en este orden)
LINKS = [
    ("http://testserver/static/", "static/"),
    ("http://testserver/sanghelios-informe-eda-es", "../reports/reporte_final_es.html"),
    ("http://testserver/sanghelios-informe-eda", "../reports/reporte_final.html"),
    ("http://testserver/image_generation", "image_generation.html"),
    ("http://testserver/about", "about.html"),
    ("http://testserver/donation", "donation.html"),
    ("http://testserver/", "index.html"),
    ('"/static/', '"static/'),
    ("'/static/", "'static/"),
    ('href="/campana"', 'href="image_generation.html"'),
    ('href="/#', 'href="index.html#'),
    ('href="/"', 'href="index.html"'),
    ("'/#mapa'", "'index.html#mapa'"),
    ("name === 'inicio' ? '/' : '/#' + name", "name === 'inicio' ? 'index.html' : 'index.html#' + name"),
]


def rewrite(text: str) -> str:
    for old, new in LINKS:
        text = text.replace(old, new)
    return text


def banner(snapshot: str) -> str:
    # El texto en inglés va en data-en: la página About lo usa con su selector ES / EN.
    readme = f"<a href='{REPO_URL}#readme' target='_blank' rel='noopener'>"
    en = (
        "<strong>Static demo.</strong> The full live version is no longer available. "
        "This copy shows the dashboard, the map and the team with a snapshot of the data "
        f"(series up to {snapshot}). The AI campaign assistant and flyer generation need the "
        f"server, so run the project locally to use them ({readme}see the README</a>) "
        "or read the <a href='../reports/reporte_final.html'>project report</a>."
    )
    return f"""
<div id="demo-banner" role="note">
  <span data-en="{en}"><strong>Demo estática.</strong>
  La versión completa en vivo ya no está disponible. Esta copia muestra el tablero,
  el mapa y el equipo con una instantánea de los datos (serie hasta el {snapshot}).
  El asistente de campañas con IA y la generación de flyers necesitan el servidor:
  para usarlos, ejecuta el proyecto en local
  ({readme}ver README</a>)
  o lee el <a href="../reports/reporte_final_es.html">reporte del proyecto</a>.</span>
  <button type="button" aria-label="Cerrar aviso"
    onclick="this.parentNode.remove()">×</button>
</div>
"""


SHIM = """/* Demo estática: sirve la API desde JSON y avisa en lo que necesita servidor. */
(function () {
  var base = document.currentScript.src.replace(/demo-shim\\.js.*$/, '');
  var GET = %(get)s;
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
    var path = url.split('?')[0].replace(/^https?:\\/\\/[^\\/]+/, '');
    if (method === 'GET' && GET[path]) return orig(base + GET[path]);
    if (path.indexOf('/api/') === 0 || /^\\/(upload-foto|generate-)/.test(path)) {
      toast();
      return Promise.resolve(new Response(JSON.stringify({ detail: MSG }), {
        status: 503, headers: { 'Content-Type': 'application/json' } }));
    }
    return orig(input, init);
  };
})();
"""

CSS = """
#demo-banner{position:fixed;left:0;right:0;bottom:0;z-index:2500;background:#7f0d0d;color:#fff;
  font:14px/1.5 system-ui,sans-serif;padding:10px 48px 10px 16px;text-align:center;
  box-shadow:0 -4px 16px rgba(0,0,0,.2)}
#demo-banner a{color:#ffd7d7;text-decoration:underline}
#demo-banner button{position:absolute;right:10px;top:50%;transform:translateY(-50%);
  background:none;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1}
.demo-toast{position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:3000;
  max-width:min(520px,90vw);background:#1f2937;color:#fff;padding:12px 18px;border-radius:10px;
  font:14px/1.45 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3)}
"""


def main() -> None:
    client = TestClient(app)
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "api").mkdir(parents=True)

    # Estáticos (sin las imágenes generadas, que pesan ~100 MB)
    shutil.copytree(STATIC_SRC, OUT / "static", ignore=shutil.ignore_patterns("generated"))
    for f in (OUT / "static").rglob("*"):
        if f.suffix in {".js", ".css"}:
            f.write_text(rewrite(f.read_text(encoding="utf-8")), encoding="utf-8")

    # API congelada
    get_map = {}
    for name in APIS:
        r = client.get(f"/api/{name}")
        r.raise_for_status()
        body = rewrite(json.dumps(r.json(), ensure_ascii=False))
        (OUT / "api" / f"{name}.json").write_text(body, encoding="utf-8")
        get_map[f"/api/{name}"] = f"api/{name}.json"

    serie = client.get("/api/serie-diaria").json()
    snapshot = date.fromisoformat(serie[-1]["fecha"]).strftime("%d/%m/%Y") if serie else "—"

    (OUT / "demo-shim.js").write_text(SHIM % {"get": json.dumps(get_map)}, encoding="utf-8")
    (OUT / "demo.css").write_text(CSS, encoding="utf-8")

    head = '<link rel="stylesheet" href="demo.css">\n<script src="demo-shim.js"></script>\n'
    for route, filename in PAGES.items():
        r = client.get(route)
        r.raise_for_status()
        html = rewrite(r.text)
        html = html.replace("Sistema en línea", "Demo estática")
        html = html.replace("</head>", head + "</head>", 1)
        html = re.sub(r"(<body[^>]*>)", lambda m: m.group(1) + banner(snapshot), html, count=1)
        (OUT / filename).write_text(html, encoding="utf-8")

    print(f"Demo estática generada en {OUT.relative_to(ROOT)} (datos hasta {snapshot})")


if __name__ == "__main__":
    main()
