import { useEffect, useRef, useState } from 'react';
import { Play, Square, Volume2 } from 'lucide-react';
import type { TabColumn } from '../data/curriculum';
import { guitarAudio, type AmpTone } from '../utils/audioEngine';

interface TablaturePlayerProps {
  sequence: TabColumn[];
  tone: AmpTone;
  onToneChange: (tone: AmpTone) => void;
  defaultBpm?: number;
  activeStepIndex: number;
  onActiveStepChange: (index: number) => void;
}

const TAB_STRINGS: { num: 1 | 2 | 3 | 4 | 5 | 6; label: string }[] = [
  { num: 1, label: 'e' },
  { num: 2, label: 'B' },
  { num: 3, label: 'G' },
  { num: 4, label: 'D' },
  { num: 5, label: 'A' },
  { num: 6, label: 'E' },
];

export function TablaturePlayer({
  sequence,
  tone,
  onToneChange,
  defaultBpm = 80,
  activeStepIndex,
  onActiveStepChange,
}: TablaturePlayerProps) {
  const [bpm, setBpm] = useState(defaultBpm);
  const [isPlaying, setIsPlaying] = useState(false);
  const [metronomeOn, setMetronomeOn] = useState(false);
  const [metronomeBeat, setMetronomeBeat] = useState(0);

  const stopPlaybackRef = useRef<(() => void) | null>(null);
  const metroIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    setBpm(defaultBpm);
    stopPlaybackRef.current?.();
    setIsPlaying(false);
    onActiveStepChange(-1);
  }, [defaultBpm, sequence, onActiveStepChange]);

  useEffect(() => {
    return () => {
      stopPlaybackRef.current?.();
      if (metroIntervalRef.current) {
        window.clearInterval(metroIntervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (metroIntervalRef.current) {
      window.clearInterval(metroIntervalRef.current);
      metroIntervalRef.current = null;
    }
    if (!metronomeOn) {
      setMetronomeBeat(0);
      return;
    }

    let beat = 0;
    guitarAudio.playMetronomeClick(true);
    setMetronomeBeat(1);

    const intervalMs = Math.round((60 / bpm) * 1000);
    metroIntervalRef.current = window.setInterval(() => {
      beat = (beat + 1) % 4;
      guitarAudio.playMetronomeClick(beat === 0);
      setMetronomeBeat(beat + 1);
    }, intervalMs);

    return () => {
      if (metroIntervalRef.current) {
        window.clearInterval(metroIntervalRef.current);
      }
    };
  }, [metronomeOn, bpm]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlaybackRef.current?.();
      setIsPlaying(false);
      return;
    }
    setIsPlaying(true);
    stopPlaybackRef.current = guitarAudio.playSequence(sequence, bpm, tone, (idx) => {
      onActiveStepChange(idx);
      if (idx === -1) {
        setIsPlaying(false);
      }
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      {/* Control toolbar */}
      <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Остановить' : 'Прослушать фразу'}
          </button>

          <button
            type="button"
            onClick={() => setMetronomeOn((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              metronomeOn
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Метроном{metronomeOn ? ` · ${metronomeBeat}/4` : ''}</span>
          </button>
        </div>

        {/* Amp Tone segmented control + BPM slider */}
        <div className="flex flex-wrap items-center gap-4">
          <div
            role="group"
            aria-label="Режим звучания усилителя"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              onClick={() => onToneChange('clean')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tone === 'clean'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Clean
            </button>
            <button
              type="button"
              onClick={() => onToneChange('overdrive')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tone === 'overdrive'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Overdrive
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <span className="whitespace-nowrap">Темп:</span>
            <input
              type="range"
              min={55}
              max={130}
              step={2}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              aria-label="Темп в ударах в минуту"
              className="w-24 accent-[#1D4ED8] cursor-pointer"
            />
            <span className="font-mono text-xs text-slate-900 tabular-nums w-16 text-right">
              {bpm} уд/мин
            </span>
          </label>
        </div>
      </div>

      {/* Visual 6-string TAB grid */}
      <div className="p-4 overflow-x-auto bg-[#F8FAFC]">
        <div className="min-w-[440px] font-mono text-xs sm:text-sm">
          {/* Stroke & Palm Mute indicators */}
          <div className="grid items-center mb-1.5" style={{ gridTemplateColumns: `32px repeat(${sequence.length}, minmax(44px, 1fr))` }}>
            <span className="text-[11px] font-sans text-slate-400">Штрих</span>
            {sequence.map((col, idx) => (
              <div
                key={idx}
                className={`text-center text-xs font-semibold ${
                  activeStepIndex === idx ? 'text-[#1D4ED8]' : 'text-slate-500'
                }`}
              >
                {col.palmMute ? 'PM ' : ''}
                {col.stroke ?? '↓'}
              </div>
            ))}
          </div>

          {/* 6 TAB lines */}
          <div className="space-y-1">
            {TAB_STRINGS.map((str) => (
              <div
                key={str.num}
                className="grid items-center h-6 relative"
                style={{ gridTemplateColumns: `32px repeat(${sequence.length}, minmax(44px, 1fr))` }}
              >
                <span className="font-semibold text-slate-500">{str.label}</span>
                {/* Continuous horizontal string line */}
                <div
                  aria-hidden="true"
                  className="absolute left-8 right-0 top-1/2 -translate-y-1/2 h-px bg-slate-300"
                />
                {sequence.map((col, colIdx) => {
                  const found = col.notes.find((n) => n.stringNumber === str.num);
                  const isCurrent = activeStepIndex === colIdx;
                  return (
                    <div key={colIdx} className="relative z-10 flex justify-center">
                      {found ? (
                        <button
                          type="button"
                          onClick={() => {
                            onActiveStepChange(colIdx);
                            guitarAudio.playStringFret(found.stringNumber, found.fret, {
                              tone,
                              duration: 1.1,
                            });
                          }}
                          aria-label={`Сыграть: струна ${found.stringNumber}, лад ${found.fret}`}
                          className={`w-7 h-6 rounded text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-[#059669] text-white'
                              : 'bg-white border border-slate-300 text-slate-900 hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                          }`}
                        >
                          {found.fret}
                        </button>
                      ) : (
                        <span className="w-7 h-6" aria-hidden="true" />
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
