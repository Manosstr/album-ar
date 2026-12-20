import * as THREE from 'three';
import { MindARThree } from '../vendor/mindar/mindar-image-three.prod.js';
import { ALBUM, PAGES } from './config.js';
import { createPageEffect } from './effects.js';
import { Sound } from './sound.js';

const $ = s => document.querySelector(s);
const ui = {
  loader: $('#loader'), bar: $('#loader .bar i'), pct: $('#loader .pct'), msg: $('#loader .msg'),
  start: $('#start'), startBtn: $('#startBtn'),
  scan: $('#scan'), found: $('#found'), foundCap: $('#found .cap'), foundNum: $('#found .num'),
  count: $('#count'), sound: $('#soundBtn'), error: $('#error'), errorMsg: $('#error .msg'),
};

// ── progress persistence (light, per device) ────────────────
const seenKey = 'albumar-seen';
let seen = new Set();
try { seen = new Set(JSON.parse(localStorage.getItem(seenKey) || '[]')); } catch {}
const saveSeen = () => { try { localStorage.setItem(seenKey, JSON.stringify([...seen])); } catch {} };
const renderCount = () => { ui.count.textContent = `✦ ${seen.size}/${PAGES.length}`; };
renderCount();

// ── download targets with progress (gz → fallback raw) ──────
async function fetchWithProgress(url, onProgress) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  const total = +res.headers.get('content-length') || 0;
  const reader = res.body.getReader(); const chunks = []; let got = 0;
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    chunks.push(value); got += value.length; if (total) onProgress(got / total);
  }
  return new Blob(chunks);
}
async function loadTargets() {
  const progress = p => { ui.bar.style.width = `${(p * 100).toFixed(0)}%`; ui.pct.textContent = `${(p * 100).toFixed(0)}%`; };
  if ('DecompressionStream' in window) {
    try {
      const gz = await fetchWithProgress(ALBUM.targetSrc + '.gz', progress);
      const raw = await new Response(gz.stream().pipeThrough(new DecompressionStream('gzip'))).blob();
      return URL.createObjectURL(raw);
    } catch (e) { console.warn('gz failed, raw fallback', e); }
  }
  return URL.createObjectURL(await fetchWithProgress(ALBUM.targetSrc, progress));
}

// ── AR ───────────────────────────────────────────────────────
let mindar, renderer, scene, camera;
const effects = new Array(PAGES.length).fill(null);
let active = -1;
const clock = new THREE.Clock();

async function init() {
  // fonts for captions
  try { await document.fonts.load('italic 600 40px "GFS Didot"'); } catch {}
  ui.msg.textContent = 'Κατεβάζουμε τη μαγεία του άλμπουμ…';
  const targetUrl = await loadTargets();
  ui.msg.textContent = 'Σχεδόν έτοιμο…';

  mindar = new MindARThree({
    container: $('#ar'),
    imageTargetSrc: targetUrl,
    maxTrack: 1,
    uiLoading: 'no', uiScanning: 'no', uiError: 'no',
    filterMinCF: 0.0001, filterBeta: 0.004,   // smoother but responsive
    warmupTolerance: 3, missTolerance: 6,
  });
  ({ renderer, scene, camera } = mindar);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 2.2));
  const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(.5, 1, 2); scene.add(dl);

  PAGES.forEach((page, i) => {
    const anchor = mindar.addAnchor(i);
    anchor.onTargetFound = () => onFound(i, anchor);
    anchor.onTargetLost = () => onLost(i);
  });

  ui.loader.classList.add('hide');
  ui.start.classList.remove('hide');
}

function onFound(i, anchor) {
  const page = PAGES[i];
  if (!effects[i]) {
    // page aspect from MindAR target (height / width)
    const t = mindar.controller?.markerDimensions?.[i];
    const aspect = t ? t[1] / t[0] : 1;
    effects[i] = createPageEffect(page, aspect);
    anchor.group.add(effects[i].group);
  }
  effects[i].reset();
  active = i;
  Sound.chime(page.theme);
  navigator.vibrate?.(35);
  if (!seen.has(page.id)) { seen.add(page.id); saveSeen(); renderCount(); ui.count.classList.add('bump'); setTimeout(() => ui.count.classList.remove('bump'), 600); }
  ui.foundCap.textContent = page.caption;
  ui.foundNum.textContent = `Σελίδα ${i + 1}`;
  ui.found.style.setProperty('--tint', effects[i].tint);
  ui.scan.classList.add('hide');
  ui.found.classList.add('show');
}
function onLost(i) {
  if (active !== i) return;
  active = -1;
  ui.found.classList.remove('show');
  ui.scan.classList.remove('hide');
}

async function start() {
  ui.startBtn.disabled = true;
  Sound.unlock();
  try {
    await mindar.start();
  } catch (e) {
    console.error(e);
    ui.start.classList.add('hide');
    ui.errorMsg.textContent = 'Δεν μπορέσαμε να ανοίξουμε την κάμερα. Δώσε άδεια κάμερας στον browser (εικονίδιο κλειδαριάς δίπλα στη διεύθυνση) και ξαναδοκίμασε.';
    ui.error.classList.remove('hide');
    return;
  }
  ui.start.classList.add('hide');
  ui.scan.classList.remove('hide');
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), .05); const t = clock.elapsedTime;
    if (active >= 0 && effects[active]) effects[active].update(dt, t);
    renderer.render(scene, camera);
  });
}

ui.startBtn.addEventListener('click', start);
ui.sound.addEventListener('click', () => { Sound.unlock(); ui.sound.classList.toggle('off', !Sound.toggle()); });
document.addEventListener('visibilitychange', () => { if (document.hidden) Sound.suspend(); });

init().catch(e => {
  console.error(e);
  ui.loader.classList.add('hide');
  ui.errorMsg.textContent = 'Κάτι πήγε στραβά στη φόρτωση. Έλεγξε τη σύνδεση και ανανέωσε τη σελίδα.';
  ui.error.classList.remove('hide');
});
