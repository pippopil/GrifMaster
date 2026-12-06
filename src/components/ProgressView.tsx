import { useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, RotateCcw } from 'lucide-react';
import { CURRICULUM_LESSONS } from '../data/curriculum';
import {
  computeCourseSummary,
  evaluateMilestones,
  getLessonCompletedStepCount,
  isLessonCompleted,
  type ProgressState,
} from '../utils/curriculumProgress';

interface ProgressViewProps {
  progress: ProgressState;
  onOpenLesson: (lessonId: string, stepIndex?: number) => void;
  onResetProgress: () => void;
}

export function ProgressView({
  progress,
  onOpenLesson,
  onResetProgress,
}: ProgressViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const summary = computeCourseSummary(CURRICULUM_LESSONS, progress);
  const milestones = evaluateMilestones(CURRICULUM_LESSONS, progress);
  const unlockedCount = milestones.filter((m) => m.unlocked).length;

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
            Ваш прогресс и достижения
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">
            Все выполненные шаги, проверенные струны и пройденные уроки сохраняются в вашем
            браузере.
          </p>
        </div>

        {/* Inline confirmed reset (no window.confirm) */}
        <div className="shrink-0">
          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Сбросить прогресс</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded-lg">
              <span className="text-xs font-medium text-red-900 px-1">Сбросить всё?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmingReset(false);
                }}
                className="px-2.5 py-1 text-xs font-semibold text-white bg-[#DC2626] rounded hover:bg-red-700 cursor-pointer"
              >
                Да, сбросить
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 cursor-pointer"
              >
                Отмена
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Summary metrics strip (clean, hairline dividers, tabular numbers) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Выполнено заданий</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
            {summary.completedSteps} / {summary.totalSteps}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Пройдено уроков</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
            {summary.completedLessons} / {summary.totalLessons}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Настроено струн в тюнере</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
            {progress.tunedStrings.length} / 6
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Открыто этапов</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-[#1D4ED8] tabular-nums">
            {unlockedCount} / {milestones.length}
          </p>
        </div>
      </div>

      {/* Main Split: Lesson Ledger + Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Прогресс по урокам курса
          </h2>
          <div className="divide-y divide-slate-100">
            {CURRICULUM_LESSONS.map((lesson) => {
              const done = getLessonCompletedStepCount(lesson, progress);
              const total = lesson.steps.length;
              const finished = isLessonCompleted(lesson, progress);
              return (
                <div
                  key={lesson.id}
                  className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs text-slate-500">{lesson.levelName}</p>
                    <p className="text-sm sm:text-base font-semibold text-slate-900">
                      <span className="font-mono text-[#1D4ED8] mr-1.5">{lesson.number}.</span>{' '}
                      {lesson.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        finished ? 'text-[#059669]' : 'text-slate-600'
                      }`}
                    >
                      {done}/{total} шагов
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenLesson(lesson.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-[#1D4ED8]/8 rounded-lg hover:bg-[#1D4ED8]/15 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>{finished ? 'Повторить' : 'Перейти'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Ключевые вехи обучения
          </h2>
          <div className="space-y-3">
            {milestones.map((m) => (
              <div
                key={m.id}
                className={`p-4 rounded-xl border flex items-start gap-3 ${
                  m.unlocked
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-slate-50/60 border-slate-200'
                }`}
              >
                {m.unlocked ? (
                  <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {m.title}{' '}
                    <span
                      className={`ml-1 text-xs font-medium ${
                        m.unlocked ? 'text-[#059669]' : 'text-slate-500'
                      }`}
                    >
                      · {m.unlocked ? 'Открыто' : 'В процессе'}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">{m.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
