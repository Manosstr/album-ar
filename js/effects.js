// ─────────────────────────────────────────────────────────────
//  Εφέ AR. Κάθε σελίδα παίρνει:
//   1. "ζωντάνεμα" της ίδιας της σελίδας (ξεπροβάλλει, λάμψη)
//   2. φωτεινό πλαίσιο που πάλλεται
//   3. λεζάντα που ανεβαίνει από πάνω
//   4. θέμα σωματιδίων (μπαλόνια, περιστέρια, φυσαλίδες…)
//  Μονάδες: πλάτος σελίδας = 1, z = προς τον θεατή.
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three';

const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[(Math.random() * arr.length) | 0];
const ease = t => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
const easeBack = t => { t = Math.min(Math.max(t, 0), 1); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// ── Procedural textures (canvas) ─────────────────────────────
const texCache = {};
function canvasTex(key, size, draw) {
  if (texCache[key]) return texCache[key];
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return (texCache[key] = t);
}
const TEX = {
  glow: () => canvasTex('glow', 128, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.6)');
    r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s);
  }),
  star: () => canvasTex('star', 128, (g, s) => {
    const c = s / 2; const r = g.createRadialGradient(c, c, 0, c, c, c * .5);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, s, s);
    g.fillStyle = 'white'; g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, rr = i % 2 ? c * .12 : c * .95;
      g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr);
    }
    g.closePath(); g.globalAlpha = .9; g.fill();
  }),
  heart: () => canvasTex('heart', 128, (g, s) => {
    g.translate(s / 2, s / 2 + 6); g.scale(s / 128, s / 128);
    g.shadowColor = 'rgba(255,255,255,.8)'; g.shadowBlur = 12;
    g.fillStyle = 'white'; g.beginPath(); g.moveTo(0, 38);
    g.bezierCurveTo(-60, -2, -40, -58, 0, -26); g.bezierCurveTo(40, -58, 60, -2, 0, 38); g.fill();
  }),
  flame: () => canvasTex('flame', 128, (g, s) => {
    const r = g.createRadialGradient(64, 80, 2, 64, 72, 60);
    r.addColorStop(0, 'rgba(255,255,230,1)'); r.addColorStop(.3, 'rgba(255,210,90,.95)');
    r.addColorStop(.6, 'rgba(255,120,20,.5)'); r.addColorStop(1, 'rgba(255,80,0,0)');
    g.fillStyle = r; g.beginPath(); g.moveTo(64, 4);
    g.bezierCurveTo(100, 50, 104, 120, 64, 124); g.bezierCurveTo(24, 120, 28, 50, 64, 4); g.fill();
  }),
  bubble: () => canvasTex('bubble', 128, (g, s) => {
    const c = s / 2;
    const r = g.createRadialGradient(c, c, c * .7, c, c, c * .98);
    r.addColorStop(0, 'rgba(255,255,255,0.03)'); r.addColorStop(.7, 'rgba(180,230,255,.35)');
    r.addColorStop(.85, 'rgba(255,190,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.beginPath(); g.arc(c, c, c * .98, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(c - 22, c - 24, 13, 7, -.7, 0, 7); g.fill();
  }),
  ray: () => canvasTex('ray', 128, (g, s) => {
    const r = g.createLinearGradient(0, 0, 0, s);
    r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(.6, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    const h = g.createLinearGradient(0, 0, s, 0);
    g.fillStyle = r; g.fillRect(s * .3, 0, s * .4, s);
    h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = h; g.fillRect(0, 0, s, s);
  }),
  doveWing: () => canvasTex('doveWing', 256, (g, s) => {
    // wing anchored at left edge (hinge), feathers to the right
    g.fillStyle = 'white'; g.shadowColor = 'rgba(200,220,255,.9)'; g.shadowBlur = 10;
    g.beginPath(); g.moveTo(8, 150);
    g.bezierCurveTo(80, 60, 180, 40, 246, 70);
    for (let i = 0; i < 6; i++) g.lineTo(240 - i * 30, 92 + i * 9), g.lineTo(225 - i * 30, 108 + i * 8);
    g.bezierCurveTo(80, 175, 40, 175, 8, 168); g.closePath(); g.fill();
  }),
  doveBody: () => canvasTex('doveBody', 256, (g) => {
    g.fillStyle = 'white'; g.shadowColor = 'rgba(200,220,255,.9)'; g.shadowBlur = 10;
    g.beginPath(); g.ellipse(128, 120, 26, 70, 0, 0, 7); g.fill();          // body
    g.beginPath(); g.arc(128, 48, 20, 0, 7); g.fill();                       // head
    g.beginPath(); g.moveTo(108, 180); g.lineTo(128, 240); g.lineTo(148, 180); g.fill(); // tail
    g.fillStyle = '#f0b860'; g.beginPath(); g.moveTo(122, 30); g.lineTo(128, 16); g.lineTo(134, 30); g.fill();
  }),
  bflyWing: (hue) => canvasTex('bfly' + hue, 128, (g) => {
    const r = g.createRadialGradient(10, 64, 4, 30, 64, 110);
    r.addColorStop(0, `hsl(${hue},90%,85%)`); r.addColorStop(.5, `hsl(${hue},85%,60%)`); r.addColorStop(1, `hsl(${(hue + 40) % 360},80%,40%)`);
    g.fillStyle = r; g.beginPath(); g.moveTo(4, 64);
    g.bezierCurveTo(30, -10, 130, 0, 110, 50); g.bezierCurveTo(100, 70, 60, 64, 4, 66);
    g.bezierCurveTo(60, 70, 110, 90, 90, 118); g.bezierCurveTo(60, 130, 20, 100, 4, 66); g.fill();
    g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(80, 34, 7, 0, 7); g.arc(70, 100, 5, 0, 7); g.fill();
  }),
};

function sprite(tex, color, size, additive = true, opacity = 1) {
  const m = new THREE.SpriteMaterial({
    map: tex, color: new THREE.Color(color), transparent: true, opacity, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const s = new THREE.Sprite(m); s.scale.setScalar(size); return s;
}

// ── Page "come alive" shader ─────────────────────────────────
const pageVS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const pageFS = `
uniform sampler2D map; uniform float uTime; uniform float uReveal; uniform vec3 uTint; uniform float uFade;
varying vec2 vUv;
void main(){
  vec4 c = texture2D(map, vUv);
  float d = distance(vUv, vec2(.5));
  float inside = smoothstep(uReveal, uReveal - .1, d);
  float ring = smoothstep(.05, 0., abs(d - uReveal)) * step(uReveal, .8);
  float sweep = smoothstep(.06, 0., abs(vUv.x * .7 + vUv.y * .3 - (fract(uTime * .18) * 1.8 - .4)));
  vec3 col = c.rgb + uTint * ring * 1.4 + vec3(1.) * sweep * .16;
  gl_FragColor = vec4(col, inside * uFade);
  #include <colorspace_fragment>
}`;
const frameFS = `
uniform float uTime; uniform vec3 uTint; uniform float uFade; uniform vec2 uSize;
varying vec2 vUv;
float sdBox(vec2 p, vec2 b){ vec2 q = abs(p) - b; return length(max(q,0.)) + min(max(q.x,q.y),0.); }
void main(){
  vec2 p = (vUv - .5) * uSize;
  float d = sdBox(p, uSize * .5 - .06);
  float glow = exp(-abs(d) * 38.) * (0.75 + .25 * sin(uTime * 3. + atan(p.y, p.x) * 3.));
  float line = smoothstep(.006, 0., abs(d));
  float a = (glow * .9 + line) * uFade;
  gl_FragColor = vec4(uTint * (glow + line * 1.5), a);
  #include <colorspace_fragment>
}`;

// ── Caption ──────────────────────────────────────────────────
function captionMesh(text, tint) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 200;
  const g = c.getContext('2d');
  g.font = 'italic 600 82px "GFS Didot", "Noto Serif", Georgia, serif';
  const w = Math.min(980, g.measureText(text).width + 120);
  const x0 = (1024 - w) / 2;
  g.fillStyle = 'rgba(15,12,30,.55)';
  g.beginPath(); g.roundRect(x0, 30, w, 140, 70); g.fill();
  g.strokeStyle = tint; g.lineWidth = 3; g.globalAlpha = .9; g.stroke(); g.globalAlpha = 1;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = tint; g.shadowBlur = 24; g.fillStyle = '#fff';
  g.fillText(text, 512, 104, 940);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 200 / 1024),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0 }));
  return m;
}

