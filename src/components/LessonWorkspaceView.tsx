import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  SlidersHorizontal,
} from 'lucide-react';
import type { Lesson } from '../data/curriculum';
import type { AmpTone } from '../utils/audioEngine';
import type { ProgressState } from '../utils/curriculumProgress';
import { AudioPlayer } from './AudioPlayer';
import { InteractiveFretboard } from './InteractiveFretboard';
import { StepIllustration } from './StepIllustration';
import { TablaturePlayer } from './TablaturePlayer';

interface LessonWorkspaceViewProps {
  lesson: Lesson;
  initialStepIndex: number;
  progress: ProgressState;
  hasNextLesson: boolean;
  onBackToCourse: () => void;
  onOpenTuner: () => void;
  onToggleChecklistTask: (taskId: string) => void;
  onCompleteStep: (stepId: string, checklistIds: string[]) => void;
  onSolveQuiz: (stepId: string) => void;
  onGoToNextLesson: () => void;
}

export function LessonWorkspaceView({
  lesson,
  initialStepIndex,
  progress,
  hasNextLesson,
  onBackToCourse,
  onOpenTuner,
  onToggleChecklistTask,
  onCompleteStep,
  onSolveQuiz,
  onGoToNextLesson,
}: LessonWorkspaceViewProps) {
  const [stepIndex, setStepIndex] = useState(
    Math.min(Math.max(0, initialStepIndex), lesson.steps.length - 1)
  );
  const [tone, setTone] = useState<AmpTone>('clean');
  const [activeTabColumn, setActiveTabColumn] = useState(-1);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<'correct' | 'wrong' | null>(null);

  const step = lesson.steps[stepIndex] ?? lesson.steps[0];
  const isStepCompleted = progress.completedStepIds.includes(step.id);
  const isQuizSolved = progress.solvedQuizStepIds.includes(step.id);
  const isLastStep = stepIndex === lesson.steps.length - 1;

  useEffect(() => {
    setStepIndex(Math.min(Math.max(0, initialStepIndex), lesson.steps.length - 1));
  }, [lesson.id, initialStepIndex, lesson.steps.length]);

  useEffect(() => {
    setTone(step.defaultTone ?? 'clean');
    setActiveTabColumn(-1);
    setSelectedQuizOption(isQuizSolved && step.quiz ? step.quiz.correctIndex : null);
    setQuizFeedback(isQuizSolved ? 'correct' : null);
  }, [step.id, step.defaultTone, step.quiz, isQuizSolved]);

  const activeNotes =
    activeTabColumn >= 0 && step.tabSequence && step.tabSequence[activeTabColumn]
      ? step.tabSequence[activeTabColumn].notes
      : [];

  const handleQuizSelect = (optionIdx: number) => {
    if (!step.quiz) return;
    setSelectedQuizOption(optionIdx);
    if (optionIdx === step.quiz.correctIndex) {
      setQuizFeedback('correct');
      onSolveQuiz(step.id);
    } else {
      setQuizFeedback('wrong');
    }
  };

  const handleCompleteAndAdvance = () => {
    onCompleteStep(
      step.id,
      step.checklist.map((c) => c.id)
    );
    if (!isLastStep) {
      setStepIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (hasNextLesson) {
      onGoToNextLesson();
    } else {
      onBackToCourse();
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top breadcrumb & lesson title bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <button
            type="button"
            onClick={onBackToCourse}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Вернуться к программе курса</span>
          </button>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-slate-900">
            Урок {lesson.number}. {lesson.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {lesson.levelName} · Шаг {stepIndex + 1} из {lesson.steps.length} · ~{step.durationMinutes} мин
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenTuner}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#1D4ED8]" />
          <span>Открыть тюнер</span>
        </button>
      </div>

      {/* Two-Zone Educational Sandbox Layout: Left Interactive Stage (65%) + Right Task Deck (35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left / Main Interactive Stage */}
        <div className="lg:col-span-8 space-y-6">
          {/* Step header & photo / interactive diagram */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-900">
                Шаг {stepIndex + 1}. {step.title}
              </h2>
              {isStepCompleted && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
                  <CheckCircle2 className="w-4 h-4" />
                  Шаг выполнен
                </span>
              )}
            </div>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{step.summary}</p>

            {/* Step visual illustration or interactive SVG diagram */}
            <StepIllustration
              visualType={step.visualType}
              imageSrc={step.imageSrc}
              imageAlt={step.imageAlt}
              imageCaption={step.imageCaption}
            />

            {/* Clear numbered step-by-step instructions */}
            <div className="space-y-3 pt-1">
              <h3 className="text-sm font-semibold text-slate-900">Пошаговая инструкция</h3>
              <ol className="space-y-3">
                {step.instructions.map((text, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-slate-100 font-mono text-xs font-semibold text-slate-700 shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{text}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Subtle hairline tip box (no thick left border) */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-semibold text-slate-900 mb-1">Совет преподавателя</p>
              <p className="text-sm text-slate-600 leading-relaxed">{step.tip}</p>
            </div>

            {step.openTunerShortcut && (
              <div className="p-4 rounded-xl bg-[#1D4ED8]/5 border border-[#1D4ED8]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Проверьте строй прямо сейчас
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Перейдите в тюнер с микрофоном и эталонным звуком для всех 6 струн.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenTuner}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Перейти в тюнер
                </button>
              </div>
            )}
          </div>

          {/* Audio example player for listening to the correct exercise sound */}
          {step.audioExample && (
            <AudioPlayer
              src={step.audioExample.src}
              title={step.audioExample.title}
              description={step.audioExample.description}
              toneLabel={step.audioExample.toneLabel}
              bpm={step.audioExample.bpm}
            />
          )}

          {/* Interactive Fretboard when the step includes playable notes/chords */}
          {step.fretboardDots && (
            <InteractiveFretboard
              title={step.fretboardTitle}
              dots={step.fretboardDots}
              fretRange={step.fretRange}
              tone={tone}
              activeNotes={activeNotes}
            />
          )}

          {/* Interactive Tablature + Metronome Player when the step has a sequence */}
          {step.tabSequence && (
            <TablaturePlayer
              sequence={step.tabSequence}
              tone={tone}
              onToneChange={setTone}
              defaultBpm={step.recommendedBpm ?? 80}
              activeStepIndex={activeTabColumn}
              onActiveStepChange={setActiveTabColumn}
            />
          )}
        </div>

        {/* Right / Control & Practical Task Deck */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {/* Step Navigator */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Шаги этого урока</h3>
            <div className="space-y-1.5">
              {lesson.steps.map((s, idx) => {
                const done = progress.completedStepIds.includes(s.id);
                const current = idx === stepIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStepIndex(idx)}
                    aria-current={current ? 'step' : undefined}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start gap-2.5 text-sm transition-colors cursor-pointer ${
                      current
                        ? 'bg-[#1D4ED8]/10 text-[#1D4ED8] font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    ) : (
                      <Circle
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          current ? 'text-[#1D4ED8]' : 'text-slate-300'
                        }`}
                      />
                    )}
                    <span className="leading-snug">
                      {idx + 1}. {s.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Practical Task Checklist */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Практическое задание</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Отметьте пункты после выполнения на вашей электрогитаре
              </p>
            </div>

            <div className="space-y-2.5">
              {step.checklist.map((item) => {
                const checked = progress.checkedTaskIds.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border transition-colors cursor-pointer ${
                      checked
                        ? 'bg-emerald-50/60 border-emerald-200 text-slate-900'
                        : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100/70'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleChecklistTask(item.id)}
                      className="mt-0.5 w-4 h-4 accent-[#059669] rounded cursor-pointer shrink-0"
                    />
                    <span className="text-sm leading-snug">{item.text}</span>
                  </label>
                );
              })}
            </div>

            {/* Optional quick self-check quiz */}
            {step.quiz && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <p className="text-sm font-semibold text-slate-900">
                  Проверка понимания: {step.quiz.question}
                </p>
                <div className="space-y-2">
                  {step.quiz.options.map((opt, idx) => {
                    const chosen = selectedQuizOption === idx;
                    const isCorrect = idx === step.quiz?.correctIndex;
                    let btnStyle =
                      'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50';
                    if (chosen && isCorrect) {
                      btnStyle = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-medium';
                    } else if (chosen && !isCorrect) {
                      btnStyle = 'bg-red-50 border-red-300 text-red-900';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleQuizSelect(idx)}
                        className={`w-full text-left px-3.5 py-2.5 text-sm rounded-xl border transition-colors cursor-pointer ${btnStyle}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizFeedback === 'correct' && (
                  <p className="text-xs font-medium text-[#059669]">{step.quiz.explanation}</p>
                )}
                {quizFeedback === 'wrong' && (
                  <p className="text-xs font-medium text-[#DC2626]">
                    Попробуйте ещё раз — подсказка есть в инструкции выше.
                  </p>
                )}
              </div>
            )}

            {/* Primary completion button */}
            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={handleCompleteAndAdvance}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                <Check className="w-4 h-4" />
                <span>
                  {!isLastStep
                    ? 'Выполнить шаг и перейти далее'
                    : hasNextLesson
                    ? 'Завершить урок и открыть следующий'
                    : 'Завершить финальный урок'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                  className="w-full px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  Вернуться к предыдущему шагу
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
