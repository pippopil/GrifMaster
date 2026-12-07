import fs from 'node:fs';
import path from 'node:path';
import { encodeWavMono16 } from '../src/utils/audioPlayerUtils';

const SAMPLE_RATE = 22050;
const OUTPUT_DIR = path.resolve(process.cwd(), 'src/assets/audio');

const OPEN_STRING_FREQ = {
  6: 82.41,
  5: 110.0,
  4: 146.83,
  3: 196.0,
  2: 246.94,
  1: 329.63,
};

function fretFreq(stringNum, fret) {
  return OPEN_STRING_FREQ[stringNum] * Math.pow(2, fret / 12);
}

/**
 * Deterministic PRNG so generated WAV assets are reproducible across runs.
 */
function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

/**
 * Karplus-Strong plucked electric guitar string synthesis with pickup position
 * comb filtering and optional palm-mute damping.
 */
function synthesizePluck(frequency, durationSec, options = {}) {
  const { palmMute = false, brightness = 0.994, seed = 42, gain = 0.7 } = options;
  const totalSamples = Math.floor(durationSec * SAMPLE_RATE);
  const out = new Float32Array(totalSamples);
  const period = Math.max(2, Math.round(SAMPLE_RATE / frequency));
  const ring = new Float32Array(period);
  const rand = createRng(seed + Math.round(frequency * 10));

  // Initial pick excitation burst (filtered noise + subtle fundamental boost)
  let prev = 0;
  for (let i = 0; i < period; i++) {
    const raw = rand() * 2 - 1;
    const smooth = 0.55 * raw + 0.45 * prev;
    prev = smooth;
    ring[i] = smooth + 0.35 * Math.sin((2 * Math.PI * i) / period);
  }

  // Simulate electric pickup comb notch (bridges/neck harmonic warmth)
  const pickupOffset = Math.max(1, Math.floor(period * 0.22));
  const decayFactor = palmMute ? 0.968 : brightness;

  let idx = 0;
  for (let i = 0; i < totalSamples; i++) {
    const nextIdx = (idx + 1) % period;
    const current = ring[idx];
    const pickupSample = current - 0.38 * ring[(idx + pickupOffset) % period];
    const fadeOut =
      i > totalSamples - 1200 ? (totalSamples - i) / 1200 : 1;
    out[i] = pickupSample * gain * fadeOut;

    const filtered = 0.5 * (current + ring[nextIdx]) * decayFactor;
    ring[idx] = filtered;
    idx = nextIdx;
  }

  return out;
}

/**
 * Applies clean or overdrive electric guitar amplifier processing + speaker cabinet lowpass.
 */
function applyAmpProcessing(mixBuffer, tone = 'clean') {
  const out = new Float32Array(mixBuffer.length);
  const drive = tone === 'overdrive' ? 6.2 : 1.15;
  // Simple 1-pole cabinet lowpass filter
  const alpha = tone === 'overdrive' ? 0.34 : 0.52;
  let lp = 0;

  for (let i = 0; i < mixBuffer.length; i++) {
    const driven =
      tone === 'overdrive'
        ? Math.tanh(mixBuffer[i] * drive) * 0.85
        : Math.tanh(mixBuffer[i] * drive) * 0.95;
    lp = lp + alpha * (driven - lp);
    out[i] = lp;
  }

  // Peak normalize cleanly to -1.5 dBFS (~0.84)
  let peak = 0;
  for (let i = 0; i < out.length; i++) {
    const abs = Math.abs(out[i]);
    if (abs > peak) peak = abs;
  }
  if (peak > 0.001) {
    const scale = 0.84 / peak;
    for (let i = 0; i < out.length; i++) {
      out[i] *= scale;
    }
  }
  return out;
}

function renderEventsToWav(events, totalDurationSec, tone = 'clean') {
  const totalSamples = Math.ceil(totalDurationSec * SAMPLE_RATE);
  const mix = new Float32Array(totalSamples);

  for (const ev of events) {
    const startSample = Math.floor(ev.timeSec * SAMPLE_RATE);
    const notes = ev.notes;
    const spreadSec = ev.strumSpreadSec ?? (notes.length > 1 ? 0.022 : 0);

    notes.forEach((n, idx) => {
      const noteStart = startSample + Math.floor(idx * spreadSec * SAMPLE_RATE);
      const freq = fretFreq(n.s, n.f);
      const pluck = synthesizePluck(freq, ev.durationSec ?? 1.2, {
        palmMute: Boolean(ev.palmMute),
        brightness: tone === 'overdrive' ? 0.996 : 0.994,
        seed: noteStart + n.s * 17 + n.f * 31,
        gain: notes.length > 3 ? 0.42 : 0.68,
      });

      for (let i = 0; i < pluck.length && noteStart + i < totalSamples; i++) {
        mix[noteStart + i] += pluck[i];
      }
    });
  }

  const processed = applyAmpProcessing(mix, tone);
  return encodeWavMono16(processed, SAMPLE_RATE);
}

