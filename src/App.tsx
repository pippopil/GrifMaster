/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CourseRoadmapView } from './components/CourseRoadmapView';
import { FretboardTrainerView } from './components/FretboardTrainerView';
import { LessonWorkspaceView } from './components/LessonWorkspaceView';
import { ProgressView } from './components/ProgressView';
import { TopBar, type ActiveTab } from './components/TopBar';
import { TunerView } from './components/TunerView';
import { CURRICULUM_LESSONS } from './data/curriculum';
import {
  INITIAL_PROGRESS_STATE,
  PROGRESS_STORAGE_KEY,
  computeCourseSummary,
  markQuizSolved,
  markStepComplete,
  markStringTuned,
  parseStoredProgress,
  toggleChecklistTask,
  type ProgressState,
} from './utils/curriculumProgress';

function loadInitialProgress(): ProgressState {
  if (typeof window === 'undefined') return INITIAL_PROGRESS_STATE;
  return parseStoredProgress(window.localStorage.getItem(PROGRESS_STORAGE_KEY));
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('course');
  const [activeLessonId, setActiveLessonId] = useState<string>(CURRICULUM_LESSONS[0].id);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [progress, setProgress] = useState<ProgressState>(loadInitialProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors in private contexts
    }
  }, [progress]);

  const summary = computeCourseSummary(CURRICULUM_LESSONS, progress);
  const activeLessonIndex = CURRICULUM_LESSONS.findIndex((l) => l.id === activeLessonId);
  const activeLesson =
    CURRICULUM_LESSONS[activeLessonIndex >= 0 ? activeLessonIndex : 0] ?? CURRICULUM_LESSONS[0];

  const handleOpenLesson = (lessonId: string, stepIdx = 0) => {
    setActiveLessonId(lessonId);
    setActiveStepIndex(stepIdx);
    setActiveTab('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueLesson = () => {
    handleOpenLesson(summary.nextRecommendedLessonId, summary.nextRecommendedStepIndex);
  };

  const handleNavigate = (tab: Exclude<ActiveTab, 'lesson'>) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToNextLesson = () => {
    const nextIdx = activeLessonIndex + 1;
    if (nextIdx < CURRICULUM_LESSONS.length) {
      handleOpenLesson(CURRICULUM_LESSONS[nextIdx].id, 0);
    } else {
      handleNavigate('progress');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#111827]">
      <TopBar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        onContinueLesson={handleContinueLesson}
        hasProgress={summary.completedSteps > 0}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {activeTab === 'course' && (
          <CourseRoadmapView
            progress={progress}
            onOpenLesson={handleOpenLesson}
            onOpenTuner={() => handleNavigate('tuner')}
          />
        )}

        {activeTab === 'lesson' && (
          <LessonWorkspaceView
            lesson={activeLesson}
            initialStepIndex={activeStepIndex}
            progress={progress}
            hasNextLesson={activeLessonIndex < CURRICULUM_LESSONS.length - 1}
            onBackToCourse={() => handleNavigate('course')}
            onOpenTuner={() => handleNavigate('tuner')}
            onToggleChecklistTask={(taskId) =>
              setProgress((prev) => toggleChecklistTask(prev, taskId))
            }
            onCompleteStep={(stepId, checklistIds) =>
              setProgress((prev) => markStepComplete(prev, stepId, checklistIds))
            }
            onSolveQuiz={(stepId) => setProgress((prev) => markQuizSolved(prev, stepId))}
            onGoToNextLesson={handleGoToNextLesson}
          />
        )}

        {activeTab === 'tuner' && (
          <TunerView
            tunedStrings={progress.tunedStrings}
            onMarkStringTuned={(stringNum) =>
              setProgress((prev) => markStringTuned(prev, stringNum))
            }
          />
        )}

        {activeTab === 'trainer' && <FretboardTrainerView />}

        {activeTab === 'progress' && (
          <ProgressView
            progress={progress}
            onOpenLesson={handleOpenLesson}
            onResetProgress={() => setProgress(INITIAL_PROGRESS_STATE)}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>ГрифМастер · Пошаговый самоучитель игры на электрогитаре</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('course')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Программа
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('tuner')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Тюнер струн
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('trainer')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Тренажёр грифа
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
