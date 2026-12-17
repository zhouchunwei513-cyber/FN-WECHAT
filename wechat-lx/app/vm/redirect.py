#!/usr/bin/env python3
# 6080 HTTP 跳板：302 到 https://同主机:6081  （Selkies 需要安全上下文才能出画）
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("REDIR_PORT", "6080"))
HTTPS = int(os.environ.get("REDIR_HTTPS_PORT", "6081"))

class H(BaseHTTPRequestHandler):
    def _do(self):
        host = self.headers.get("Host", "")
        h = host.split(":")[0] or "127.0.0.1"
        loc = "https://%s:%d%s" % (h, HTTPS, self.path)
        self.send_response(302)
        self.send_header("Location", loc)
        self.send_header("Content-Length", "0")
        self.end_headers()
    def do_GET(self): self._do()
    def do_HEAD(self): self._do()
    def do_POST(self): self._do()
    def log_message(self, *a): pass

ThreadingHTTPServer(("0.0.0.0", PORT), H).serve_forever()
