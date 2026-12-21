"""Local API server for `npm run dev`: serves api/series.py and api/wdi.py on port 8010."""

from http.server import ThreadingHTTPServer
from pathlib import Path
import importlib.util, sys

ROOT = Path(__file__).resolve().parent.parent


def load(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / "api" / (name + ".py"))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.handler


ROUTES = {"/api/series": load("series"), "/api/wdi": load("wdi")}


class Router(ROUTES["/api/series"]):
    def do_GET(self):
        target = ROUTES.get(self.path.split("?", 1)[0])
        if not target:
            self.send_error(404)
            return
        target.do_GET(self)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8010
    print(f"AzərDash API on http://127.0.0.1:{port}")
    ThreadingHTTPServer(("127.0.0.1", port), Router).serve_forever()
