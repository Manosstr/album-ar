"""Χτίζει το site/assets/targets/targets.mind χωρίς χέρια (headless Chrome).
Χρήση:  pip install playwright && playwright install chromium
        python tools/compile_targets.py
"""
import base64, gzip, functools, http.server, os, threading, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "site" / "assets" / "targets" / "targets.mind"

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{srv.server_address[1]}/tools/compile.html"
    with sync_playwright() as p:
        exe = os.environ.get("CHROME")
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        pg = b.new_page()
        pg.on("console", lambda m: print("[page]", m.text))
        pg.on("pageerror", lambda e: print("[error]", e))
        pg.on("requestfailed", lambda r: print("[fail]", r.url))
        pg.goto(url)
        pg.wait_for_function("window.compileAll", timeout=120000)
        b64 = pg.evaluate("""async () => {
            const buf = await window.compileAll();
            let s = ''; const u = new Uint8Array(buf);
            for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
            return btoa(s);
        }""")
        b.close()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_bytes(base64.b64decode(b64))
    gz = OUT.with_name(OUT.name + ".gz")
    gz.write_bytes(gzip.compress(OUT.read_bytes(), 9))
    print("OK ->", OUT, OUT.stat().st_size // 1024, "KB  +", gz.name, gz.stat().st_size // 1024, "KB")

if __name__ == "__main__":
    main()