// ── Theme builders ───────────────────────────────────────────
// each returns { group, update(dt, t, age) }
const H = 0.5; // half page

function makePool(count, spawn, step) {
  const items = [];
  for (let i = 0; i < count; i++) items.push(spawn(i, true));
  return {
    items,
    update(dt, t, age) { for (let i = 0; i < items.length; i++) { if (step(items[i], dt, t, age) === false) { items[i].obj.parent?.remove(items[i].obj); items[i] = spawn(i, false); } } },
  };
}

function balloons(group) {
  const colors = ['#7ccf5b', '#a6e27f', '#f6a04d', '#ffffff', '#4fb3a5', '#f7c873'];
  const geo = new THREE.SphereGeometry(0.06, 24, 18); geo.scale(1, 1.18, 1);
  const knot = new THREE.ConeGeometry(0.012, 0.02, 8);
  const pool = makePool(16, (i, first) => {
    const o = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: pick(colors), roughness: .25, metalness: .05, transparent: true, opacity: 0 });
    const b = new THREE.Mesh(geo, mat); o.add(b);
    const k = new THREE.Mesh(knot, mat); k.position.y = -0.075; k.rotation.x = Math.PI; o.add(k);
    const pts = []; for (let j = 0; j < 10; j++) pts.push(new THREE.Vector3(Math.sin(j) * .006, -0.085 - j * .022, 0));
    const str = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
    o.add(str);
    const s = rand(.7, 1.25); o.scale.setScalar(s);
    o.position.set(rand(-.45, .45), rand(-.55, -.2), rand(.02, .12));
    group.add(o);
    return { obj: o, mat, str, vy: rand(.07, .14), vz: rand(.03, .09), ph: rand(0, 6), life: first ? -rand(0, 2.5) : 0 };
  }, (p, dt, t) => {
    p.life += dt; if (p.life < 0) return;
    const o = p.obj; o.position.y += p.vy * dt; o.position.z += p.vz * dt;
    o.position.x += Math.sin(t * 1.3 + p.ph) * .02 * dt; o.rotation.z = Math.sin(t * 1.6 + p.ph) * .18;
    const a = Math.min(1, p.life * 2) * (o.position.y > .7 ? Math.max(0, 1 - (o.position.y - .7) * 3) : 1);
    p.mat.opacity = a; p.str.material.opacity = a * .7;
    if (o.position.y > 1.05) return false;
  });
  return pool;
}

