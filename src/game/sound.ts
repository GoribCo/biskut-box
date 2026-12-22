// Small synthesised sounds, so there are no audio files to download. Call from a tap at least once:
// browsers keep audio silent until then.
type SoundName = 'card' | 'line' | 'cookie' | 'win';

let ctx: AudioContext | null = null;

function tone(ac: AudioContext, at: number, freq: number, length: number, type: OscillatorType, volume: number) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(at);
  osc.stop(at + length);
}

function noise(ac: AudioContext, at: number, length: number, freq: number, volume: number) {
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * length), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  const filter = ac.createBiquadFilter();
  const gain = ac.createGain();
  src.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  gain.gain.value = volume;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(at);
}

/** `step` raises the pitch of each line in a turn, like counting aloud. */
export function playSound(name: SoundName, step = 1) {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    const at = ctx.currentTime;
    if (name === 'card') {
      noise(ctx, at, 0.16, 2600, 0.25); // sliding off the deck
      noise(ctx, at + 0.3, 0.05, 1200, 0.9); // landing face up
    }
    if (name === 'line') {
      noise(ctx, at, 0.1, 3200, 0.12);
      tone(ctx, at, 330 * 2 ** ((step * 2) / 12), 0.14, 'triangle', 0.18);
    }
    if (name === 'cookie') for (const d of [0, 0.07, 0.13]) noise(ctx, at + d, 0.06, 900 + d * 4000, 0.9);
    if (name === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(ctx!, at + i * 0.13, f, 0.35, 'triangle', 0.25));
  } catch {
    // no audio on this device
  }
}

export function vibrate(ms: number) {
  navigator.vibrate?.(ms);
}
