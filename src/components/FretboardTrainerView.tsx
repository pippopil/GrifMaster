import { useEffect, useRef, useState } from 'react';
import { Play, Volume2 } from 'lucide-react';
import { TRAINER_PRESETS, type TrainerPreset } from '../data/curriculum';
import { guitarAudio, type AmpTone } from '../utils/audioEngine';
import { InteractiveFretboard } from './InteractiveFretboard';

type PresetCategory = 'all' | TrainerPreset['category'];

export function FretboardTrainerView() {
  const [category, setCategory] = useState<PresetCategory>('all');
  const [selectedId, setSelectedId] = useState<string>(TRAINER_PRESETS[0].id);
  const [tone, setTone] = useState<AmpTone>(TRAINER_PRESETS[0].defaultTone);
  const [bpm, setBpm] = useState(84);
  const [metronomeOn, setMetronomeOn] = useState(false);
  const [beat, setBeat] = useState(0);
  const intervalRef = useRef<number | null>(null);

  const visiblePresets =
    category === 'all'
      ? TRAINER_PRESETS
      : TRAINER_PRESETS.filter((p) => p.category === category);

  const selectedPreset =
    TRAINER_PRESETS.find((p) => p.id === selectedId) ?? TRAINER_PRESETS[0];

  useEffect(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (!metronomeOn) {
      setBeat(0);
      return;
    }
    let current = 0;
    guitarAudio.playMetronomeClick(true);
    setBeat(1);
    intervalRef.current = window.setInterval(() => {
      current = (current + 1) % 4;
      guitarAudio.playMetronomeClick(current === 0);
      setBeat(current + 1);
    }, Math.round((60 / bpm) * 1000));

    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [metronomeOn, bpm]);

  const handleSelectPreset = (preset: TrainerPreset) => {
    setSelectedId(preset.id);
    setTone(preset.defaultTone);
  };

  const handleStrumPreset = () => {
    const playable = selectedPreset.dots
      .filter((d) => d.finger !== 'X')
      .map((d) => ({ stringNumber: d.stringNumber, fret: d.fret }));

    if (selectedPreset.category === 'scale') {
      const seq = [...playable]
        .sort((a, b) => b.stringNumber - a.stringNumber || a.fret - b.fret)
        .map((n, idx) => ({ notes: [n], beatIndex: idx }));
      guitarAudio.playSequence(seq, 108, tone);
    } else {
      guitarAudio.strumNotes(playable, { tone, duration: 2.0 });
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
            Интерактивный тренажёр грифа и аккордов
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
            Изучайте расположение пальцев для базовых аккордов, пауэр-аккордов и первой пентатоники.
            Нажимайте на струны и тренируйтесь под метроном.
          </p>
        </div>

        {/* Category Filter */}
        <div
          role="group"
          aria-label="Категория упражнений тренажёра"
          className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start md:self-auto"
        >
          {(
            [
              { id: 'all', label: 'Все формы' },
              { id: 'open', label: 'Открытые аккорды' },
              { id: 'power', label: 'Пауэр-аккорды' },
              { id: 'scale', label: 'Гаммы' },
            ] as { id: PresetCategory; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Two-Zone Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Interactive Fretboard + Controls */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#1D4ED8]">{selectedPreset.subtitle}</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-slate-900">
                  {selectedPreset.name}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 max-w-xl">
                  {selectedPreset.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleStrumPreset}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>
                    {selectedPreset.category === 'scale'
                      ? 'Прослушать гамму'
                      : 'Прослушать аккорд'}
                  </span>
                </button>

                <div
                  role="group"
                  aria-label="Тембр усилителя"
                  className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => setTone('clean')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      tone === 'clean'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Clean
                  </button>
                  <button
                    type="button"
                    onClick={() => setTone('overdrive')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      tone === 'overdrive'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Overdrive
                  </button>
                </div>
              </div>
            </div>

            {/* Finger legend */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-slate-100 text-xs text-slate-600">
              <span>
                <strong className="font-mono text-slate-900">1</strong> — указательный
              </span>
              <span>
                <strong className="font-mono text-slate-900">2</strong> — средний
              </span>
              <span>
                <strong className="font-mono text-slate-900">3</strong> — безымянный
              </span>
              <span>
                <strong className="font-mono text-slate-900">4</strong> — мизинец
              </span>
              <span>
                <strong className="font-mono text-[#1D4ED8]">O</strong> — открытая струна
              </span>
              <span>
                <strong className="font-mono text-[#DC2626]">×</strong> — не играть / глушить
              </span>
            </div>
          </div>

          <InteractiveFretboard
            title={`Схема на грифе: ${selectedPreset.name}`}
            dots={selectedPreset.dots}
            fretRange={selectedPreset.fretRange}
            tone={tone}
          />

          {/* Built-in practice metronome panel */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Студийный метроном</h3>
              <p className="text-xs text-slate-500">
                Тренируйте ровную смену аккордов на каждый первый удар такта
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
                <span>Темп:</span>
                <input
                  type="range"
                  min={50}
                  max={140}
                  step={2}
                  value={bpm}
                  onChange={(e) => setBpm(Number(e.target.value))}
                  aria-label="Темп метронома в ударах в минуту"
                  className="w-28 accent-[#1D4ED8] cursor-pointer"
                />
                <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums w-16">
                  {bpm} уд/мин
                </span>
              </label>

              <button
                type="button"
                onClick={() => setMetronomeOn((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
                  metronomeOn
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Volume2 className="w-4 h-4" />
                <span>{metronomeOn ? `Стоп (доля ${beat}/4)` : 'Включить метроном'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Library Selector */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Библиотека аппликатур
          </h2>
          <div className="space-y-2">
            {visiblePresets.map((preset) => {
              const active = preset.id === selectedPreset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1D4ED8]/8 border-[#1D4ED8]/50'
                      : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/80'
                  }`}
                >
                  <p
                    className={`text-sm font-semibold ${
                      active ? 'text-[#1D4ED8]' : 'text-slate-900'
                    }`}
                  >
                    {preset.name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">{preset.subtitle}</p>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
