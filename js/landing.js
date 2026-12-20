// Αιωρούμενα αστεράκια στο φόντο της αρχικής σελίδας
const c = document.getElementById('sky'), g = c.getContext('2d');
let W, H, dots = [];
const resize = () => {
  const d = Math.min(devicePixelRatio, 2);
  W = c.width = innerWidth * d; H = c.height = innerHeight * d;
  dots = Array.from({ length: Math.round(innerWidth * innerHeight / 9000) }, () => ({
    x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.6 + .4) * d,
    v: (Math.random() * .25 + .05) * d, p: Math.random() * 7, gold: Math.random() < .35,
  }));
};
addEventListener('resize', resize); resize();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
(function loop(t) {
  g.clearRect(0, 0, W, H);
  for (const d of dots) {
    if (!reduce) { d.y -= d.v; if (d.y < -5) { d.y = H + 5; d.x = Math.random() * W; } }
    const a = .35 + .65 * Math.abs(Math.sin(t / 900 + d.p));
    g.fillStyle = d.gold ? `rgba(243,205,122,${a})` : `rgba(255,255,255,${a * .7})`;
    g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill();
  }
  requestAnimationFrame(loop);
})(0);

// QR για άνοιγμα στο κινητό (από τη διεύθυνση που βλέπεις τώρα)
const box = document.getElementById('qr');
if (box && window.qrcode) {
  const q = window.qrcode(0, 'M'); q.addData(location.href.split('#')[0]); q.make();
  box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
}
