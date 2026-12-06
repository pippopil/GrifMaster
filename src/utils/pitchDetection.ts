export type TuningPresetId = 'standard' | 'dropD' | 'halfStepDown';

export interface GuitarStringSpec {
  /** Guitar string number: 6 (thickest/lowest) down to 1 (thinnest/highest) */
  stringNumber: 6 | 5 | 4 | 3 | 2 | 1;
  /** Standard note name with octave, e.g. 'E2' */
  noteWithOctave: string;
  /** Note pitch class, e.g. 'E', 'D#' */
  noteName: string;
  /** Russian solfege name */
  solfege: string;
  /** Target fundamental frequency in Hz */
  frequency: number;
  /** Visual gauge thickness in px for diagrams */
  gauge: number;
}

export interface TuningPreset {
  id: TuningPresetId;
  name: string;
  shortLabel: string;
  description: string;
  strings: GuitarStringSpec[];
}

export const TUNING_PRESETS: Record<TuningPresetId, TuningPreset> = {
  standard: {
    id: 'standard',
    name: 'Стандартный строй (E)',
    shortLabel: 'Standard E',
    description: 'Классический строй E-A-D-G-B-E. Подходит для всех уроков курса и большинства песен.',
    strings: [
      { stringNumber: 6, noteWithOctave: 'E2', noteName: 'E', solfege: 'Ми', frequency: 82.41, gauge: 3.4 },
      { stringNumber: 5, noteWithOctave: 'A2', noteName: 'A', solfege: 'Ля', frequency: 110.0, gauge: 2.8 },
      { stringNumber: 4, noteWithOctave: 'D3', noteName: 'D', solfege: 'Ре', frequency: 146.83, gauge: 2.3 },
      { stringNumber: 3, noteWithOctave: 'G3', noteName: 'G', solfege: 'Соль', frequency: 196.0, gauge: 1.8 },
      { stringNumber: 2, noteWithOctave: 'B3', noteName: 'B', solfege: 'Си', frequency: 246.94, gauge: 1.4 },
      { stringNumber: 1, noteWithOctave: 'E4', noteName: 'E', solfege: 'Ми', frequency: 329.63, gauge: 1.1 },
    ],
  },
  dropD: {
    id: 'dropD',
    name: 'Drop D (рок и риффы)',
    shortLabel: 'Drop D',
    description: 'Шестая струна опущена на тон до Ре (D2). Позволяет брать мощные пауэр-аккорды одним пальцем.',
    strings: [
      { stringNumber: 6, noteWithOctave: 'D2', noteName: 'D', solfege: 'Ре', frequency: 73.42, gauge: 3.4 },
      { stringNumber: 5, noteWithOctave: 'A2', noteName: 'A', solfege: 'Ля', frequency: 110.0, gauge: 2.8 },
      { stringNumber: 4, noteWithOctave: 'D3', noteName: 'D', solfege: 'Ре', frequency: 146.83, gauge: 2.3 },
      { stringNumber: 3, noteWithOctave: 'G3', noteName: 'G', solfege: 'Соль', frequency: 196.0, gauge: 1.8 },
      { stringNumber: 2, noteWithOctave: 'B3', noteName: 'B', solfege: 'Си', frequency: 246.94, gauge: 1.4 },
      { stringNumber: 1, noteWithOctave: 'E4', noteName: 'E', solfege: 'Ми', frequency: 329.63, gauge: 1.1 },
    ],
  },
  halfStepDown: {
    id: 'halfStepDown',
    name: 'На полтона ниже (Eb)',
    shortLabel: 'Eb Standard',
    description: 'Все струны опущены на один полутон. Смягчает натяжение струн и популярен в классическом роке.',
    strings: [
      { stringNumber: 6, noteWithOctave: 'D#2', noteName: 'D#', solfege: 'Ми♭', frequency: 77.78, gauge: 3.4 },
      { stringNumber: 5, noteWithOctave: 'G#2', noteName: 'G#', solfege: 'Ля♭', frequency: 103.83, gauge: 2.8 },
      { stringNumber: 4, noteWithOctave: 'C#3', noteName: 'C#', solfege: 'Ре♭', frequency: 138.59, gauge: 2.3 },
      { stringNumber: 3, noteWithOctave: 'F#3', noteName: 'F#', solfege: 'Соль♭', frequency: 185.0, gauge: 1.8 },
      { stringNumber: 2, noteWithOctave: 'A#3', noteName: 'A#', solfege: 'Си♭', frequency: 233.08, gauge: 1.4 },
      { stringNumber: 1, noteWithOctave: 'D#4', noteName: 'D#', solfege: 'Ми♭', frequency: 311.13, gauge: 1.1 },
    ],
  },
};

const CHROMATIC_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const CHROMATIC_SOLFEGE: Record<string, string> = {
  C: 'До',
  'C#': 'До♯',
  D: 'Ре',
  'D#': 'Ре♯',
  E: 'Ми',
  F: 'Фа',
  'F#': 'Фа♯',
  G: 'Соль',
  'G#': 'Соль♯',
  A: 'Ля',
  'A#': 'Ля♯',
  B: 'Си',
};

export type TuningStatus = 'flat' | 'in-tune' | 'sharp';

export interface PitchAnalysis {
  frequency: number;
  detectedNote: string;
  detectedOctave: number;
  detectedSolfege: string;
  centsFromChromatic: number;
  nearestString: GuitarStringSpec;
  centsFromTarget: number;
  status: TuningStatus;
  instruction: string;
}