const CHORDS = {
  Em: [
    { s: 6, f: 0 },
    { s: 5, f: 2 },
    { s: 4, f: 2 },
    { s: 3, f: 0 },
    { s: 2, f: 0 },
    { s: 1, f: 0 },
  ],
  Am: [
    { s: 5, f: 0 },
    { s: 4, f: 2 },
    { s: 3, f: 2 },
    { s: 2, f: 1 },
    { s: 1, f: 0 },
  ],
  C: [
    { s: 5, f: 3 },
    { s: 4, f: 2 },
    { s: 3, f: 0 },
    { s: 2, f: 1 },
    { s: 1, f: 0 },
  ],
  D: [
    { s: 4, f: 0 },
    { s: 3, f: 2 },
    { s: 2, f: 3 },
    { s: 1, f: 2 },
  ],
  E5: [
    { s: 6, f: 0 },
    { s: 5, f: 2 },
  ],
  G5: [
    { s: 6, f: 3 },
    { s: 5, f: 5 },
  ],
  A5: [
    { s: 6, f: 5 },
    { s: 5, f: 7 },
  ],
};

function buildStrumBar(chordNotes, barStartSec, beatSec) {
  // Pattern: D - D U - U D U
  const upNotes = [...chordNotes].reverse();
  return [
    { timeSec: barStartSec + 0 * beatSec, notes: chordNotes, durationSec: beatSec * 1.1, strumSpreadSec: 0.025 },
    { timeSec: barStartSec + 1 * beatSec, notes: chordNotes, durationSec: beatSec * 0.6, strumSpreadSec: 0.022 },
    { timeSec: barStartSec + 1.5 * beatSec, notes: upNotes, durationSec: beatSec * 0.9, strumSpreadSec: 0.018 },
    { timeSec: barStartSec + 2.5 * beatSec, notes: upNotes, durationSec: beatSec * 0.6, strumSpreadSec: 0.018 },
    { timeSec: barStartSec + 3 * beatSec, notes: chordNotes, durationSec: beatSec * 0.55, strumSpreadSec: 0.02 },
    { timeSec: barStartSec + 3.5 * beatSec, notes: upNotes, durationSec: beatSec * 0.55, strumSpreadSec: 0.018 },
  ];
}

