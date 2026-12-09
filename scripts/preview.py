#!/usr/bin/env python3
"""
LIPedia — Servidor local de pré-visualização (zero-build, stdlib pura).
Portável para Windows, macOS e Linux: valida dados, corrige MIME types,
evita cache e trata desconexões de navegador sem dependências externas.

Uso:
  python scripts/preview.py
  python3 scripts/preview.py --port 8080 --no-browser
"""

from __future__ import annotations

import argparse
import functools
import http.server
import os
import socket
import subprocess
import sys
import threading
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def configure_utf8_streams() -> None:
    """Evita UnicodeEncodeError em terminais Windows com encoding legado."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            try:
                stream.reconfigure(encoding="utf-8", errors="replace")
            except Exception:
                pass


class PreviewServer(http.server.ThreadingHTTPServer):
    """Servidor HTTP com reuso de porta, threads daemon e shutdown limpo."""

    allow_reuse_address = True
    daemon_threads = True

    def handle_error(self, request: object, client_address: object) -> None:
        exc = sys.exc_info()[1]
        if isinstance(exc, (BrokenPipeError, ConnectionResetError, ConnectionAbortedError)):
            return
        super().handle_error(request, client_address)


class PreviewHandler(http.server.SimpleHTTPRequestHandler):
    """Serve arquivos estáticos da raiz com MIME types corretos e sem cache."""

    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".geojson": "application/geo+json; charset=utf-8",
        ".svg": "image/svg+xml",
        ".png": "image/png",
        ".webp": "image/webp",
        ".ico": "image/x-icon",
        ".woff2": "font/woff2",
    }

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, format: str, *args: object) -> None:
        msg = format % args
        if " 404 " in msg or " 500 " in msg:
            print(f"[HTTP] {msg}", file=sys.stderr)


def run_validation() -> int:
    """Executa scripts/validate_data.py antes de subir o servidor."""
    validator = ROOT / "scripts" / "validate_data.py"
    if not validator.exists():
        return 0
    print("[1/2] Validando dados em data/ ...")
    env = {**os.environ, "PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8"}
    result = subprocess.run([sys.executable, str(validator)], cwd=str(ROOT), env=env)
    return result.returncode


def find_available_port(host: str, preferred_port: int, max_attempts: int = 20) -> int:
    """Encontra uma porta TCP livre a partir de preferred_port."""
    for port in range(preferred_port, preferred_port + max_attempts):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                sock.bind((host, port))
                return port
            except OSError:
                continue
    raise RuntimeError(
        f"Nenhuma porta livre encontrada entre {preferred_port} e {preferred_port + max_attempts - 1}."
    )


def open_browser_safely(url: str) -> None:
    """Abre o navegador padrão sem interromper o servidor caso falhe."""
    try:
        webbrowser.open(url)
    except Exception:
        pass


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Inicia o servidor local do LIPedia para testes.")
    parser.add_argument("--host", default="127.0.0.1", help="Endereço de bind (padrão: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8000, help="Porta inicial preferida (padrão: 8000)")
    parser.add_argument("--no-browser", action="store_true", help="Não abrir o navegador automaticamente")
    parser.add_argument("--skip-validate", action="store_true", help="Pular validação inicial dos dados")
    parser.add_argument("--allow-invalid", action="store_true", help="Iniciar mesmo se validate_data.py falhar")
    return parser.parse_args()


def main() -> int:
    configure_utf8_streams()
    if sys.version_info < (3, 7):
        print("[ERRO] É necessário Python 3.7 ou superior.", file=sys.stderr)
        return 1

    args = parse_args()
    if not args.skip_validate:
        code = run_validation()
        if code != 0 and not args.allow_invalid:
            print("\n[BLOQUEADO] Corrija os erros acima ou execute com --allow-invalid.", file=sys.stderr)
            return code

    port = find_available_port(args.host, args.port)
    browser_host = "127.0.0.1" if args.host in ("0.0.0.0", "::", "") else args.host
    url = f"http://{browser_host}:{port}/"
    handler = functools.partial(PreviewHandler, directory=str(ROOT))

    with PreviewServer((args.host, port), handler) as server:
        print(f"\n[2/2] LIPedia rodando localmente em: {url}")
        if args.host == "0.0.0.0":
            print(f"      Acessível na rede local pela porta {port}.")
        print("      Cache desativado para refletir alterações imediatamente ao atualizar (F5).")
        print("      Pressione Ctrl+C para encerrar.\n")

        if not args.no_browser:
            threading.Timer(0.35, open_browser_safely, args=(url,)).start()

        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\n[ENCERRADO] Servidor local finalizado.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
