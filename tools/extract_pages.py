"""Παίρνει το PDF του άλμπουμ (διπλές σελίδες / spreads) και φτιάχνει:
  source/pages/pXXL.jpg, pXXR.jpg  -> 512px, για το compile των στόχων AR
  site/assets/pages/...            -> 512px, υφές για τα εφέ στο site
  source/pages/index.json          -> σειρά στόχων (ίδια με config.js)
Χρήση:  pip install pymupdf pillow
        python tools/extract_pages.py source/album.pdf
Μετά:   python tools/compile_targets.py
"""
import io, json, pathlib, sys
import fitz  # PyMuPDF
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
pdf = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / "source" / "album.pdf")
SRC = ROOT / "source" / "pages"; TEX = ROOT / "site" / "assets" / "pages"
SRC.mkdir(parents=True, exist_ok=True); TEX.mkdir(parents=True, exist_ok=True)

names = []
doc = fitz.open(pdf)
for i, page in enumerate(doc, 1):
    pix = page.get_pixmap(dpi=110)
    im = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
    w, h = im.size
    halves = [("L", (0, 0, w // 2, h)), ("R", (w // 2, 0, w, h))] if w > h * 1.3 else [("", (0, 0, w, h))]
    for side, box in halves:
        name = f"p{i:02d}{side}"
        p = im.crop(box)
        small = p.resize((512, round(512 * p.height / p.width)), Image.LANCZOS)
        small.save(SRC / f"{name}.jpg", quality=90)
        small.save(TEX / f"{name}.jpg", quality=80)
        names.append(name)
(SRC / "index.json").write_text(json.dumps(names))
print(f"{len(names)} σελίδες από {len(doc)} spreads. Θυμήσου να ενημερώσεις το site/js/config.js")
