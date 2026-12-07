import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampPlaybackRate,
  computeProgressPercent,
  encodeWavMono16,
  formatAudioTime,
} from './audioPlayerUtils';

test('formatAudioTime formats seconds cleanly and guards invalid numbers', () => {
  assert.equal(formatAudioTime(0), '0:00');
  assert.equal(formatAudioTime(5.9), '0:05');
  assert.equal(formatAudioTime(65.2), '1:05');
  assert.equal(formatAudioTime(-4), '0:00');
  assert.equal(formatAudioTime(Number.NaN), '0:00');
  assert.equal(formatAudioTime(Number.POSITIVE_INFINITY), '0:00');
});

test('clampPlaybackRate and computeProgressPercent clamp to valid bounds', () => {
  assert.equal(clampPlaybackRate(0.2), 0.5);
  assert.equal(clampPlaybackRate(0.75), 0.75);
  assert.equal(clampPlaybackRate(2.5), 1.5);
  assert.equal(clampPlaybackRate(Number.NaN), 1);

  assert.equal(computeProgressPercent(3, 12), 25);
  assert.equal(computeProgressPercent(20, 10), 100);
  assert.equal(computeProgressPercent(5, 0), 0);
});

test('encodeWavMono16 generates a valid 16-bit PCM RIFF/WAVE buffer', () => {
  const samples = new Float32Array([0, 0.5, -0.5, 1, -1]);
  const wav = encodeWavMono16(samples, 22050);

  assert.equal(wav.byteLength, 44 + samples.length * 2);
  assert.equal(String.fromCharCode(wav[0], wav[1], wav[2], wav[3]), 'RIFF');
  assert.equal(String.fromCharCode(wav[8], wav[9], wav[10], wav[11]), 'WAVE');
  assert.equal(String.fromCharCode(wav[36], wav[37], wav[38], wav[39]), 'data');

  const view = new DataView(wav.buffer);
  assert.equal(view.getUint16(20, true), 1); // PCM
  assert.equal(view.getUint16(22, true), 1); // Mono
  assert.equal(view.getUint32(24, true), 22050); // SampleRate
  assert.equal(view.getUint32(40, true), samples.length * 2); // Data bytes
});
