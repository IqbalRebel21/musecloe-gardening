// Sunpetal Garden — sound: tiny WebAudio bleeps, no audio files.
// One file, one job: play a named effect, or stay silent when muted.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, vol, when = 0) {
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ac.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur);
}

export function makeSfx(state) {
  return function sfx(name) {
    if (state.muted) return;
    try {
      if (name === 'click') tone(660, 0.07, 'triangle', 0.12);
      else if (name === 'plant') { tone(392, 0.1, 'sine', 0.15); tone(523, 0.12, 'sine', 0.12, 0.07); }
      else if (name === 'water') { tone(300, 0.18, 'sine', 0.12); tone(220, 0.2, 'sine', 0.1, 0.08); }
      else if (name === 'coin') { tone(880, 0.08, 'square', 0.08); tone(1318, 0.14, 'square', 0.08, 0.07); }
      else if (name === 'pop') tone(180, 0.12, 'sawtooth', 0.12);
      else if (name === 'night') { tone(330, 0.3, 'sine', 0.12); tone(262, 0.4, 'sine', 0.1, 0.15); }
      else if (name === 'start') { tone(523, 0.12, 'triangle', 0.15); tone(659, 0.12, 'triangle', 0.15, 0.1); tone(784, 0.2, 'triangle', 0.15, 0.2); }
    } catch {
      // Audio is decoration: a failure here must never break the game.
    }
  };
}
