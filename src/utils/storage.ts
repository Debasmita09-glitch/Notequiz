import type { QuizResult, SavedQuiz } from '../types/quiz';

export const STORAGE_KEY = 'personal-quiz-generator.saved-quizzes.v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isValidSavedQuiz(value: unknown): value is SavedQuiz {
  if (!isRecord(value)) return false;
  if (typeof value.id !== 'string' || typeof value.title !== 'string') return false;
  if (!Array.isArray(value.questions) || value.questions.length === 0) return false;
  return true;
}

export function loadSavedQuizzes(): SavedQuiz[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidSavedQuiz).sort((a, b) => {
      const aTime = Date.parse(a.updatedAt || a.createdAt || '') || 0;
      const bTime = Date.parse(b.updatedAt || b.createdAt || '') || 0;
      return bTime - aTime;
    });
  } catch {
    return [];
  }
}

export function persistSavedQuizzes(quizzes: SavedQuiz[]): { ok: boolean; error?: string } {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, error: 'Browser storage is unavailable.' };
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(quizzes));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Could not save to browser storage. It may be full or disabled in this browser mode.',
    };
  }
}

export function upsertSavedQuiz(existing: SavedQuiz[], quiz: SavedQuiz): SavedQuiz[] {
  const index = existing.findIndex((item) => item.id === quiz.id);
  const next = [...existing];
  if (index >= 0) {
    next[index] = quiz;
  } else {
    next.unshift(quiz);
  }
  return next.sort((a, b) => {
    const aTime = Date.parse(a.updatedAt || a.createdAt || '') || 0;
    const bTime = Date.parse(b.updatedAt || b.createdAt || '') || 0;
    return bTime - aTime;
  });
}

export function removeSavedQuiz(existing: SavedQuiz[], quizId: string): SavedQuiz[] {
  return existing.filter((item) => item.id !== quizId);
}

export function applyResultToSavedQuiz(quiz: SavedQuiz, result: QuizResult): SavedQuiz {
  return {
    ...quiz,
    updatedAt: result.completedAt,
    lastScorePercentage: result.isRetryMissed && quiz.lastScorePercentage !== null
      ? quiz.lastScorePercentage
      : result.percentage,
    lastResult: result,
  };
}
