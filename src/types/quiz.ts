export type QuizDifficulty = 'easy' | 'medium' | 'hard';

export type QuestionCount = 5 | 10 | 15;

export type CorrectOptionIndex = 0 | 1 | 2 | 3;

export type AppView = 'create' | 'review' | 'take' | 'results' | 'saved';

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: CorrectOptionIndex;
  explanation: string;
}

export interface QuizResultItem {
  questionId: string;
  prompt: string;
  options: [string, string, string, string];
  selectedIndex: number | null;
  correctIndex: CorrectOptionIndex;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizResult {
  completedAt: string;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  percentage: number;
  isRetryMissed: boolean;
  items: QuizResultItem[];
  missedQuestionIds: string[];
}

export interface SavedQuiz {
  id: string;
  title: string;
  notes: string;
  difficulty: QuizDifficulty;
  questions: QuizQuestion[];
  createdAt: string;
  updatedAt: string;
  lastScorePercentage: number | null;
  lastResult: QuizResult | null;
}

export interface CreateQuizFormState {
  title: string;
  notes: string;
  questionCount: QuestionCount;
  difficulty: QuizDifficulty;
  consent: boolean;
}

export interface CreateValidationErrors {
  title?: string;
  notes?: string;
  consent?: string;
}

export interface QuestionValidationErrors {
  prompt?: string;
  options?: (string | undefined)[];
  duplicateOptions?: boolean;
  correctIndex?: string;
  explanation?: string;
}

export interface GenerateQuizApiResponse {
  title: string;
  difficulty: QuizDifficulty;
  questionCount: number;
  questions: QuizQuestion[];
}

export interface GenerateQuizApiError {
  error: string;
  code?: string;
}
