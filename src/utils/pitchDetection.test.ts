import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TUNING_PRESETS,
  analyzePitch,
  centsDifference,
  detectPitch,
  getFretFrequency,
  getNoteNameAtFret,
} from './pitchDetection';

function generateSineBuffer(frequency: number, sampleRate: number, length = 4096): Float32Array {
  const buf = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    // Include subtle 2nd harmonic to mimic electric guitar string timbre
    buf[i] =
      0.7 * Math.sin((2 * Math.PI * frequency * i) / sampleRate) +
      0.2 * Math.sin((2 * Math.PI * frequency * 2 * i) / sampleRate);
  }
  return buf;
}

test('detectPitch accurately detects all 6 standard electric guitar open strings', () => {
  const sampleRate = 44100;
  for (const spec of TUNING_PRESETS.standard.strings) {
    const buffer = generateSineBuffer(spec.frequency, sampleRate);
    const detected = detectPitch(buffer, sampleRate);
    assert.ok(detected !== null, `Expected frequency for ${spec.noteWithOctave}`);
    const cents = Math.abs(centsDifference(detected, spec.frequency));
    assert.ok(
      cents <= 5,
      `Expected ${spec.noteWithOctave} (${spec.frequency} Hz) within 5 cents, got ${detected.toFixed(2)} Hz (${cents} cents)`
    );
  }
});

test('detectPitch handles Drop D low 6th string (73.42 Hz) and silence', () => {
  const sampleRate = 44100;
  const dropDBuffer = generateSineBuffer(73.42, sampleRate);
  const detected = detectPitch(dropDBuffer, sampleRate);
  assert.ok(detected !== null);
  assert.ok(Math.abs(centsDifference(detected, 73.42)) <= 6);

  const silence = new Float32Array(4096);
  assert.equal(detectPitch(silence, sampleRate), null);
});

test('analyzePitch classifies flat, in-tune, and sharp states with Russian instructions', () => {
  const inTune = analyzePitch(110.0, 'standard');
  assert.equal(inTune.nearestString.stringNumber, 5);
  assert.equal(inTune.status, 'in-tune');
  assert.equal(inTune.detectedNote, 'A');
  assert.equal(inTune.detectedOctave, 2);

  const flat = analyzePitch(106.5, 'standard', 5);
  assert.equal(flat.status, 'flat');
  assert.ok(flat.centsFromTarget < -5);
  assert.match(flat.instruction, /подтяните/i);

  const sharp = analyzePitch(113.8, 'standard', 5);
  assert.equal(sharp.status, 'sharp');
  assert.ok(sharp.centsFromTarget > 5);
  assert.match(sharp.instruction, /ослабьте/i);
});

test('getFretFrequency and getNoteNameAtFret match standard fretboard math', () => {
  // 5th fret on 6th string (E2) equals open 5th string (A2 = 110 Hz)
  const fifthFret6th = getFretFrequency(82.41, 5);
  assert.ok(Math.abs(fifthFret6th - 110.0) < 0.15);
  assert.equal(getNoteNameAtFret(6, 0), 'E');
  assert.equal(getNoteNameAtFret(6, 3), 'G');
  assert.equal(getNoteNameAtFret(6, 5), 'A');
  assert.equal(getNoteNameAtFret(5, 3), 'C');
});
