// Sound, all of it generated in code with WebAudio: no audio files are shipped.
// The sea ambience is looped filtered noise, clicks are short blips, and a success is
// a small rising arpeggio. Everything is guarded: a browser with no audio, or a shot
// render with no user gesture, simply stays silent.
let context = null;
let ambience = null;
let muted = false;

function ensureContext() {
  if (context) return context;
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  } catch {
    return null;
  }
  return context;
}

/** Start the sea ambience after the first gesture. Safe to call any time. */
export function startAmbience() {
  const ctx = ensureContext();
  if (!ctx || ambience || muted) return;
  try {
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      // Brown-ish noise: slow swells, like waves on rock.
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 2.4 * (0.6 + 0.4 * Math.sin((i / length) * Math.PI * 2 * 3));
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    ambience = { source, gain };
  } catch {
    // No audio is a cosmetic loss, never a crash.
  }
}

/** A short click blip for picking things up and pressing buttons. */
export function playClick() {
  blip(660, 0.06, 0.08);
}

/** A warm two-note chime for a puzzle step solved. */
export function playSuccess() {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  [523.25, 659.25, 783.99].forEach((freq, i) => {
    setTimeout(() => blip(freq, 0.22, 0.1), i * 90);
  });
}

/** A low horn for the ship answering the light. */
export function playHorn() {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  try {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(98, ctx.currentTime + 1.4);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.15);
    gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.6);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.7);
  } catch {
    // Silence is fine.
  }
}

function blip(freq, duration, volume) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  } catch {
    // Silence is fine.
  }
}

/** Silence everything (used by the screenshot staging, which must not need a gesture). */
export function silence() {
  muted = true;
  try {
    if (ambience) ambience.source.stop();
  } catch {
    // Already stopped.
  }
  ambience = null;
}
