"""Preview the game via HTTP on this computer. Serves the game and its music folders."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import mimetypes
import re
import webbrowser

game = Path(__file__).resolve().parent.parent / 'index.html'

class GamePage(BaseHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split('?')[0]
        if path in ('/', '/index.html'):
            file = game
        elif re.fullmatch(r'/music/rj/(mira/(hindi|english)/(1[5-9]00|2000)|tara/(hindi|english)/(0[5-9]00|1[0-2]00))\.mp3', path):
            file = game.parent / path[1:]
        elif re.fullmatch(r'/(music/tracks/[A-Za-z-]+\.mp3|places/[a-z-]+\.(jpg|webp))', path):
            file = game.parent / path[1:]
        else:
            self.send_error(404)
            return
        if not file.is_file():
            self.send_error(404)
            return
        with file.open('rb') as f:
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8' if file == game else mimetypes.guess_type(file.name)[0])
            self.send_header('Content-Length', str(file.stat().st_size))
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
