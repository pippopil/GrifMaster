import { TUNING_PRESETS, getFretFrequency } from './pitchDetection';

export type AmpTone = 'clean' | 'overdrive';

export interface PlayableNote {
  stringNumber: 6 | 5 | 4 | 3 | 2 | 1;
  fret: number;
}

class ElectricGuitarAudioEngine {
  private ctx: AudioContext | null = null;
  private overdriveCurve: Float32Array | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private getOverdriveCurve(): Float32Array {
    if (this.overdriveCurve) return this.overdriveCurve;
    const samples = 1024;
    const curve = new Float32Array(samples);
    const drive = 18;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(x * drive) * 0.85;
    }
    this.overdriveCurve = curve;
    return curve;
  }

  public playFrequency(
    frequency: number,
    options?: { duration?: number; tone?: AmpTone; volume?: number; delaySec?: number }
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const duration = options?.duration ?? 1.6;
    const tone = options?.tone ?? 'clean';
    const volume = options?.volume ?? 0.28;
    const startTime = ctx.currentTime + (options?.delaySec ?? 0);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, startTime);
    masterGain.gain.exponentialRampToValueAtTime(volume, startTime + 0.012);
    masterGain.gain.exponentialRampToValueAtTime(volume * 0.55, startTime + 0.18);
    masterGain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = tone === 'overdrive' ? 2.4 : 1.2;
    filter.frequency.setValueAtTime(
      Math.min(4800, frequency * (tone === 'overdrive' ? 9 : 6.5)),
      startTime
    );
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(360, frequency * (tone === 'overdrive' ? 3.5 : 2.1)),
      startTime + duration * 0.75
    );

    const cabFilter = ctx.createBiquadFilter();
    cabFilter.type = 'lowpass';
    cabFilter.frequency.value = tone === 'overdrive' ? 3200 : 4600;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(frequency, startTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(frequency * 2, startTime);
    osc2.detune.setValueAtTime(3.5, startTime);

    const subGain = ctx.createGain();
    subGain.gain.value = 0.35;

    const mixGain = ctx.createGain();
    mixGain.gain.value = tone === 'overdrive' ? 1.45 : 0.75;

    osc1.connect(mixGain);
    osc2.connect(subGain);
    subGain.connect(mixGain);

    if (tone === 'overdrive') {
      const shaper = ctx.createWaveShaper();
      shaper.curve = this.getOverdriveCurve() as unknown as Float32Array<ArrayBuffer>;
      shaper.oversample = '2x';
      mixGain.connect(shaper);
      shaper.connect(filter);
    } else {
      mixGain.connect(filter);
    }

    filter.connect(cabFilter);
    cabFilter.connect(masterGain);
    masterGain.connect(ctx.destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  public playStringFret(
    stringNumber: 6 | 5 | 4 | 3 | 2 | 1,
    fret: number,
    options?: { duration?: number; tone?: AmpTone; delaySec?: number }
  ): void {
    const spec = TUNING_PRESETS.standard.strings.find((s) => s.stringNumber === stringNumber);
    if (!spec) return;
    const freq = getFretFrequency(spec.frequency, fret);
    this.playFrequency(freq, options);
  }

  public strumNotes(
    notes: PlayableNote[],
    options?: { tone?: AmpTone; strumSpreadSec?: number; duration?: number }
  ): void {
    const spread = options?.strumSpreadSec ?? 0.036;
    const sorted = [...notes].sort((a, b) => b.stringNumber - a.stringNumber);
    sorted.forEach((n, index) => {
      this.playStringFret(n.stringNumber, n.fret, {
        tone: options?.tone ?? 'clean',
        duration: options?.duration ?? 1.8,
        delaySec: index * spread,
      });
    });
  }

  public playSequence(
    sequence: { notes: PlayableNote[]; beatIndex: number }[],
    bpm: number,
    tone: AmpTone = 'clean',
    onStepHighlight?: (index: number) => void
  ): () => void {
    const stepDurationMs = (60 / bpm) * 500;
    const timers: number[] = [];

    sequence.forEach((item, idx) => {
      const delayMs = item.beatIndex * stepDurationMs;
      const timerId = window.setTimeout(() => {
        onStepHighlight?.(idx);
        if (item.notes.length === 1) {
          this.playStringFret(item.notes[0].stringNumber, item.notes[0].fret, {
            tone,
            duration: Math.max(0.45, stepDurationMs / 750),
          });
        } else {
          this.strumNotes(item.notes, {
            tone,
            strumSpreadSec: 0.018,
            duration: Math.max(0.65, stepDurationMs / 650),
          });
        }
      }, delayMs);
      timers.push(timerId);
    });

    const clearTimer = window.setTimeout(() => {
      onStepHighlight?.(-1);
    }, (sequence[sequence.length - 1]?.beatIndex ?? 0) * stepDurationMs + stepDurationMs + 150);
    timers.push(clearTimer);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      onStepHighlight?.(-1);
    };
  }

  public playMetronomeClick(accent = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 1180 : 840, now);
    osc.frequency.exponentialRampToValueAtTime(accent ? 540 : 420, now + 0.035);

    gain.gain.setValueAtTime(accent ? 0.24 : 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }
}

export const guitarAudio = new ElectricGuitarAudioEngine();
