import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Mic,
  MicOff,
  Volume2,
} from 'lucide-react';
import { LESSON_IMAGES } from '../data/curriculum';
import { guitarAudio } from '../utils/audioEngine';
import {
  TUNING_PRESETS,
  analyzePitch,
  detectPitch,
  type GuitarStringSpec,
  type PitchAnalysis,
  type TuningPresetId,
} from '../utils/pitchDetection';

interface TunerViewProps {
  tunedStrings: number[];
  onMarkStringTuned: (stringNumber: number) => void;
}

export function TunerView({ tunedStrings, onMarkStringTuned }: TunerViewProps) {
  const [presetId, setPresetId] = useState<TuningPresetId>('standard');
  const [selectedString, setSelectedString] = useState<GuitarStringSpec['stringNumber'] | null>(6);
  const [autoDetect, setAutoDetect] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<PitchAnalysis | null>(null);
  const [demoCentsOffset, setDemoCentsOffset] = useState<number | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const inTuneHoldCountRef = useRef<number>(0);

  const preset = TUNING_PRESETS[presetId];
  const activeTargetString =
    preset.strings.find((s) => s.stringNumber === selectedString) ?? preset.strings[0];

  const stopMicrophone = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    setMicActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopMicrophone();
    };
  }, [stopMicrophone]);

  // Keep preset/selectedString refs fresh inside the RAF loop
  const presetIdRef = useRef(presetId);
  const lockedStrRef = useRef<GuitarStringSpec['stringNumber'] | null>(
    autoDetect ? null : selectedString
  );
  useEffect(() => {
    presetIdRef.current = presetId;
    lockedStrRef.current = autoDetect ? null : selectedString;
  }, [presetId, autoDetect, selectedString]);

  const startMicrophone = async () => {
    setMicError(null);
    setDemoCentsOffset(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError(
        'Ваш браузер не поддерживает доступ к микрофону. Вы можете настроить гитару по эталонному звуку струн ниже.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      source.connect(analyser);

      const buffer = new Float32Array(analyser.fftSize);
      setMicActive(true);

      const loop = () => {
        analyser.getFloatTimeDomainData(buffer);
        const freq = detectPitch(buffer, ctx.sampleRate);
        if (freq !== null) {
          const result = analyzePitch(freq, presetIdRef.current, lockedStrRef.current);
          setAnalysis(result);
          if (result.status === 'in-tune') {
            inTuneHoldCountRef.current += 1;
            if (inTuneHoldCountRef.current >= 14) {
              onMarkStringTuned(result.nearestString.stringNumber);
              inTuneHoldCountRef.current = 0;
            }
          } else {
            inTuneHoldCountRef.current = 0;
          }
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch {
      setMicError(
        'Нет доступа к микрофону (запрещено или микрофон не подключён). Нажимайте на струны ниже, чтобы слушать эталонный звук и настраивать на слух.'
      );
      stopMicrophone();
    }
  };

  // Compute displayed analysis (real mic OR interactive demo simulation)
  const displayedAnalysis: PitchAnalysis | null =
    demoCentsOffset !== null
      ? analyzePitch(
          activeTargetString.frequency * Math.pow(2, demoCentsOffset / 1200),
          presetId,
          activeTargetString.stringNumber
        )
      : analysis;

  const clampedCents = displayedAnalysis
    ? Math.max(-50, Math.min(50, displayedAnalysis.centsFromTarget))
    : 0;
  // Map -50..+50 cents to -62..+62 degrees for gauge needle
  const needleAngle = (clampedCents / 50) * 62;

  const handleStringSelect = (spec: GuitarStringSpec) => {
    setSelectedString(spec.stringNumber);
    setAutoDetect(false);
    setDemoCentsOffset(null);
    guitarAudio.playFrequency(spec.frequency, { tone: 'clean', duration: 2.2, volume: 0.34 });
  };

  const handleDemoTest = (cents: number) => {
    stopMicrophone();
    setDemoCentsOffset(cents);
    const freq = activeTargetString.frequency * Math.pow(2, cents / 1200);
    guitarAudio.playFrequency(freq, { tone: 'clean', duration: 1.5, volume: 0.3 });
    if (Math.abs(cents) <= 5) {
      onMarkStringTuned(activeTargetString.stringNumber);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
            Тюнер для настройки электрогитары
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
            Настраивайте струны по микрофону в реальном времени или по чистому эталонному звуку
            каждой струны.
          </p>
        </div>

        {/* Tuning Preset Switcher */}
        <div
          role="group"
          aria-label="Выбор гитарного строя"
          className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start md:self-auto"
        >
          {(Object.keys(TUNING_PRESETS) as TuningPresetId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setPresetId(id);
                setDemoCentsOffset(null);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                presetId === id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {TUNING_PRESETS[id].shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Main Two-Zone Tuner Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Zone (7 cols): Live Needle Meter & Controls */}
        <section
          aria-label="Шкала настройки тюнера"
          className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">{preset.name}</p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">
                {autoDetect
                  ? 'Автоопределение ближайшей струны'
                  : `Выбрана ${activeTargetString.stringNumber}-я струна · ${activeTargetString.noteWithOctave} (${activeTargetString.solfege}) · ${activeTargetString.frequency.toFixed(1)} Гц`}
              </p>
            </div>

            <button
              type="button"
              onClick={micActive ? stopMicrophone : startMicrophone}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                micActive
                  ? 'bg-slate-900 text-white hover:bg-slate-800'
                  : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
              }`}
            >
              {micActive ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{micActive ? 'Выключить микрофон' : 'Включить микрофон'}</span>
            </button>
          </div>

          {micError && (
            <div
              role="alert"
              className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900"
            >
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>{micError}</span>
            </div>
          )}

          {/* Precision Semi-Circular Gauge SVG */}
          <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col items-center">
            <svg
              viewBox="0 0 360 185"
              className="w-full max-w-[360px] h-auto"
              role="img"
              aria-label="Стрелочный индикатор точности настройки струны"
            >
              {/* Outer scale arc */}
              <path
                d="M 40 162 A 140 140 0 0 1 320 162"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="10"
                strokeLinecap="round"
              />
              {/* Green sweet-spot center arc (-5 to +5 cents) */}
              <path
                d="M 164 23 A 140 140 0 0 1 196 23"
                fill="none"
                stroke="#059669"
                strokeWidth="12"
                strokeLinecap="round"
              />

              {/* Scale tick marks */}
              {[-50, -30, -15, 0, 15, 30, 50].map((val) => {
                const rad = (((val / 50) * 62 - 90) * Math.PI) / 180;
                const x1 = 180 + Math.cos(rad) * 124;
                const y1 = 162 + Math.sin(rad) * 124;
                const x2 = 180 + Math.cos(rad) * 138;
                const y2 = 162 + Math.sin(rad) * 138;
                const lx = 180 + Math.cos(rad) * 108;
                const ly = 162 + Math.sin(rad) * 108;
                return (
                  <g key={val}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={val === 0 ? '#059669' : '#64748B'}
                      strokeWidth={val === 0 ? 3 : 1.6}
                    />
                    <text
                      x={lx}
                      y={ly + 4}
                      textAnchor="middle"
                      fill={val === 0 ? '#059669' : '#64748B'}
                      fontSize="10.5"
                      fontWeight={val === 0 ? '700' : '500'}
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {val > 0 ? `+${val}` : val}
                    </text>
                  </g>
                );
              })}

              {/* Flat / Sharp labels */}
              <text x="58" y="178" fill="#B45309" fontSize="11" fontWeight="600">
                ♭ Ниже
              </text>
              <text x="302" y="178" textAnchor="end" fill="#DC2626" fontSize="11" fontWeight="600">
                Выше ♯
              </text>

              {/* Animated Needle */}
              <g
                transform={`rotate(${needleAngle} 180 162)`}
                style={{ transition: 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              >
                <line
                  x1="180"
                  y1="162"
                  x2="180"
                  y2="34"
                  stroke={
                    !displayedAnalysis
                      ? '#94A3B8'
                      : displayedAnalysis.status === 'in-tune'
                      ? '#059669'
                      : displayedAnalysis.status === 'flat'
                      ? '#D97706'
                      : '#DC2626'
                  }
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <circle cx="180" cy="162" r="9" fill="#0F172A" />
                <circle cx="180" cy="162" r="4" fill="#FFFFFF" />
              </g>
            </svg>

            {/* Primary numeric note readout */}
            <div className="mt-2 text-center space-y-1.5">
              <div className="flex items-baseline justify-center gap-3">
                <span
                  data-testid="tuner-note-display"
                  className="font-display text-5xl font-semibold text-slate-900 tabular-nums"
                >
                  {displayedAnalysis
                    ? `${displayedAnalysis.detectedNote}${displayedAnalysis.detectedOctave}`
                    : activeTargetString.noteWithOctave}
                </span>
                <span className="text-base font-medium text-slate-500">
                  {displayedAnalysis
                    ? displayedAnalysis.detectedSolfege
                    : activeTargetString.solfege}
                </span>
              </div>

              <div className="flex items-center justify-center gap-4 font-mono text-xs sm:text-sm text-slate-600 tabular-nums">
                <span>
                  {displayedAnalysis
                    ? `${displayedAnalysis.frequency.toFixed(1)} Гц`
                    : `Цель: ${activeTargetString.frequency.toFixed(1)} Гц`}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {displayedAnalysis
                    ? `${displayedAnalysis.centsFromTarget > 0 ? '+' : ''}${displayedAnalysis.centsFromTarget} цнт`
                    : 'Ожидание сигнала'}
                </span>
              </div>

              {/* Dual-coded status indicator (Icon + Text + Color) */}
              <div className="pt-2">
                {!displayedAnalysis ? (
                  <p className="text-sm text-slate-600">
                    Включите микрофон и дёрните открытую струну, либо нажмите кнопку струны справа
                  </p>
                ) : displayedAnalysis.status === 'in-tune' ? (
                  <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#059669]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>В строю · {displayedAnalysis.instruction}</span>
                  </p>
                ) : displayedAnalysis.status === 'flat' ? (
                  <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#B45309]">
                    <ArrowUp className="w-4 h-4" />
                    <span>Ниже · {displayedAnalysis.instruction}</span>
                  </p>
                ) : (
                  <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#DC2626]">
                    <ArrowDown className="w-4 h-4" />
                    <span>Выше · {displayedAnalysis.instruction}</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Interactive calibration / ear-training strip */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  guitarAudio.playFrequency(activeTargetString.frequency, {
                    tone: 'clean',
                    duration: 2.4,
                    volume: 0.34,
                  })
                }
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-[#1D4ED8]" />
                <span>Эталон {activeTargetString.noteWithOctave}</span>
              </button>

              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer select-none whitespace-nowrap shrink-0">
                <input
                  type="checkbox"
                  checked={autoDetect}
                  onChange={(e) => setAutoDetect(e.target.checked)}
                  className="w-4 h-4 accent-[#1D4ED8] rounded cursor-pointer"
                />
                <span>Автовыбор струны</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
              <span className="text-slate-500 font-medium whitespace-nowrap">
                Проверка шкалы без микрофона:
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleDemoTest(-22)}
                  className="px-2.5 py-1.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Ниже (−22)
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoTest(0)}
                  className="px-2.5 py-1.5 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-800 font-medium hover:bg-emerald-100 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Точно (0)
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoTest(19)}
                  className="px-2.5 py-1.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Выше (+19)
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Right Zone (5 cols): Interactive 6-String Selector & Headstock Map */}
        <section
          aria-label="Выбор и прослушивание струн"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Струны строя {preset.shortLabel}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Нажмите на струну, чтобы услышать её эталонный тон
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
              {tunedStrings.length}/6 проверено
            </span>
          </div>

          <div className="space-y-2">
            {preset.strings.map((spec) => {
              const isSelected = !autoDetect && selectedString === spec.stringNumber;
              const isChecked = tunedStrings.includes(spec.stringNumber);
              return (
                <div
                  key={spec.stringNumber}
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-[#1D4ED8]/8 border-[#1D4ED8]/50'
                      : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleStringSelect(spec)}
                    className="flex-1 flex items-center gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] rounded"
                  >
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center font-mono text-sm font-bold shrink-0 ${
                        isSelected
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-white border border-slate-200 text-slate-900'
                      }`}
                    >
                      {spec.stringNumber}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {spec.noteWithOctave} · {spec.solfege}
                      </p>
                      <p className="font-mono text-xs text-slate-500 tabular-nums">
                        {spec.frequency.toFixed(1)} Гц
                        {spec.stringNumber === 6
                          ? ' · самая толстая'
                          : spec.stringNumber === 1
                          ? ' · самая тонкая'
                          : ''}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStringSelect(spec)}
                      aria-label={`Прослушать ${spec.stringNumber}-ю струну ${spec.noteWithOctave}`}
                      className="p-2 rounded-lg text-slate-600 hover:text-[#1D4ED8] hover:bg-white border border-transparent hover:border-slate-200 transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMarkStringTuned(spec.stringNumber)}
                      aria-label={`Отметить ${spec.stringNumber}-ю струну настроенной`}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        isChecked
                          ? 'bg-emerald-50 border-emerald-200 text-[#059669]'
                          : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {isChecked ? 'В строю' : 'Готово'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">{preset.description}</p>
        </section>
      </div>

      {/* Illustrated Step-by-Step Beginner Guide to Tuning */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 bg-slate-100 min-h-[220px]">
          <img
            src={LESSON_IMAGES.headstock}
            alt="Крупный план: настройка колка на голове грифа электрогитары"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Пошаговая инструкция: как настроить струны без риска порвать их
          </h2>
          <ol className="space-y-3 text-sm text-slate-700 leading-relaxed">
            <li className="flex items-start gap-3">
              <span className="font-mono text-xs font-bold text-[#1D4ED8] bg-[#1D4ED8]/10 px-2 py-1 rounded shrink-0">
                01
              </span>
              <span>
                Начинайте с 6-й (самой толстой) струны и идите по порядку к 1-й. Перед поворотом
                колка проведите взглядом по струне, чтобы точно крутить нужный колок.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-mono text-xs font-bold text-[#1D4ED8] bg-[#1D4ED8]/10 px-2 py-1 rounded shrink-0">
                02
              </span>
              <span>
                Дёргайте струну мягко и ровно раз в 2 секунды, поворачивая колок плавно на
                четверть оборота. Если высота не меняется — вы крутите другой колок!
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-mono text-xs font-bold text-[#1D4ED8] bg-[#1D4ED8]/10 px-2 py-1 rounded shrink-0">
                03
              </span>
              <span>
                Подводите струну к нулю всегда снизу вверх (на натяжение). После настройки всех 6
                струн пробегитесь по ним ещё раз — на электрогитарах с тремоло-бриджем строй может
                слегка сместиться.
              </span>
            </li>
          </ol>
        </div>
      </section>
    </div>
  );
}
