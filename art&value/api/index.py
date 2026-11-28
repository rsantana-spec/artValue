"""
Función Serverless de Vercel (/api/index.py) para Art&Value.
Enruta todas las peticiones HTTP /api/* hacia api_bridge.py.
"""

import json
import os
import sys
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

import api_bridge  # noqa: E402


class handler(BaseHTTPRequestHandler):
    def _enviar_json(self, status: int, data: dict) -> None:
        cuerpo = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def _leer_body(self) -> dict:
        longitud = int(self.headers.get("Content-Length", "0") or "0")
        if longitud <= 0:
            return {}
        crudo = self.rfile.read(longitud).decode("utf-8")
        if not crudo.strip():
            return {}
        try:
            return json.loads(crudo)
        except json.JSONDecodeError:
            return {}

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        ruta = parsed.path.rstrip("/")

        if ruta == "/api/health":
            self._enviar_json(200, {"ok": True, "servicio": "Art&Value"})
            return

        if ruta == "/api/usuarios":
            res = api_bridge.manejar_accion("list_users", {})
            self._enviar_json(200 if res.get("ok") else 500, res)
            return

        if ruta == "/api/materiales":
            res = api_bridge.manejar_accion("get_catalog", {})
            self._enviar_json(200 if res.get("ok") else 500, res)
            return

        if ruta == "/api/cotizaciones":
            res = api_bridge.manejar_accion("list_quotes", {})
            self._enviar_json(200 if res.get("ok") else 500, res)
            return

        self._enviar_json(404, {"ok": False, "mensaje": "Ruta no encontrada."})

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        ruta = parsed.path.rstrip("/")
        datos = self._leer_body()

        if ruta == "/api/auth/login":
            res = api_bridge.manejar_accion("login", datos)
            self._enviar_json(200 if res.get("ok") else 401, res)
            return

        if ruta == "/api/auth/register":
            res = api_bridge.manejar_accion("register", datos)
            self._enviar_json(201 if res.get("ok") else 400, res)
            return

        if ruta == "/api/materiales":
            res = api_bridge.manejar_accion("add_material", datos)
            self._enviar_json(201 if res.get("ok") else 400, res)
            return

        if ruta == "/api/cotizaciones":
            res = api_bridge.manejar_accion("save_quote", datos)
            self._enviar_json(201 if res.get("ok") else 400, res)
            return

        if ruta == "/api/operaciones/calcular":
            res = api_bridge.manejar_accion("operations_calc", datos)
            self._enviar_json(200 if res.get("ok") else 400, res)
            return

        self._enviar_json(404, {"ok": False, "mensaje": "Ruta no encontrada."})

    def do_PUT(self) -> None:
        parsed = urlparse(self.path)
        ruta = parsed.path.rstrip("/")
        datos = self._leer_body()

        if ruta.startswith("/api/materiales/"):
            mat_id = ruta.split("/")[-1]
            try:
                datos["id"] = int(mat_id)
            except ValueError:
                self._enviar_json(400, {"ok": False, "mensaje": "ID inválido."})
                return
            res = api_bridge.manejar_accion("update_material", datos)
            self._enviar_json(200 if res.get("ok") else 400, res)
            return

        self._enviar_json(404, {"ok": False, "mensaje": "Ruta no encontrada."})

    def do_DELETE(self) -> None:
        parsed = urlparse(self.path)
        ruta = parsed.path.rstrip("/")
        query = parse_qs(parsed.query)
        datos = self._leer_body()

        if ruta.startswith("/api/materiales/"):
            mat_id = ruta.split("/")[-1]
            formato = (
                query.get("formato", [None])[0]
                or datos.get("formato")
                or "Tradicional"
            )
            try:
                id_num = int(mat_id)
            except ValueError:
                self._enviar_json(400, {"ok": False, "mensaje": "ID inválido."})
                return
            res = api_bridge.manejar_accion(
                "delete_material", {"id": id_num, "formato": formato}
            )
            self._enviar_json(200 if res.get("ok") else 400, res)
            return

        if ruta.startswith("/api/cotizaciones/"):
            cot_id = ruta.split("/")[-1]
            res = api_bridge.manejar_accion("delete_quote", {"id": cot_id})
            self._enviar_json(200 if res.get("ok") else 400, res)
            return

        self._enviar_json(404, {"ok": False, "mensaje": "Ruta no encontrada."})
