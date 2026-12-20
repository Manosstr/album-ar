# Album AR ✦ Η βάφτιση του Λευτέρη

WebAR εμπειρία για το τυπωμένο άλμπουμ (22 δισέλιδα · 44 σελίδες).
Ο επισκέπτης σκανάρει το **QR** → ανοίγει η σελίδα → πατάει «Ξεκίνα» → στοχεύει
οποιαδήποτε σελίδα του άλμπουμ με την κάμερα και αυτή **ζωντανεύει**: η φωτογραφία
ξεπροβάλλει με λάμψη, φωτεινό πλαίσιο, λεζάντα και εφέ ανάλογα με το περιεχόμενο
(μπαλόνια, κομφετί, καρδιές, κεριά, περιστέρια, φυσαλίδες, πεταλούδες, πυροτεχνήματα…).

Τεχνολογία: [MindAR](https://github.com/hiukim/mind-ar-js) (image tracking) + three.js.
Όλα είναι στατικά αρχεία, χωρίς backend → GitHub Pages.

## Δομή

```
album ar/
├─ site/                     ← ό,τι ανεβαίνει στο GitHub Pages
│  ├─ index.html             αρχική (landing) – εδώ οδηγεί το QR
│  ├─ ar.html                κάμερα / σκανάρισμα
│  ├─ css/style.css
│  ├─ js/config.js           ✏️ τίτλος, λεζάντες & εφέ ανά σελίδα
│  ├─ js/effects.js          όλα τα animations (three.js)
│  ├─ js/ar.js               σύνδεση MindAR ↔ εφέ, UI
│  ├─ js/sound.js            μαγικοί ήχοι (WebAudio, χωρίς αρχεία)
│  ├─ assets/pages/          οι 44 σελίδες (υφές για τα εφέ)
│  ├─ assets/targets/        targets.mind(.gz) – τα «δακτυλικά αποτυπώματα» των σελίδων
│  └─ vendor/                MindAR, three.js, qrcode (τοπικά, χωρίς CDN)
├─ source/
│  ├─ album.pdf              το PDF εκτύπωσης (δεν ανεβαίνει στο git)
│  └─ pages/                 σελίδες 512px + index.json (σειρά στόχων)
├─ tools/                    οι «αλγόριθμοι»
│  ├─ extract_pages.py       PDF → σελίδες (κόβει κάθε δισέλιδο στα δύο)
│  ├─ compile.html           compiler στόχων στον browser
│  ├─ compile_targets.py     ίδιο, αυτόματα με headless Chrome
│  └─ make_qr.mjs            QR για εκτύπωση (print/)
├─ .github/workflows/deploy.yml   αυτόματο deploy σε κάθε push στο main
└─ site.config.json          η διεύθυνση του site (για το QR)
```

## Deploy στο GitHub Pages (μία φορά)

1. Φτιάξε κενό repo στο GitHub με όνομα **album-ar**.
2. Μέσα στον φάκελο `D:\album ar`:
   ```bash
   git add .
   git commit -m "Album AR"
   git branch -M main
   git remote add origin https://github.com/<USERNAME>/album-ar.git
   git push -u origin main
   ```
3. GitHub → repo → **Settings → Pages → Source: GitHub Actions**.
4. Σε ~1 λεπτό: `https://<USERNAME>.github.io/album-ar/`

Κάθε επόμενο `git push` ξανακάνει deploy μόνο του.

## QR για το άλμπουμ

Βάλε τη διεύθυνση στο `site.config.json` και:
```bash
npm install
npm run qr
```
Βγαίνουν στο `print/`: `qr.png` (2400px), `qr.svg` και `qr-card.svg` (καρτούλα με οδηγίες).
Τύπωσέ το τουλάχιστον 3×3 cm.

## Τοπική δοκιμή

```bash
npm start            # http://localhost:8080
```
Η κάμερα στο κινητό θέλει **HTTPS** – δοκίμασε κατευθείαν στο GitHub Pages
(ή με `npx localtunnel --port 8080`).

## Αλλαγές

- **Λεζάντες / εφέ**: `site/js/config.js` – θέματα: `balloons, confetti, hearts, sparkle, golden, candles, doves, bubbles, butterflies, fireworks, stars`.
- **Νέο άλμπουμ / αλλαγμένες σελίδες**:
  ```bash
  pip install pymupdf pillow playwright && playwright install chromium
  python tools/extract_pages.py source/album.pdf
  python tools/compile_targets.py
  ```
  και μετά ενημέρωσε το `site/js/config.js` αν άλλαξε ο αριθμός σελίδων.

## Συμβουλές για καλό σκανάρισμα
Καλό φως, όχι γυαλάδες πάνω στη σελίδα, να φαίνεται ολόκληρη η σελίδα στην κάμερα.
Σελίδες με πολύ λευκό και μικρή φωτογραφία (π.χ. 44) πιάνονται λίγο πιο κοντά.
