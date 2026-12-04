// Small WebAudio feedback: scan ping, discovery chord, travel hum, warnings.
// No audio files — everything is synthesized, so the game stays offline.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const fx = {
  scan() { tone(880, 0.5, 'sine', 0.07, 0, 1320); tone(1760, 0.3, 'sine', 0.03, 0.12); },
  discover() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.7, 'triangle', 0.08, i * 0.09)); },
  find() { tone(659, 0.25, 'triangle', 0.07); tone(988, 0.35, 'triangle', 0.05, 0.08); },
  travel() { tone(160, 0.8, 'sawtooth', 0.03, 0, 320); tone(80, 0.8, 'sine', 0.06, 0, 120); },
  upgrade() { [440, 554, 659, 880].forEach((f, i) => tone(f, 0.4, 'square', 0.04, i * 0.07)); },
  warn() { tone(220, 0.3, 'square', 0.05); tone(185, 0.4, 'square', 0.05, 0.18); },
  click() { tone(1200, 0.06, 'sine', 0.03); },
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }
