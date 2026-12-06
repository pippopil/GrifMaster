import { useState } from 'react';
import { ArrowRight, CheckCircle2, SlidersHorizontal } from 'lucide-react';
import { CURRICULUM_LESSONS, LESSON_IMAGES, type Lesson } from '../data/curriculum';
import {
  computeCourseSummary,
  getLessonCompletedStepCount,
  isLessonCompleted,
  type ProgressState,
} from '../utils/curriculumProgress';
import { StepIllustration } from './StepIllustration';

interface CourseRoadmapViewProps {
  progress: ProgressState;
  onOpenLesson: (lessonId: string, stepIndex?: number) => void;
  onOpenTuner: () => void;
}

type LevelFilter = 'all' | 1 | 2 | 3;

export function CourseRoadmapView({
  progress,
  onOpenLesson,
  onOpenTuner,
}: CourseRoadmapViewProps) {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const summary = computeCourseSummary(CURRICULUM_LESSONS, progress);

  const filteredLessons =
    levelFilter === 'all'
      ? CURRICULUM_LESSONS
      : CURRICULUM_LESSONS.filter((l) => l.level === levelFilter);

  const nextLesson =
    CURRICULUM_LESSONS.find((l) => l.id === summary.nextRecommendedLessonId) ??
    CURRICULUM_LESSONS[0];

  const handleStartRecommended = () => {
    onOpenLesson(summary.nextRecommendedLessonId, summary.nextRecommendedStepIndex);
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Editorial 2-column Hero Split (items-stretch, balanced height) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 lg:p-10">
          <div>
            <p className="text-xs sm:text-sm font-medium text-[#1D4ED8]">
              Самоучитель электрогитары с нуля · 6 уроков · 18 пошаговых заданий
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.12] tracking-tight text-slate-900">
              От первой настройки струн до уверенного рок-риффа
            </h1>
            <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
              Каждый урок разбит на короткие практические шаги с наглядными фотографиями,
              интерактивным грифом, озвучкой фраз и встроенным тюнером. Отмечайте выполненные
              задания и двигайтесь в своём темпе.
            </p>
          </div>

          <div className="mt-8 space-y-5">
            {/* Overall Progress Bar */}
            <div className="pt-5 border-t border-slate-100">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="font-medium text-slate-700">Ваш прогресс курса</span>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {summary.completedSteps} из {summary.totalSteps} заданий ({summary.percentComplete}%)
                </span>
              </div>
              <div
                className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={summary.percentComplete}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Прогресс прохождения курса"
              >
                <div
                  className="h-full bg-[#1D4ED8] rounded-full transition-transform duration-300 origin-left"
                  style={{ width: `${Math.max(summary.percentComplete, 2)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Следующий шаг: Урок {nextLesson.number} — {nextLesson.title}
              </p>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleStartRecommended}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                <span>
                  {summary.completedSteps > 0 ? 'Продолжить с текущего шага' : 'Начать с Урока 01'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenTuner}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-slate-800 bg-slate-100 rounded-xl hover:bg-slate-200/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#1D4ED8]" />
                <span>Настроить струны в тюнере</span>
              </button>
            </div>
          </div>
        </div>

        {/* Hero visual filling full column height */}
        <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 min-h-[280px]">
          <img
            src={LESSON_IMAGES.posture}
            alt="Учебная студия: правильная посадка с электрогитарой для начинающих"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Curriculum Roadmap Section */}
      <section aria-labelledby="curriculum-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h2
              id="curriculum-heading"
              className="font-display text-2xl sm:text-3xl font-semibold text-slate-900"
            >
              Программа обучения по заданиям
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Последовательный путь от знакомства с инструментом к пауэр-аккордам и ритмическому бою.
            </p>
          </div>

          {/* Interactive level filter buttons */}
          <div
            role="group"
            aria-label="Фильтр уроков по уровню сложности"
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start sm:self-auto"
          >
            {(
              [
                { id: 'all', label: 'Все уроки' },
                { id: 1, label: 'Уровень 1' },
                { id: 2, label: 'Уровень 2' },
                { id: 3, label: 'Уровень 3' },
              ] as { id: LevelFilter; label: string }[]
            ).map((tab) => (
              <button
                key={String(tab.id)}
                type="button"
                onClick={() => setLevelFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  levelFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Lesson Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLessons.map((lesson) => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              progress={progress}
              isRecommended={lesson.id === summary.nextRecommendedLessonId}
              onSelect={() => onOpenLesson(lesson.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

interface LessonCardProps {
  lesson: Lesson;
  progress: ProgressState;
  isRecommended: boolean;
  onSelect: () => void;
}

function LessonCard({ lesson, progress, isRecommended, onSelect }: LessonCardProps) {
  const completedCount = getLessonCompletedStepCount(lesson, progress);
  const completed = isLessonCompleted(lesson, progress);
  const totalCount = lesson.steps.length;

  return (
    <article
      className={`flex flex-col bg-white rounded-2xl border overflow-hidden transition-colors duration-150 ${
        isRecommended ? 'border-[#1D4ED8]/50' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      {/* Visual cover */}
      <div className="bg-slate-50 border-b border-slate-100">
        {lesson.coverType === 'photo' && lesson.coverImage ? (
          <div className="aspect-[4/3] w-full overflow-hidden">
            <img
              src={lesson.coverImage}
              alt={lesson.coverAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="aspect-[4/3] w-full overflow-hidden flex items-center justify-center bg-[#F8FAFC] p-2">
            <StepIllustration
              visualType={lesson.coverType}
              imageAlt={lesson.coverAlt}
              compact
            />
          </div>
        )}
      </div>

      {/* Card Body — No pill badges; clean editorial metadata with · separators */}
      <div className="flex-1 flex flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-600">
            {lesson.levelName} · {lesson.durationLabel}
          </span>
          {completed ? (
            <span className="inline-flex items-center gap-1 font-semibold text-[#059669]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Пройден
            </span>
          ) : (
            <span className="font-mono tabular-nums text-slate-500">
              {completedCount}/{totalCount} шагов
            </span>
          )}
        </div>

        <h3 className="mt-2.5 text-lg font-bold text-slate-900 leading-snug">
          <span className="font-mono text-[#1D4ED8] mr-1.5">{lesson.number}.</span>{' '}
          {lesson.title}
        </h3>

        <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">{lesson.subtitle}</p>

        <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
          {lesson.skills.join(' · ')}
        </p>

        <button
          type="button"
          onClick={onSelect}
          className={`mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
            isRecommended
              ? 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
              : 'bg-slate-100 text-slate-900 hover:bg-slate-200/80'
          }`}
        >
          <span>
            {completed
              ? 'Повторить урок'
              : completedCount > 0
              ? 'Продолжить задания'
              : 'Открыть урок'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
}