function confetti(group, palette = ['#f6a04d', '#7ccf5b', '#ffffff', '#ffd25a', '#5fc6ff', '#ff7bac']) {
  const geo = new THREE.PlaneGeometry(.022, .012);
  return makePool(110, (i, first) => {
    const mat = new THREE.MeshBasicMaterial({ color: pick(palette), side: THREE.DoubleSide, transparent: true });
    const m = new THREE.Mesh(geo, mat);
    // burst from center first, then gentle rain
    const burst = first;
    m.position.set(burst ? rand(-.05, .05) : rand(-.55, .55), burst ? rand(-.05, .05) : rand(.4, .6), burst ? .05 : rand(.25, .5));
    group.add(m);
    const ang = rand(0, Math.PI * 2), sp = rand(.3, .8);
    return {
      obj: m, mat, life: 0, max: rand(3, 5),
      v: burst ? new THREE.Vector3(Math.cos(ang) * sp, Math.sin(ang) * sp, rand(.3, .8)) : new THREE.Vector3(rand(-.03, .03), -rand(.08, .16), -rand(.02, .06)),
      r: new THREE.Vector3(rand(-8, 8), rand(-8, 8), rand(-8, 8)),
    };
  }, (p, dt, t) => {
    p.life += dt; const o = p.obj;
    p.v.multiplyScalar(Math.pow(.35, dt)); p.v.y -= .12 * dt; p.v.z -= .05 * dt;
    o.position.addScaledVector(p.v, dt);
    o.rotation.x += p.r.x * dt; o.rotation.y += p.r.y * dt; o.rotation.z += p.r.z * dt;
    p.mat.opacity = Math.min(1, (p.max - p.life) * 2);
    if (p.life > p.max || o.position.z < 0) return false;
  });
}

function floaters(group, { tex, colors, count = 40, size = [.03, .07], vy = [.05, .12], vz = [.02, .08], wobble = .04, area = .5, additive = true, twinkle = 0, life = [2.5, 4.5], spin = 0 }) {
  return makePool(count, (i, first) => {
    const s = sprite(tex(), pick(colors), rand(...size), additive, 0);
    s.position.set(rand(-area, area), rand(-area, area * .6), rand(0.01, .08));
    s.material.rotation = rand(-.4, .4);
    group.add(s);
    return { obj: s, base: s.scale.x, vy: rand(...vy), vz: rand(...vz), ph: rand(0, 7), life: first ? -rand(0, 2) : 0, max: rand(...life) };
  }, (p, dt, t) => {
    p.life += dt; if (p.life < 0) return;
    const o = p.obj; o.position.y += p.vy * dt; o.position.z += p.vz * dt;
    o.position.x += Math.sin(t * 2 + p.ph) * wobble * dt;
    if (spin) o.material.rotation += spin * dt;
    const k = p.life / p.max;
    let a = Math.min(1, p.life * 3) * Math.min(1, (1 - k) * 3);
    if (twinkle) a *= .55 + .45 * Math.sin(t * twinkle + p.ph * 3);
    o.material.opacity = Math.max(0, a);
    o.scale.setScalar(p.base * (0.6 + .4 * Math.min(1, p.life * 2)));
    if (p.life > p.max) return false;
  });
}

function rays(group, color, n = 7) {
  const items = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.18, 1.4),
      new THREE.MeshBasicMaterial({ map: TEX.ray(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, side: THREE.DoubleSide }));
    m.position.set(rand(-.35, .35), .35, .25); m.rotation.z = rand(-.5, .5); m.rotation.x = -.5;
    group.add(m); items.push({ m, ph: rand(0, 7), sp: rand(.3, .7) });
  }
  return { update(dt, t, age) { for (const r of items) r.m.material.opacity = Math.min(1, age * .6) * (.18 + .14 * Math.sin(t * r.sp + r.ph)); } };
}

function candles(group) {
  const flames = floaters(group, { tex: TEX.flame, colors: ['#ffd27a', '#ffb347', '#fff0b3'], count: 14, size: [.05, .09], vy: [.02, .05], vz: [.01, .04], wobble: .02, life: [3, 5], additive: true });
  const halo = floaters(group, { tex: TEX.glow, colors: ['#ffb347', '#ffd27a'], count: 14, size: [.15, .25], vy: [.02, .05], vz: [.01, .03], wobble: .02, life: [3, 5], twinkle: 9 });
  const dust = floaters(group, { tex: TEX.star, colors: ['#ffe7a8'], count: 30, size: [.015, .03], vy: [.03, .08], vz: [.05, .12], twinkle: 6 });
  return { update(dt, t, a) { flames.update(dt, t, a); halo.update(dt, t, a); dust.update(dt, t, a); } };
}

function doves(group) {
  const wingGeo = new THREE.PlaneGeometry(.16, .16); wingGeo.translate(.08, 0, 0);
  const bodyGeo = new THREE.PlaneGeometry(.1, .1);
  const mk = () => new THREE.MeshBasicMaterial({ map: TEX.doveWing(), transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0 });
  const pool = makePool(5, (i, first) => {
    const o = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, new THREE.MeshBasicMaterial({ map: TEX.doveBody(), transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0 }));
    const wl = new THREE.Group(), wr = new THREE.Group();
    const ml = new THREE.Mesh(wingGeo, mk()); wl.add(ml);
    const mr = new THREE.Mesh(wingGeo, mk()); mr.scale.x = -1; wr.add(mr);
    wl.position.x = .01; wr.position.x = -.01;
    o.add(body, wl, wr);
    o.position.set(rand(-.25, .25), rand(-.35, -.1), rand(.05, .15));
    const dir = new THREE.Vector3(rand(-.6, .6), 1, rand(.4, .9)).normalize().multiplyScalar(rand(.12, .2));
    o.rotation.z = -Math.atan2(dir.x, dir.y);
    o.scale.setScalar(rand(.8, 1.2));
    group.add(o);
    return { obj: o, wl, wr, mats: [body.material, ml.material, mr.material], dir, ph: rand(0, 6), life: first ? -i * .6 : 0 };
  }, (p, dt, t) => {
    p.life += dt; if (p.life < 0) return;
    const o = p.obj; o.position.addScaledVector(p.dir, dt);
    const f = Math.sin(t * 11 + p.ph);
    p.wl.rotation.y = f * .9; p.wr.rotation.y = -f * .9;
    o.position.z += Math.max(0, f) * .02 * dt;
    const a = Math.min(1, p.life * 2) * Math.max(0, Math.min(1, (5 - p.life)));
    p.mats.forEach(m => m.opacity = a);
    if (p.life > 5) return false;
  });
  const r = rays(group, '#fff4d6', 6);
  const sp = floaters(group, { tex: TEX.star, colors: ['#ffffff', '#fff3c4'], count: 26, size: [.015, .035], twinkle: 7 });
  return { update(dt, t, a) { pool.update(dt, t, a); r.update(dt, t, a); sp.update(dt, t, a); } };
}