const TRACKS = [
  {
    filename: 'l1-open-strings.wav',
    tone: 'clean',
    totalDurationSec: 6.2,
    events: [
      { timeSec: 0.1, notes: [{ s: 6, f: 0 }], durationSec: 1.5 },
      { timeSec: 0.95, notes: [{ s: 5, f: 0 }], durationSec: 1.5 },
      { timeSec: 1.8, notes: [{ s: 4, f: 0 }], durationSec: 1.5 },
      { timeSec: 2.65, notes: [{ s: 3, f: 0 }], durationSec: 1.5 },
      { timeSec: 3.5, notes: [{ s: 2, f: 0 }], durationSec: 1.5 },
      { timeSec: 4.35, notes: [{ s: 1, f: 0 }], durationSec: 1.7 },
    ],
  },
  {
    filename: 'l2-downstrokes.wav',
    tone: 'clean',
    totalDurationSec: 5.4,
    events: [
      { timeSec: 0.1, notes: [{ s: 6, f: 0 }], durationSec: 0.7 },
      { timeSec: 0.7, notes: [{ s: 6, f: 0 }], durationSec: 0.7 },
      { timeSec: 1.3, notes: [{ s: 6, f: 0 }], durationSec: 0.7 },
      { timeSec: 1.9, notes: [{ s: 6, f: 0 }], durationSec: 0.7 },
      { timeSec: 2.5, notes: [{ s: 5, f: 0 }], durationSec: 0.7 },
      { timeSec: 3.1, notes: [{ s: 5, f: 0 }], durationSec: 0.7 },
      { timeSec: 3.7, notes: [{ s: 5, f: 0 }], durationSec: 0.7 },
      { timeSec: 4.3, notes: [{ s: 5, f: 0 }], durationSec: 1.0 },
    ],
  },
  {
    filename: 'l2-first-notes.wav',
    tone: 'clean',
    totalDurationSec: 5.0,
    events: [
      { timeSec: 0.1, notes: [{ s: 6, f: 0 }], durationSec: 0.95 },
      { timeSec: 0.9, notes: [{ s: 6, f: 3 }], durationSec: 0.95 },
      { timeSec: 1.7, notes: [{ s: 6, f: 5 }], durationSec: 0.95 },
      { timeSec: 2.5, notes: [{ s: 6, f: 3 }], durationSec: 0.95 },
      { timeSec: 3.3, notes: [{ s: 6, f: 0 }], durationSec: 1.5 },
    ],
  },
  {
    filename: 'l3-tuning-reference.wav',
    tone: 'clean',
    totalDurationSec: 7.4,
    events: [
      { timeSec: 0.1, notes: [{ s: 6, f: 0 }], durationSec: 1.4 },
      { timeSec: 1.25, notes: [{ s: 5, f: 0 }], durationSec: 1.4 },
      { timeSec: 2.4, notes: [{ s: 4, f: 0 }], durationSec: 1.4 },
      { timeSec: 3.55, notes: [{ s: 3, f: 0 }], durationSec: 1.4 },
      { timeSec: 4.7, notes: [{ s: 2, f: 0 }], durationSec: 1.4 },
      { timeSec: 5.85, notes: [{ s: 1, f: 0 }], durationSec: 1.4 },
    ],
  },
  {
    filename: 'l3-first-riff.wav',
    tone: 'overdrive',
    totalDurationSec: 5.8,
    events: [
      { timeSec: 0.1, notes: [{ s: 6, f: 0 }], durationSec: 0.75 },
      { timeSec: 0.75, notes: [{ s: 6, f: 3 }], durationSec: 0.75 },
      { timeSec: 1.4, notes: [{ s: 6, f: 5 }], durationSec: 1.05 },
      { timeSec: 2.35, notes: [{ s: 6, f: 0 }], durationSec: 0.75 },
      { timeSec: 3.0, notes: [{ s: 6, f: 3 }], durationSec: 0.75 },
      { timeSec: 3.65, notes: [{ s: 6, f: 6 }], durationSec: 0.5 },
      { timeSec: 4.15, notes: [{ s: 6, f: 5 }], durationSec: 1.45 },
    ],
  },
  {
    filename: 'l4-spider-up.wav',
    tone: 'clean',
    totalDurationSec: 4.8,
    events: [
      { timeSec: 0.1, notes: [{ s: 6, f: 5 }], durationSec: 0.55 },
      { timeSec: 0.55, notes: [{ s: 6, f: 6 }], durationSec: 0.55 },
      { timeSec: 1.0, notes: [{ s: 6, f: 7 }], durationSec: 0.55 },
      { timeSec: 1.45, notes: [{ s: 6, f: 8 }], durationSec: 0.55 },
      { timeSec: 1.95, notes: [{ s: 5, f: 5 }], durationSec: 0.55 },
      { timeSec: 2.4, notes: [{ s: 5, f: 6 }], durationSec: 0.55 },
      { timeSec: 2.85, notes: [{ s: 5, f: 7 }], durationSec: 0.55 },
      { timeSec: 3.3, notes: [{ s: 5, f: 8 }], durationSec: 1.1 },
    ],
  },
  {
    filename: 'l4-alternate-picking.wav',
    tone: 'clean',
    totalDurationSec: 4.6,
    events: [
      { timeSec: 0.1, notes: [{ s: 4, f: 5 }], durationSec: 0.5 },
      { timeSec: 0.52, notes: [{ s: 4, f: 6 }], durationSec: 0.5 },
      { timeSec: 0.94, notes: [{ s: 4, f: 7 }], durationSec: 0.5 },
      { timeSec: 1.36, notes: [{ s: 4, f: 8 }], durationSec: 0.5 },
      { timeSec: 1.82, notes: [{ s: 3, f: 5 }], durationSec: 0.5 },
      { timeSec: 2.24, notes: [{ s: 3, f: 6 }], durationSec: 0.5 },
      { timeSec: 2.66, notes: [{ s: 3, f: 7 }], durationSec: 0.5 },
      { timeSec: 3.08, notes: [{ s: 3, f: 8 }], durationSec: 1.15 },
    ],
  },
  {
    filename: 'l4-spider-down.wav',
    tone: 'clean',
    totalDurationSec: 4.8,
    events: [
      { timeSec: 0.1, notes: [{ s: 1, f: 8 }], durationSec: 0.55 },
      { timeSec: 0.55, notes: [{ s: 1, f: 7 }], durationSec: 0.55 },
      { timeSec: 1.0, notes: [{ s: 1, f: 6 }], durationSec: 0.55 },
      { timeSec: 1.45, notes: [{ s: 1, f: 5 }], durationSec: 0.55 },
      { timeSec: 1.95, notes: [{ s: 2, f: 8 }], durationSec: 0.55 },
      { timeSec: 2.4, notes: [{ s: 2, f: 7 }], durationSec: 0.55 },
      { timeSec: 2.85, notes: [{ s: 2, f: 6 }], durationSec: 0.55 },
      { timeSec: 3.3, notes: [{ s: 2, f: 5 }], durationSec: 1.1 },
    ],
  },
  {
    filename: 'l5-power-chords.wav',
    tone: 'overdrive',
    totalDurationSec: 5.4,
    events: [
      { timeSec: 0.1, notes: CHORDS.G5, durationSec: 1.4 },
      { timeSec: 1.6, notes: CHORDS.A5, durationSec: 1.4 },
      { timeSec: 3.1, notes: CHORDS.E5, durationSec: 1.9 },
    ],
  },
  {
    filename: 'l5-palm-muting.wav',
    tone: 'overdrive',
    totalDurationSec: 5.0,
    events: [
      { timeSec: 0.1, notes: CHORDS.E5, durationSec: 0.32, palmMute: true },
      { timeSec: 0.45, notes: CHORDS.E5, durationSec: 0.32, palmMute: true },
      { timeSec: 0.8, notes: CHORDS.E5, durationSec: 0.78, palmMute: false },
      { timeSec: 1.65, notes: CHORDS.E5, durationSec: 0.32, palmMute: true },
      { timeSec: 2.0, notes: CHORDS.E5, durationSec: 0.32, palmMute: true },
      { timeSec: 2.35, notes: CHORDS.G5, durationSec: 0.85, palmMute: false },
      { timeSec: 3.25, notes: CHORDS.E5, durationSec: 0.32, palmMute: true },
      { timeSec: 3.6, notes: CHORDS.E5, durationSec: 1.15, palmMute: false },
    ],
  },
  {
    filename: 'l5-rock-riff.wav',
    tone: 'overdrive',
    totalDurationSec: 5.6,
    events: [
      { timeSec: 0.1, notes: CHORDS.E5, durationSec: 0.35, palmMute: true },
      { timeSec: 0.5, notes: CHORDS.E5, durationSec: 0.58 },
      { timeSec: 1.1, notes: CHORDS.G5, durationSec: 0.55 },
      { timeSec: 1.7, notes: CHORDS.G5, durationSec: 0.55 },
      { timeSec: 2.3, notes: CHORDS.A5, durationSec: 0.55 },
      { timeSec: 2.9, notes: CHORDS.A5, durationSec: 0.55 },
      { timeSec: 3.5, notes: CHORDS.G5, durationSec: 0.58 },
      { timeSec: 4.1, notes: CHORDS.E5, durationSec: 1.3 },
    ],
  },
  {
    filename: 'l6-em-am-chords.wav',
    tone: 'clean',
    totalDurationSec: 5.8,
    events: [
      { timeSec: 0.1, notes: CHORDS.Em, durationSec: 1.5, strumSpreadSec: 0.04 },
      { timeSec: 1.65, notes: CHORDS.Em, durationSec: 1.1, strumSpreadSec: 0.025 },
      { timeSec: 2.8, notes: CHORDS.Am, durationSec: 1.5, strumSpreadSec: 0.04 },
      { timeSec: 4.35, notes: CHORDS.Am, durationSec: 1.3, strumSpreadSec: 0.025 },
    ],
  },
  {
    filename: 'l6-c-d-chords.wav',
    tone: 'clean',
    totalDurationSec: 5.8,
    events: [
      { timeSec: 0.1, notes: CHORDS.C, durationSec: 1.5, strumSpreadSec: 0.04 },
      { timeSec: 1.65, notes: CHORDS.C, durationSec: 1.1, strumSpreadSec: 0.025 },
      { timeSec: 2.8, notes: CHORDS.D, durationSec: 1.5, strumSpreadSec: 0.04 },
      { timeSec: 4.35, notes: CHORDS.D, durationSec: 1.3, strumSpreadSec: 0.025 },
    ],
  },
  {
    filename: 'l6-final-progression.wav',
    tone: 'clean',
    totalDurationSec: 12.6,
    events: [
      ...buildStrumBar(CHORDS.Em, 0.1, 0.75),
      ...buildStrumBar(CHORDS.C, 3.1, 0.75),
      ...buildStrumBar(CHORDS.Am, 6.1, 0.75),
      ...buildStrumBar(CHORDS.D, 9.1, 0.75),
    ],
  },
];

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

for (const track of TRACKS) {
  const wav = renderEventsToWav(track.events, track.totalDurationSec, track.tone);
  const outPath = path.join(OUTPUT_DIR, track.filename);
  fs.writeFileSync(outPath, wav);
}

console.log(`Generated ${TRACKS.length} electric guitar WAV examples in ${OUTPUT_DIR}`);
