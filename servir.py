"""Sert le jeu sur ce PC : http://localhost:8020. Le jeu s'y installe et s'y joue hors ligne comme sur une adresse HTTPS."""
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Handler(SimpleHTTPRequestHandler):
    # Windows peut annoncer un .js comme du texte, ce que le navigateur refuse pour un module.
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".json": "application/json",
                      ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".svg": "image/svg+xml"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8020), partial(Handler, directory=str(Path(__file__).parent)))
    print("Carrière : http://localhost:8020 (Ctrl+C pour arrêter)")
    webbrowser.open("http://localhost:8020")
    server.serve_forever()