function butterflies(group) {
  const geo = new THREE.PlaneGeometry(.09, .09); geo.translate(.045, 0, 0);
  const pool = makePool(9, (i, first) => {
    const hue = pick([200, 280, 330, 45, 160]);
    const o = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ map: TEX.bflyWing(hue), transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0 });
    const wl = new THREE.Mesh(geo, mat), wr = new THREE.Mesh(geo, mat); wr.scale.x = -1;
    const gl = new THREE.Group(); gl.add(wl); const gr = new THREE.Group(); gr.add(wr);
    o.add(gl, gr);
    o.position.set(rand(-.4, .4), rand(-.4, .3), rand(.03, .1));
    o.scale.setScalar(rand(.7, 1.2));
    group.add(o);
    return { obj: o, gl, gr, mat, ph: rand(0, 6), c: o.position.clone(), life: first ? -rand(0, 1.5) : 0, max: rand(5, 8) };
  }, (p, dt, t) => {
    p.life += dt; if (p.life < 0) return;
    const f = Math.sin(t * 14 + p.ph);
    p.gl.rotation.y = f * 1.1; p.gr.rotation.y = -f * 1.1;
    const k = p.life;
    p.obj.position.set(p.c.x + Math.sin(k * .9 + p.ph) * .15, p.c.y + Math.sin(k * 1.3 + p.ph) * .1 + k * .03, p.c.z + k * .03 + Math.max(0, f) * .01);
    p.obj.rotation.z = Math.cos(k * .9 + p.ph) * .6;
    p.mat.opacity = Math.min(1, p.life * 2) * Math.min(1, (p.max - p.life) * 2);
    if (p.life > p.max) return false;
  });
  const petals = floaters(group, { tex: TEX.glow, colors: ['#ffd1e8', '#fff', '#c8f0ff'], count: 30, size: [.02, .04], twinkle: 5 });
  return { update(dt, t, a) { pool.update(dt, t, a); petals.update(dt, t, a); } };
}

function fireworks(group) {
  const colors = ['#ffd25a', '#ff7bac', '#5fc6ff', '#a6ff8f', '#ffffff', '#f6a04d'];
  const bursts = [];
  let next = 0;
  function burst() {
    const c = new THREE.Vector3(rand(-.35, .35), rand(-.1, .45), rand(.25, .45));
    const color = pick(colors); const parts = [];
    for (let i = 0; i < 36; i++) {
      const s = sprite(TEX.star(), color, .035); s.position.copy(c); group.add(s);
      const v = new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(.25, .4));
      parts.push({ s, v });
    }
    const flash = sprite(TEX.glow(), color, .4); flash.position.copy(c); group.add(flash);
    bursts.push({ parts, flash, life: 0 });
  }
  const conf = confetti(group);
  return {
    update(dt, t, age) {
      conf.update(dt, t, age);
      next -= dt; if (next <= 0) { burst(); next = rand(.5, 1.1); }
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i]; b.life += dt;
        b.flash.material.opacity = Math.max(0, 1 - b.life * 4);
        for (const p of b.parts) {
          p.v.multiplyScalar(Math.pow(.25, dt)); p.v.y -= .08 * dt;
          p.s.position.addScaledVector(p.v, dt);
          p.s.material.opacity = Math.max(0, 1 - b.life / 1.6) * (.6 + .4 * Math.sin(b.life * 30 + p.v.x * 50));
        }
        if (b.life > 1.6) { b.parts.forEach(p => group.remove(p.s)); group.remove(b.flash); bursts.splice(i, 1); }
      }
    },
  };
}

