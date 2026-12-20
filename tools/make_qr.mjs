// Φτιάχνει το QR που θα τυπωθεί στο άλμπουμ.
// Χρήση:  npm run qr                 (παίρνει το siteUrl από site.config.json)
//         npm run qr -- https://...  (ή δώσε διεύθυνση)
import fs from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
const url = process.argv[2] || cfg.siteUrl;
if (!url || url.includes('USERNAME')) {
  console.error('Βάλε τη σωστή διεύθυνση στο site.config.json (siteUrl) ή δώσε την: npm run qr -- https://...');
  process.exit(1);
}
const out = path.join(root, 'print'); fs.mkdirSync(out, { recursive: true });
const opts = { errorCorrectionLevel: 'H', margin: 2, color: { dark: '#18153a', light: '#ffffff' } };

await QRCode.toFile(path.join(out, 'qr.png'), url, { ...opts, width: 2400 });
const svg = await QRCode.toString(url, { ...opts, type: 'svg' });
fs.writeFileSync(path.join(out, 'qr.svg'), svg);

// Κάρτα για εκτύπωση: QR + οδηγία
const inner = svg.replace(/^.*?<svg[^>]*>/s, '').replace(/<\/svg>\s*$/s, '');
const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1] || '0 0 33 33';
const n = +vb.split(' ')[2];
const card = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 760" width="600" height="760">
  <rect width="600" height="760" rx="36" fill="#ffffff"/>
  <text x="300" y="86" text-anchor="middle" font-family="GFS Didot, Georgia, serif" font-size="40" fill="#18153a">Σκάναρέ με ✦</text>
  <text x="300" y="128" text-anchor="middle" font-family="Commissioner, Arial, sans-serif" font-size="20" fill="#6b6385">και δες το άλμπουμ να ζωντανεύει</text>
  <svg x="90" y="160" width="420" height="420" viewBox="${vb}" shape-rendering="crispEdges">${inner}</svg>
  <text x="300" y="640" text-anchor="middle" font-family="Commissioner, Arial, sans-serif" font-size="18" fill="#6b6385">1. Άνοιξε την κάμερα του κινητού  2. Σκάναρε  3. Στόχευσε τις σελίδες</text>
  <text x="300" y="690" text-anchor="middle" font-family="Commissioner, Arial, sans-serif" font-size="14" fill="#9a93b0">${url}</text>
</svg>`;
fs.writeFileSync(path.join(out, 'qr-card.svg'), card);
console.log('QR για', url, '->', out, `(${n} modules)`);
