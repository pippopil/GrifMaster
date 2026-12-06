import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRICULUM_LESSONS } from '../data/curriculum';
import {
  INITIAL_PROGRESS_STATE,
  computeCourseSummary,
  evaluateMilestones,
  isLessonCompleted,
  markQuizSolved,
  markStepComplete,
  markStringTuned,
  parseStoredProgress,
  toggleChecklistTask,
} from './curriculumProgress';

test('computeCourseSummary initializes at 0% and points to Lesson 1 Step 0', () => {
  const summary = computeCourseSummary(CURRICULUM_LESSONS, INITIAL_PROGRESS_STATE);
  assert.equal(summary.completedSteps, 0);
  assert.equal(summary.percentComplete, 0);
  assert.equal(summary.totalLessons, 6);
  assert.equal(summary.nextRecommendedLessonId, CURRICULUM_LESSONS[0].id);
  assert.equal(summary.nextRecommendedStepIndex, 0);
});

test('completing all steps of Lesson 1 marks lesson complete and advances recommendation to Lesson 2', () => {
  let state = INITIAL_PROGRESS_STATE;
  const lesson1 = CURRICULUM_LESSONS[0];
  for (const step of lesson1.steps) {
    state = markStepComplete(
      state,
      step.id,
      step.checklist.map((c) => c.id)
    );
  }
  assert.equal(isLessonCompleted(lesson1, state), true);

  const summary = computeCourseSummary(CURRICULUM_LESSONS, state);
  assert.equal(summary.completedLessons, 1);
  assert.equal(summary.completedSteps, lesson1.steps.length);
  assert.equal(summary.nextRecommendedLessonId, CURRICULUM_LESSONS[1].id);
  assert.equal(summary.nextRecommendedStepIndex, 0);

  const milestones = evaluateMilestones(CURRICULUM_LESSONS, state);
  assert.equal(milestones.find((m) => m.id === 'first-step')?.unlocked, true);
  assert.equal(milestones.find((m) => m.id === 'guitar-ready')?.unlocked, true);
});

test('toggleChecklistTask, markQuizSolved, markStringTuned, and parseStoredProgress are resilient', () => {
  let state = toggleChecklistTask(INITIAL_PROGRESS_STATE, 'l1-s1-c1');
  assert.deepEqual(state.checkedTaskIds, ['l1-s1-c1']);
  state = toggleChecklistTask(state, 'l1-s1-c1');
  assert.deepEqual(state.checkedTaskIds, []);

  state = markQuizSolved(state, 'l1-s3');
  assert.deepEqual(state.solvedQuizStepIds, ['l1-s3']);

  for (let s = 1; s <= 6; s++) {
    state = markStringTuned(state, s);
  }
  assert.equal(state.tunedStrings.length, 6);
  const milestones = evaluateMilestones(CURRICULUM_LESSONS, state);
  assert.equal(milestones.find((m) => m.id === 'in-tune')?.unlocked, true);

  const parsed = parseStoredProgress(JSON.stringify(state));
  assert.deepEqual(parsed.tunedStrings, [6, 5, 4, 3, 2, 1]);
  assert.deepEqual(parseStoredProgress('corrupted-json'), INITIAL_PROGRESS_STATE);
});
