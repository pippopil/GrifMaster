import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  PLAYBACK_RATES,
  clampPlaybackRate,
  computeProgressPercent,
  formatAudioTime,
  type PlaybackRate,
} from '../utils/audioPlayerUtils';

export interface AudioPlayerProps {
  src: string;
  title: string;
  description?: string;
  toneLabel?: 'Clean' | 'Overdrive';
  bpm?: number;
}

export function AudioPlayer({
  src,
  title,
  description,
  toneLabel,
  bpm,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<PlaybackRate>(1);
  const [isLooping, setIsLooping] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Reset player state cleanly whenever the lesson step's audio src changes
  useEffect(() => {
    const audio = audioRef.current;
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setLoadError(null);

    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.playbackRate = playbackRate;
      if ('preservesPitch' in audio) {
        (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true;
      }
      audio.load();
    }
  }, [src]);

  // Keep playbackRate, loop, and muted properties synced with the <audio> element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = clampPlaybackRate(playbackRate);
    if ('preservesPitch' in audio) {
      (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true;
    }
    audio.loop = isLooping;
    audio.muted = isMuted;
  }, [playbackRate, isLooping, isMuted]);

  const handleTogglePlay = async () => {
    const audio = audioRef.current;
    if (!audio || loadError) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
      setLoadError('Браузер заблокировал воспроизведение. Нажмите кнопку ещё раз.');
    }
  };

  const handleRestart = async () => {
    const audio = audioRef.current;
    if (!audio || loadError) return;
    audio.currentTime = 0;
    setCurrentTime(0);
    if (isPlaying) {
      try {
        await audio.play();
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const handleSeek = (nextTime: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const progressPct = computeProgressPercent(currentTime, duration);
  const metadataParts = [
    'Аудио-пример упражнения',
    toneLabel,
    bpm ? `${bpm} уд/мин` : null,
  ].filter(Boolean);

  return (
    <section
      aria-label={`Аудио-пример: ${title}`}
      data-testid="lesson-audio-player"
      className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
    >
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          if (Number.isFinite(el.duration)) {
            setDuration(el.duration);
          }
          setLoadError(null);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
        }}
        onEnded={() => {
          if (!isLooping) {
            setIsPlaying(false);
            setCurrentTime(0);
          }
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onError={() => {
          setIsPlaying(false);
          setLoadError('Не удалось загрузить аудио-файл упражнения.');
        }}
      />

      {/* Header row */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-[#1D4ED8]">{metadataParts.join(' · ')}</p>
          <h3 className="mt-0.5 text-base font-bold text-slate-900">{title}</h3>
          {description && (
            <p className="mt-0.5 text-xs sm:text-sm text-slate-600">{description}</p>
          )}
        </div>

        <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums whitespace-nowrap shrink-0 pt-0.5">
          {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
        </span>
      </div>

      {/* Main player controls & timeline */}
      <div className="p-5 bg-[#F8FAFC] space-y-4">
        {loadError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-900"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{loadError}</span>
          </div>
        )}

        {/* Seekable timeline slider */}
        <div className="space-y-1.5">
          <div className="relative h-7 flex items-center">
            <div
              aria-hidden="true"
              className="w-full h-2 rounded-full bg-slate-200 overflow-hidden"
            >
              <div
                className="h-full bg-[#1D4ED8] rounded-full transition-[width] duration-100"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 1}
              step={0.05}
              value={Math.min(currentTime, duration > 0 ? duration : 1)}
              disabled={duration <= 0 || Boolean(loadError)}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label={`Перемотка аудио-примера «${title}»`}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            />
          </div>
        </div>

        {/* Transport controls & practice speed bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              disabled={Boolean(loadError)}
              aria-label={
                isPlaying
                  ? `Пауза аудио-примера «${title}»`
                  : `Воспроизвести аудио-пример «${title}»`
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? 'Пауза' : 'Слушать пример'}</span>
            </button>

            <button
              type="button"
              onClick={handleRestart}
              disabled={Boolean(loadError)}
              aria-label="Начать воспроизведение сначала"
              title="Сначала"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsLooping((prev) => !prev)}
              aria-pressed={isLooping}
              aria-label={isLooping ? 'Выключить повтор упражнения' : 'Включить повтор упражнения'}
              className={`inline-flex items-center gap-1.5 px-3 h-10 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                isLooping
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>Повтор</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Speed segmented control (for slow guitar practice) */}
            <div
              role="group"
              aria-label="Скорость воспроизведения аудио-примера"
              className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg"
            >
              {PLAYBACK_RATES.map((rate) => {
                const active = playbackRate === rate;
                return (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setPlaybackRate(rate)}
                    className={`px-2.5 py-1 text-xs font-mono font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {rate === 1 ? '1×' : `${rate}×`}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              aria-label={isMuted ? 'Включить звук' : 'Выключить звук'}
              aria-pressed={isMuted}
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
