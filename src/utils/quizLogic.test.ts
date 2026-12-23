import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countWords,
  getMissedQuestionsSubset,
  hasCreateErrors,
  hasQuestionErrors,
  scoreQuiz,
  validateCreateInput,
  validateQuestion,
  validateQuizQuestions,
} from './quizLogic';
import { applyResultToSavedQuiz, removeSavedQuiz, upsertSavedQuiz } from './storage';
import type { QuizQuestion, SavedQuiz } from '../types/quiz';

const SAMPLE_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    prompt: 'What is the powerhouse of the cell?',
    options: ['Ribosome', 'Mitochondria', 'Golgi apparatus', 'Lysosome'],
    correctIndex: 1,
    explanation: 'Mitochondria generate most of the cell supply of ATP.',
  },
  {
    id: 'q2',
    prompt: 'Which gas is released during cellular respiration?',
    options: ['Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'],
    correctIndex: 0,
    explanation: 'Aerobic cellular respiration releases carbon dioxide as a byproduct.',
  },
  {
    id: 'q3',
    prompt: 'Where does glycolysis occur?',
    options: ['Nucleus', 'Matrix', 'Cytoplasm', 'Cell wall'],
    correctIndex: 2,
    explanation: 'Glycolysis takes place in the cytoplasm.',
  },
];

test('countWords handles whitespace and empty strings', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('   \n\t  '), 0);
  assert.equal(countWords('one  two\nthree'), 3);
});

test('validateCreateInput rejects empty title, short notes, and missing consent', () => {
  const errors = validateCreateInput({
    title: '   ',
    notes: 'Too short notes',
    questionCount: 5,
    difficulty: 'medium',
    consent: false,
  });
  assert.equal(hasCreateErrors(errors), true);
  assert.ok(errors.title);
  assert.ok(errors.notes);
  assert.ok(errors.consent);
});

test('validateCreateInput accepts valid form submission', () => {
  const errors = validateCreateInput({
    title: 'Biology Unit 2',
    notes:
      'Photosynthesis converts light energy into chemical energy inside chloroplasts. Chlorophyll absorbs blue and red wavelengths while reflecting green light.',
    questionCount: 5,
    difficulty: 'easy',
    consent: true,
  });
  assert.equal(hasCreateErrors(errors), false);
});

test('validateQuestion rejects duplicate options case-insensitively', () => {
  const errs = validateQuestion({
    id: 'dup',
    prompt: 'Pick the correct answer',
    options: ['ATP', 'atp', 'ADP', 'NADH'],
    correctIndex: 0,
    explanation: 'ATP stores chemical energy.',
  });
  assert.equal(hasQuestionErrors(errs), true);
  assert.equal(errs.duplicateOptions, true);
  assert.ok(errs.options?.[0]);
  assert.ok(errs.options?.[1]);
});

test('validateQuizQuestions validates full question set', () => {
  const validResult = validateQuizQuestions(SAMPLE_QUESTIONS);
  assert.equal(Object.keys(validResult).length, 0);

  const invalidQuestions: QuizQuestion[] = [
    ...SAMPLE_QUESTIONS,
    {
      id: 'bad',
      prompt: '',
      options: ['A', '', 'C', 'D'],
      correctIndex: 0,
      explanation: '',
    },
  ];
  const invalidResult = validateQuizQuestions(invalidQuestions);
  assert.ok(invalidResult.bad);
  assert.ok(invalidResult.bad.prompt);
  assert.ok(invalidResult.bad.options?.[1]);
  assert.ok(invalidResult.bad.explanation);
});

test('scoreQuiz computes exact scores, counts, and missed questions', () => {
  const result = scoreQuiz(SAMPLE_QUESTIONS, {
    q1: 1, // correct
    q2: 2, // wrong (correct is 0)
    // q3 unanswered
  });

  assert.equal(result.totalQuestions, 3);
  assert.equal(result.correctCount, 1);
  assert.equal(result.incorrectCount, 2);
  assert.equal(result.unansweredCount, 1);
  assert.equal(result.percentage, 33);
  assert.deepEqual(result.missedQuestionIds, ['q2', 'q3']);

  const missed = getMissedQuestionsSubset(SAMPLE_QUESTIONS, result);
  assert.deepEqual(
    missed.map((q) => q.id),
    ['q2', 'q3'],
  );
});

test('scoreQuiz gives 100% for all correct answers', () => {
  const result = scoreQuiz(SAMPLE_QUESTIONS, { q1: 1, q2: 0, q3: 2 });
  assert.equal(result.percentage, 100);
  assert.equal(result.correctCount, 3);
  assert.equal(result.incorrectCount, 0);
  assert.equal(result.unansweredCount, 0);
  assert.deepEqual(result.missedQuestionIds, []);
});

test('storage helpers upsert, update results, and remove quizzes', () => {
  const baseQuiz: SavedQuiz = {
    id: 'quiz-1',
    title: 'Cell Bio',
    notes: 'Sample notes',
    difficulty: 'medium',
    questions: SAMPLE_QUESTIONS,
    createdAt: '2026-12-20T10:00:00.000Z',
    updatedAt: '2026-12-20T10:00:00.000Z',
    lastScorePercentage: null,
    lastResult: null,
  };

  let list = upsertSavedQuiz([], baseQuiz);
  assert.equal(list.length, 1);

  const fullAttempt = scoreQuiz(SAMPLE_QUESTIONS, { q1: 1, q2: 0, q3: 0 }, false);
  const updated = applyResultToSavedQuiz(baseQuiz, fullAttempt);
  assert.equal(updated.lastScorePercentage, 67);

  list = upsertSavedQuiz(list, updated);
  assert.equal(list.length, 1);
  assert.equal(list[0].lastScorePercentage, 67);

  // Retry-missed attempt should keep full quiz lastScorePercentage intact
  const retryAttempt = scoreQuiz([SAMPLE_QUESTIONS[2]], { q3: 2 }, true);
  const afterRetry = applyResultToSavedQuiz(updated, retryAttempt);
  assert.equal(afterRetry.lastScorePercentage, 67);

  list = removeSavedQuiz(list, 'quiz-1');
  assert.equal(list.length, 0);
});