export const THEMES = {
  balloons:    { tint: '#9be27a', build: g => { const b = balloons(g); const c = confetti(g); return { update: (...a) => { b.update(...a); c.update(...a); } }; } },
  confetti:    { tint: '#ffd25a', build: g => { const c = confetti(g); const s = floaters(g, { tex: TEX.star, colors: ['#fff', '#ffd25a'], count: 25, size: [.02, .04], twinkle: 8 }); return { update: (...a) => { c.update(...a); s.update(...a); } }; } },
  hearts:      { tint: '#ff8fb8', build: g => floaters(g, { tex: TEX.heart, colors: ['#ff6f9f', '#ff9cc0', '#ffd0e0', '#ff4f7f'], count: 34, size: [.04, .09], additive: false, wobble: .06 }) },
  sparkle:     { tint: '#8fd8ff', build: g => floaters(g, { tex: TEX.star, colors: ['#bfe9ff', '#ffffff', '#7cc8ff', '#ffe9a8'], count: 60, size: [.02, .06], twinkle: 8, spin: .6 }) },
  stars:       { tint: '#ffe17a', build: g => { const a = floaters(g, { tex: TEX.star, colors: ['#ffe17a', '#ffffff', '#ffd1f0'], count: 70, size: [.02, .07], vy: [.12, .25], vz: [.05, .15], twinkle: 10, spin: 1 }); const r = rays(g, '#fff1b8', 5); return { update: (...x) => { a.update(...x); r.update(...x); } }; } },
  golden:      { tint: '#ffcc66', build: g => { const a = floaters(g, { tex: TEX.glow, colors: ['#ffcc66', '#ffe2a0', '#fff6d8'], count: 60, size: [.015, .045], vy: [.02, .06], vz: [.03, .1], twinkle: 4 }); const r = rays(g, '#ffd98a', 7); return { update: (...x) => { a.update(...x); r.update(...x); } }; } },
  candles:     { tint: '#ffb347', build: candles },
  doves:       { tint: '#fff4d6', build: doves },
  bubbles:     { tint: '#8fe3ff', build: g => floaters(g, { tex: TEX.bubble, colors: ['#ffffff'], count: 40, size: [.03, .1], vy: [.04, .1], vz: [.04, .12], wobble: .08, additive: false, life: [3, 6] }) },
  butterflies: { tint: '#d9a6ff', build: butterflies },
  fireworks:   { tint: '#ff7bac', build: fireworks },
};

// ── Public: one effect per page ──────────────────────────────
const loader = new THREE.TextureLoader();

export function createPageEffect(page, aspect /* height/width */) {
  const theme = THEMES[page.theme] || THEMES.sparkle;
  const tint = new THREE.Color(theme.tint);
  const root = new THREE.Group();
  const h = aspect;

  // 1) living page
  const tex = loader.load(page.tex); tex.colorSpace = THREE.SRGBColorSpace;
  const pageMat = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, uTime: { value: 0 }, uReveal: { value: 0 }, uTint: { value: tint }, uFade: { value: 1 } },
    vertexShader: pageVS, fragmentShader: pageFS, transparent: true, depthWrite: false,
  });
  const pageMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, h), pageMat);
  root.add(pageMesh);

  // 2) glowing frame (a bit bigger than the page)
  const fw = 1.14, fh = h + .14;
  const frameMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uTint: { value: tint }, uFade: { value: 0 }, uSize: { value: new THREE.Vector2(fw, fh) } },
    vertexShader: pageVS, fragmentShader: frameFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const frame = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), frameMat);
  frame.position.z = -.001; root.add(frame);

  // 3) caption
  const cap = captionMesh(page.caption, theme.tint);
  cap.scale.setScalar(.9);
  root.add(cap);

  // 4) particles
  const fx = new THREE.Group(); root.add(fx);
  const sys = theme.build(fx);

  let age = 0;
  return {
    group: root,
    tint: theme.tint,
    reset() { age = 0; },
    update(dt, t) {
      age += dt;
      pageMat.uniforms.uTime.value = t;
      pageMat.uniforms.uReveal.value = ease(age / 1.1) * .9;
      // page pops forward & breathes
      const pop = easeBack(age / .9);
      pageMesh.position.z = .04 * pop + Math.sin(t * 1.4) * .006;
      pageMesh.rotation.x = Math.sin(t * .9) * .03 * pop;
      pageMesh.rotation.y = Math.cos(t * .7) * .03 * pop;
      pageMesh.scale.setScalar(.96 + .04 * pop);
      frameMat.uniforms.uTime.value = t;
      frameMat.uniforms.uFade.value = ease((age - .3) / .8);
      // caption rises above top edge
      const c = ease((age - .7) / 1);
      cap.material.opacity = c;
      cap.position.set(0, h / 2 + .03 + .1 * c, .08 + .06 * c);
      cap.rotation.x = -.35 * (1 - c);
      sys.update(dt, t, age);
    },
  };
}
