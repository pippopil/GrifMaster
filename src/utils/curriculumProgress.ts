import type { Lesson } from '../data/curriculum';

export interface ProgressState {
  completedStepIds: string[];
  checkedTaskIds: string[];
  solvedQuizStepIds: string[];
  tunedStrings: number[];
}

export const INITIAL_PROGRESS_STATE: ProgressState = {
  completedStepIds: [],
  checkedTaskIds: [],
  solvedQuizStepIds: [],
  tunedStrings: [],
};

export const PROGRESS_STORAGE_KEY = 'grifmaster_progress_v1';

export interface CourseSummary {
  totalSteps: number;
  completedSteps: number;
  percentComplete: number;
  totalLessons: number;
  completedLessons: number;
  nextRecommendedLessonId: string;
  nextRecommendedStepIndex: number;
}

export function isLessonCompleted(lesson: Lesson, progress: ProgressState): boolean {
  if (lesson.steps.length === 0) return false;
  return lesson.steps.every((step) => progress.completedStepIds.includes(step.id));
}

export function getLessonCompletedStepCount(lesson: Lesson, progress: ProgressState): number {
  return lesson.steps.filter((step) => progress.completedStepIds.includes(step.id)).length;
}

export function computeCourseSummary(lessons: Lesson[], progress: ProgressState): CourseSummary {
  const totalSteps = lessons.reduce((acc, l) => acc + l.steps.length, 0);
  const completedStepSet = new Set(progress.completedStepIds);

  let completedSteps = 0;
  let completedLessons = 0;
  let nextRecommendedLessonId = lessons[0]?.id ?? '';
  let nextRecommendedStepIndex = 0;
  let foundNext = false;

  for (const lesson of lessons) {
    let lessonDoneCount = 0;
    lesson.steps.forEach((step, idx) => {
      if (completedStepSet.has(step.id)) {
        completedSteps += 1;
        lessonDoneCount += 1;
      } else if (!foundNext) {
        nextRecommendedLessonId = lesson.id;
        nextRecommendedStepIndex = idx;
        foundNext = true;
      }
    });
    if (lesson.steps.length > 0 && lessonDoneCount === lesson.steps.length) {
      completedLessons += 1;
    }
  }

  const percentComplete = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  return {
    totalSteps,
    completedSteps,
    percentComplete,
    totalLessons: lessons.length,
    completedLessons,
    nextRecommendedLessonId,
    nextRecommendedStepIndex,
  };
}

export function toggleChecklistTask(progress: ProgressState, taskId: string): ProgressState {
  const exists = progress.checkedTaskIds.includes(taskId);
  return {
    ...progress,
    checkedTaskIds: exists
      ? progress.checkedTaskIds.filter((id) => id !== taskId)
      : [...progress.checkedTaskIds, taskId],
  };
}

export function markStepComplete(
  progress: ProgressState,
  stepId: string,
  checklistIds: string[] = []
): ProgressState {
  const nextSteps = progress.completedStepIds.includes(stepId)
    ? progress.completedStepIds
    : [...progress.completedStepIds, stepId];

  const mergedChecks = Array.from(new Set([...progress.checkedTaskIds, ...checklistIds]));

  return {
    ...progress,
    completedStepIds: nextSteps,
    checkedTaskIds: mergedChecks,
  };
}

export function markQuizSolved(progress: ProgressState, stepId: string): ProgressState {
  if (progress.solvedQuizStepIds.includes(stepId)) return progress;
  return {
    ...progress,
    solvedQuizStepIds: [...progress.solvedQuizStepIds, stepId],
  };
}

export function markStringTuned(progress: ProgressState, stringNumber: number): ProgressState {
  if (progress.tunedStrings.includes(stringNumber)) return progress;
  return {
    ...progress,
    tunedStrings: [...progress.tunedStrings, stringNumber].sort((a, b) => b - a),
  };
}

export function parseStoredProgress(raw: string | null): ProgressState {
  if (!raw) return INITIAL_PROGRESS_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      completedStepIds: Array.isArray(parsed.completedStepIds)
        ? parsed.completedStepIds.filter((x): x is string => typeof x === 'string')
        : [],
      checkedTaskIds: Array.isArray(parsed.checkedTaskIds)
        ? parsed.checkedTaskIds.filter((x): x is string => typeof x === 'string')
        : [],
      solvedQuizStepIds: Array.isArray(parsed.solvedQuizStepIds)
        ? parsed.solvedQuizStepIds.filter((x): x is string => typeof x === 'string')
        : [],
      tunedStrings: Array.isArray(parsed.tunedStrings)
        ? parsed.tunedStrings.filter((x): x is number => typeof x === 'number')
        : [],
    };
  } catch {
    return INITIAL_PROGRESS_STATE;
  }
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export function evaluateMilestones(lessons: Lesson[], progress: ProgressState): Milestone[] {
  const summary = computeCourseSummary(lessons, progress);
  const lesson1 = lessons.find((l) => l.id === 'lesson-1-anatomy');
  const lesson5 = lessons.find((l) => l.id === 'lesson-5-power-chords');
  const lesson6 = lessons.find((l) => l.id === 'lesson-6-open-chords');

  return [
    {
      id: 'first-step',
      title: 'Первый шаг',
      description: 'Выполните первое практическое задание курса.',
      unlocked: summary.completedSteps >= 1,
    },
    {
      id: 'guitar-ready',
      title: 'Готов к игре',
      description: 'Завершите первый урок по устройству гитары и посадке.',
      unlocked: Boolean(lesson1 && isLessonCompleted(lesson1, progress)),
    },
    {
      id: 'in-tune',
      title: 'Идеальный строй',
      description: 'Проверьте или настройте все 6 струн в тюнере.',
      unlocked: progress.tunedStrings.length >= 6,
    },
    {
      id: 'rock-riff',
      title: 'Первый рок-рифф',
      description: 'Освойте пауэр-аккорды и приём Palm Muting в 5-м уроке.',
      unlocked: Boolean(lesson5 && isLessonCompleted(lesson5, progress)),
    },
    {
      id: 'course-complete',
      title: 'Выпускник базового курса',
      description: 'Выполните все 6 уроков и финальную аккордовую прогрессию.',
      unlocked: Boolean(lesson6 && summary.completedLessons === summary.totalLessons),
    },
  ];
}
