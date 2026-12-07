// Synthesised sound for The Last Light of Gull Rock: every blip is made with
// WebAudio oscillators, so the game ships no audio files at all.
let context = null;
let muted = false;

function audioContext() {
  if (context) return context;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  } catch {
    return null;
  }
  return context;
}

function tone(freq, seconds, type = 'sine', gain = 0.08, when = 0) {
  if (muted) return;
  const ctx = audioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  } catch {
    // Sound is garnish: a failure here must never break the game.
  }
}

/** Play the named effect: click, pickup, unlock, denied, talk, light, win. */
export function sfx(name) {
  switch (name) {
    case 'click':
      tone(660, 0.07, 'triangle', 0.05);
      break;
    case 'pickup':
      tone(523, 0.12, 'sine', 0.07);
      tone(784, 0.16, 'sine', 0.07, 0.09);
      break;
    case 'unlock':
      tone(180, 0.1, 'square', 0.05);
      tone(320, 0.14, 'square', 0.05, 0.1);
      break;
    case 'denied':
      tone(160, 0.16, 'sawtooth', 0.04);
      break;
    case 'talk':
      tone(440, 0.09, 'sine', 0.05);
      tone(554, 0.09, 'sine', 0.05, 0.08);
      break;
    case 'light':
      tone(392, 0.2, 'sine', 0.07);
      tone(523, 0.2, 'sine', 0.07, 0.12);
      tone(659, 0.3, 'sine', 0.07, 0.24);
      break;
    case 'win':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'sine', 0.08, i * 0.16));
      break;
    default:
      break;
  }
}

export function isMuted() {
  return muted;
}

export function toggleMuted() {
  muted = !muted;
  return muted;
}
