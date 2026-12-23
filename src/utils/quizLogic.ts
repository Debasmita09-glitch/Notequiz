import type {
  CorrectOptionIndex,
  CreateQuizFormState,
  CreateValidationErrors,
  QuestionValidationErrors,
  QuizQuestion,
  QuizResult,
  QuizResultItem,
} from '../types/quiz';

export const MIN_NOTES_CHARS = 50;
export const MIN_NOTES_WORDS = 12;
export const MAX_NOTES_CHARS = 40000;
export const MAX_TITLE_CHARS = 120;
export const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function validateCreateInput(form: CreateQuizFormState): CreateValidationErrors {
  const errors: CreateValidationErrors = {};
  const trimmedTitle = form.title.trim();
  const trimmedNotes = form.notes.trim();

  if (!trimmedTitle) {
    errors.title = 'Enter a quiz title so you can identify it later.';
  } else if (trimmedTitle.length > MAX_TITLE_CHARS) {
    errors.title = `Keep the title to ${MAX_TITLE_CHARS} characters or fewer.`;
  }

  if (!trimmedNotes) {
    errors.notes = 'Paste your study notes before generating questions.';
  } else if (trimmedNotes.length > MAX_NOTES_CHARS) {
    errors.notes = `Notes exceed the ${MAX_NOTES_CHARS.toLocaleString()}-character limit. Trim them slightly and try again.`;
  } else if (trimmedNotes.length < MIN_NOTES_CHARS || countWords(trimmedNotes) < MIN_NOTES_WORDS) {
    errors.notes = `These notes are too short for grounded questions. Include at least ${MIN_NOTES_WORDS} words (${MIN_NOTES_CHARS} characters) with key facts or definitions.`;
  }

  if (!form.consent) {
    errors.consent = 'Confirm consent before sending your notes to Google Gemini.';
  }

  return errors;
}

export function hasCreateErrors(errors: CreateValidationErrors): boolean {
  return Boolean(errors.title || errors.notes || errors.consent);
}

export function validateQuestion(question: QuizQuestion): QuestionValidationErrors {
  const errors: QuestionValidationErrors = {};
  if (!question.prompt.trim()) {
    errors.prompt = 'Question prompt cannot be empty.';
  }

  const optionErrors: (string | undefined)[] = [undefined, undefined, undefined, undefined];
  const seen = new Map<string, number[]>();

  question.options.forEach((opt, idx) => {
    const cleaned = opt.trim();
    if (!cleaned) {
      optionErrors[idx] = `Option ${OPTION_LABELS[idx]} is required.`;
      return;
    }
    const key = cleaned.toLowerCase();
    const prev = seen.get(key) ?? [];
    prev.push(idx);
    seen.set(key, prev);
  });

  let hasDuplicates = false;
  for (const indices of seen.values()) {
    if (indices.length > 1) {
      hasDuplicates = true;
      for (const idx of indices) {
        optionErrors[idx] = 'Each option must be distinct.';
      }
    }
  }

  if (optionErrors.some(Boolean)) {
    errors.options = optionErrors;
  }
  if (hasDuplicates) {
    errors.duplicateOptions = true;
  }

  if (
    typeof question.correctIndex !== 'number' ||
    !Number.isInteger(question.correctIndex) ||
    question.correctIndex < 0 ||
    question.correctIndex > 3
  ) {
    errors.correctIndex = 'Select exactly one correct answer.';
  }

  if (!question.explanation.trim()) {
    errors.explanation = 'Add a short explanation for why the correct answer is right.';
  }

  return errors;
}

export function hasQuestionErrors(errors: QuestionValidationErrors): boolean {
  return Boolean(
    errors.prompt ||
      errors.duplicateOptions ||
      errors.correctIndex ||
      errors.explanation ||
      (errors.options && errors.options.some(Boolean)),
  );
}

export function validateQuizQuestions(questions: QuizQuestion[]): Record<string, QuestionValidationErrors> {
  const allErrors: Record<string, QuestionValidationErrors> = {};
  for (const q of questions) {
    const errs = validateQuestion(q);
    if (hasQuestionErrors(errs)) {
      allErrors[q.id] = errs;
    }
  }
  return allErrors;
}

export function createBlankQuestion(): QuizQuestion {
  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    prompt: '',
    options: ['', '', '', ''],
    correctIndex: 0 as CorrectOptionIndex,
    explanation: '',
  };
}

export function scoreQuiz(
  questions: QuizQuestion[],
  answers: Record<string, number | null | undefined>,
  isRetryMissed = false,
): QuizResult {
  const items: QuizResultItem[] = [];
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  const missedQuestionIds: string[] = [];

  for (const question of questions) {
    const rawSelected = answers[question.id];
    const selectedIndex =
      typeof rawSelected === 'number' && Number.isInteger(rawSelected) && rawSelected >= 0 && rawSelected <= 3
        ? rawSelected
        : null;

    const isCorrect = selectedIndex !== null && selectedIndex === question.correctIndex;

    if (selectedIndex === null) {
      unansweredCount += 1;
      incorrectCount += 1;
      missedQuestionIds.push(question.id);
    } else if (isCorrect) {
      correctCount += 1;
    } else {
      incorrectCount += 1;
      missedQuestionIds.push(question.id);
    }

    items.push({
      questionId: question.id,
      prompt: question.prompt,
      options: [...question.options] as [string, string, string, string],
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect,
      explanation: question.explanation,
    });
  }

  const totalQuestions = questions.length;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return {
    completedAt: new Date().toISOString(),
    totalQuestions,
    correctCount,
    incorrectCount,
    unansweredCount,
    percentage,
    isRetryMissed,
    items,
    missedQuestionIds,
  };
}

export function getMissedQuestionsSubset(questions: QuizQuestion[], result: QuizResult): QuizQuestion[] {
  const missedSet = new Set(result.missedQuestionIds);
  return questions.filter((q) => missedSet.has(q.id));
}

export function formatDisplayDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown date';
  }
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function capitalizeDifficulty(difficulty: string): string {
  if (!difficulty) return '';
  return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
}
