// Μικρός συνθεσάιζερ για "μαγικούς" ήχους, χωρίς αρχεία ήχου.
let ctx = null, master = null, enabled = true;
try { enabled = localStorage.getItem('albumar-sound') !== 'off'; } catch {}

const SCALES = {
  default: [0, 4, 7, 12, 16],
  candles: [0, 3, 7, 10, 15],
  golden: [0, 5, 7, 12, 17],
  doves: [0, 7, 12, 14, 19],
  fireworks: [0, 4, 7, 11, 14, 19],
};

function tone(freq, at, dur, gain = .18, type = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(gain, at + .015);
  g.gain.exponentialRampToValueAtTime(.0001, at + dur);
  o.connect(g).connect(master); o.start(at); o.stop(at + dur + .05);
}

export const Sound = {
  unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = .6;
      // soft "hall" via feedback delay
      const d = ctx.createDelay(); d.delayTime.value = .18;
      const fb = ctx.createGain(); fb.gain.value = .35;
      const wet = ctx.createGain(); wet.gain.value = .35;
      master.connect(ctx.destination); master.connect(d); d.connect(fb).connect(d); d.connect(wet).connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  },
  suspend() { ctx?.suspend(); },
  toggle() { enabled = !enabled; try { localStorage.setItem('albumar-sound', enabled ? 'on' : 'off'); } catch {} return enabled; },
  get enabled() { return enabled; },
  chime(theme) {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const sc = SCALES[theme] || SCALES.default;
    const base = 523.25 * Math.pow(2, (Math.random() * 3 | 0) / 12);
    const now = ctx.currentTime + .02;
    sc.forEach((s, i) => {
      const f = base * Math.pow(2, s / 12);
      tone(f, now + i * .07, 1.4, .12);
      tone(f * 2, now + i * .07, .6, .03, 'triangle');
    });
  },
};
