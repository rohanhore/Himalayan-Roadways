"""Preview the game via HTTP on this computer. Serves only index.html."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import webbrowser

game = Path(__file__).resolve().parent.parent / 'index.html'

class GamePage(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path.split('?')[0] not in ('/', '/index.html'):
            self.send_error(404)
            return
        with game.open('rb') as f:
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(game.stat().st_size))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            shutil.copyfileobj(f, self.wfile)

def preview():
    try:
        server = ThreadingHTTPServer(('127.0.0.1', 8765), GamePage)
    except OSError:
        server = ThreadingHTTPServer(('127.0.0.1', 0), GamePage)
    with server:
        url = f'http://127.0.0.1:{server.server_port}/'
        print(f'Open {url} in your browser. Press Control+C to stop.')
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

if __name__ == '__main__':
    preview()