export function centsDifference(actualFreq: number, targetFreq: number): number {
  if (actualFreq <= 0 || targetFreq <= 0) return 0;
  return Math.round(1200 * Math.log2(actualFreq / targetFreq));
}

export function getFretFrequency(openStringFreq: number, fret: number): number {
  return Number((openStringFreq * Math.pow(2, fret / 12)).toFixed(2));
}

export function getNoteNameAtFret(stringNumber: 6 | 5 | 4 | 3 | 2 | 1, fret: number): string {
  const openMidi: Record<number, number> = {
    6: 40, // E2
    5: 45, // A2
    4: 50, // D3
    3: 55, // G3
    2: 59, // B3
    1: 64, // E4
  };
  const midi = openMidi[stringNumber] + fret;
  return CHROMATIC_NOTES[((midi % 12) + 12) % 12];
}

export function analyzePitch(
  frequency: number,
  presetId: TuningPresetId = 'standard',
  lockedStringNumber?: 6 | 5 | 4 | 3 | 2 | 1 | null,
  inTuneToleranceCents = 5
): PitchAnalysis {
  const preset = TUNING_PRESETS[presetId];
  const midiFloat = 69 + 12 * Math.log2(frequency / 440);
  const nearestMidi = Math.round(midiFloat);
  const chromaticIndex = ((nearestMidi % 12) + 12) % 12;
  const detectedNote = CHROMATIC_NOTES[chromaticIndex];
  const detectedOctave = Math.floor(nearestMidi / 12) - 1;
  const chromaticTargetFreq = 440 * Math.pow(2, (nearestMidi - 69) / 12);
  const centsFromChromatic = centsDifference(frequency, chromaticTargetFreq);

  let nearestString = preset.strings[0];
  if (lockedStringNumber) {
    const found = preset.strings.find((s) => s.stringNumber === lockedStringNumber);
    if (found) {
      nearestString = found;
    }
  } else {
    let minAbsCents = Infinity;
    for (const s of preset.strings) {
      const diff = Math.abs(centsDifference(frequency, s.frequency));
      if (diff < minAbsCents) {
        minAbsCents = diff;
        nearestString = s;
      }
    }
  }

  const centsFromTarget = centsDifference(frequency, nearestString.frequency);
  let status: TuningStatus = 'in-tune';
  let instruction = 'Струна точно в строю';

  if (centsFromTarget < -inTuneToleranceCents) {
    status = 'flat';
    instruction = 'Звук ниже — плавно подтяните колок';
  } else if (centsFromTarget > inTuneToleranceCents) {
    status = 'sharp';
    instruction = 'Звук выше — немного ослабьте колок';
  }

  return {
    frequency: Number(frequency.toFixed(1)),
    detectedNote,
    detectedOctave,
    detectedSolfege: CHROMATIC_SOLFEGE[detectedNote] ?? detectedNote,
    centsFromChromatic,
    nearestString,
    centsFromTarget,
    status,
    instruction,
  };
}

export function detectPitch(
  buffer: Float32Array,
  sampleRate: number,
  options?: { minFreq?: number; maxFreq?: number; rmsThreshold?: number; yinThreshold?: number }
): number | null {
  const minFreq = options?.minFreq ?? 60;
  const maxFreq = options?.maxFreq ?? 1000;
  const rmsThreshold = options?.rmsThreshold ?? 0.012;
  const yinThreshold = options?.yinThreshold ?? 0.16;

  const size = buffer.length;
  if (size < 512) return null;

  let sumSquares = 0;
  for (let i = 0; i < size; i++) {
    sumSquares += buffer[i] * buffer[i];
  }
  const rms = Math.sqrt(sumSquares / size);
  if (rms < rmsThreshold) {
    return null;
  }

  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  const maxTau = Math.min(Math.floor(size / 2) - 1, Math.ceil(sampleRate / minFreq));
  if (maxTau <= minTau) return null;

  const halfLen = Math.floor(size / 2);
  const diff = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < halfLen; i++) {
      const delta = buffer[i] - buffer[i + tau];
      sum += delta * delta;
    }
    diff[tau] = sum;
  }

  const cmndf = new Float32Array(maxTau + 1);
  cmndf[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  let bestTau = -1;
  for (let tau = minTau; tau <= maxTau; tau++) {
    if (cmndf[tau] < yinThreshold) {
      while (tau + 1 <= maxTau && cmndf[tau + 1] < cmndf[tau]) {
        tau++;
      }
      bestTau = tau;
      break;
    }
  }

  if (bestTau === -1) {
    let minVal = Infinity;
    for (let tau = minTau; tau <= maxTau; tau++) {
      if (cmndf[tau] < minVal) {
        minVal = cmndf[tau];
        bestTau = tau;
      }
    }
    if (minVal > 0.35 || bestTau === -1) {
      return null;
    }
  }

  let refinedTau = bestTau;
  if (bestTau > 1 && bestTau < maxTau) {
    const x0 = cmndf[bestTau - 1];
    const x1 = cmndf[bestTau];
    const x2 = cmndf[bestTau + 1];
    const denom = 2 * x1 - x2 - x0;
    if (Math.abs(denom) > 1e-8) {
      refinedTau = bestTau + (x2 - x0) / (2 * denom);
    }
  }

  const frequency = sampleRate / refinedTau;
  if (!Number.isFinite(frequency) || frequency < minFreq || frequency > maxFreq) {
    return null;
  }

  return frequency;
}
