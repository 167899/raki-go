"""Локальний перегляд: браузер щоразу перевіряє, чи змінився файл, тож правки видно одразу."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class FreshHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()


ThreadingHTTPServer(('127.0.0.1', 4190), partial(FreshHandler, directory='demo')).serve_forever()
