import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import type {
  AppView,
  CreateQuizFormState,
  CreateValidationErrors,
  GenerateQuizApiError,
  GenerateQuizApiResponse,
  QuestionValidationErrors,
  QuizQuestion,
  QuizResult,
  SavedQuiz,
} from './types/quiz';
import { SAMPLE_STUDY_NOTES, SAMPLE_STUDY_TITLE, createSampleQuiz } from './data/sampleStudyData';
import {
  getMissedQuestionsSubset,
  hasCreateErrors,
  scoreQuiz,
  validateCreateInput,
  validateQuizQuestions,
} from './utils/quizLogic';
import {
  applyResultToSavedQuiz,
  loadSavedQuizzes,
  persistSavedQuizzes,
  removeSavedQuiz,
  upsertSavedQuiz,
} from './utils/storage';
import { CreateQuizView } from './components/CreateQuizView';
import { ReviewQuizView } from './components/ReviewQuizView';
import { TakeQuizView } from './components/TakeQuizView';
import { ResultsView } from './components/ResultsView';
import { SavedQuizzesView } from './components/SavedQuizzesView';
import layoutStyles from './styles/layout.module.css';
import sharedStyles from './styles/shared.module.css';

interface ActiveDraft {
  id: string;
  title: string;
  notes: string;
  difficulty: CreateQuizFormState['difficulty'];
  questions: QuizQuestion[];
  createdAt: string;
  lastScorePercentage: number | null;
  lastResult: QuizResult | null;
}

interface StatusBanner {
  type: 'success' | 'error';
  message: string;
}

const INITIAL_FORM: CreateQuizFormState = {
  title: '',
  notes: '',
  questionCount: 5,
  difficulty: 'medium',
  consent: false,
};

export default function App() {
  const [view, setView] = useState<AppView>('create');
  const [form, setForm] = useState<CreateQuizFormState>(INITIAL_FORM);
  const [createErrors, setCreateErrors] = useState<CreateValidationErrors>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const [savedQuizzes, setSavedQuizzes] = useState<SavedQuiz[]>(() => loadSavedQuizzes());
  const [activeDraft, setActiveDraft] = useState<ActiveDraft | null>(null);
  const [reviewErrors, setReviewErrors] = useState<Record<string, QuestionValidationErrors>>({});
  const [hasAttemptedStart, setHasAttemptedStart] = useState(false);

  const [attemptQuestions, setAttemptQuestions] = useState<QuizQuestion[]>([]);
  const [attemptAnswers, setAttemptAnswers] = useState<Record<string, number>>({});
  const [attemptIsRetryMissed, setAttemptIsRetryMissed] = useState(false);
  const [latestResult, setLatestResult] = useState<QuizResult | null>(null);

  const [banner, setBanner] = useState<StatusBanner | null>(null);

  useEffect(() => {
    if (!banner) return undefined;
    const timer = window.setTimeout(() => {
      setBanner((current) => (current === banner ? null : current));
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [banner]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const commitSavedQuizzes = useCallback((nextQuizzes: SavedQuiz[]): boolean => {
    setSavedQuizzes(nextQuizzes);
    const result = persistSavedQuizzes(nextQuizzes);
    if (!result.ok && result.error) {
      setBanner({ type: 'error', message: result.error });
      return false;
    }
    return true;
  }, []);

  const handleFormChange = useCallback((patch: Partial<CreateQuizFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setCreateErrors((prev) => {
      const next = { ...prev };
      if ('title' in patch) delete next.title;
      if ('notes' in patch) delete next.notes;
      if ('consent' in patch) delete next.consent;
      return next;
    });
    if (generationError) {
      setGenerationError(null);
    }
  }, [generationError]);

  const handleLoadSampleNotes = useCallback(() => {
    setForm((prev) => ({
      ...prev,
      title: SAMPLE_STUDY_TITLE,
      notes: SAMPLE_STUDY_NOTES,
    }));
    setCreateErrors((prev) => {
      const next = { ...prev };
      delete next.title;
      delete next.notes;
      return next;
    });
    setGenerationError(null);
    setBanner({
      type: 'success',
      message: 'Sample study notes loaded. Review the notice and click Generate Quiz when ready.',
    });
  }, []);

  const runGeneration = useCallback(async () => {
    const validation = validateCreateInput(form);
    if (hasCreateErrors(validation)) {
      setCreateErrors(validation);
      return;
    }

    setCreateErrors({});
    setGenerationError(null);
    setBanner(null);
    setIsGenerating(true);

    try {
      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title.trim(),
          notes: form.notes.trim(),
          questionCount: form.questionCount,
          difficulty: form.difficulty,
          consent: form.consent,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as
        | GenerateQuizApiResponse
        | GenerateQuizApiError;

      if (!response.ok || !('questions' in data) || !Array.isArray(data.questions)) {
        const message =
          'error' in data && typeof data.error === 'string' && data.error.trim()
            ? data.error
            : 'Could not generate questions right now. Your notes are safe—please try again.';
        setGenerationError(message);
        return;
      }

      const now = new Date().toISOString();
      const newDraft: ActiveDraft = {
        id: `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: data.title || form.title.trim(),
        notes: form.notes.trim(),
        difficulty: data.difficulty || form.difficulty,
        questions: data.questions,
        createdAt: now,
        lastScorePercentage: null,
        lastResult: null,
      };

      setActiveDraft(newDraft);
      setReviewErrors({});
      setHasAttemptedStart(false);
      setView('review');
      setBanner({
        type: 'success',
        message: `Generated ${data.questions.length} questions. Review or edit them below before starting.`,
      });
      scrollToTop();
    } catch {
      setGenerationError(
        'A network error interrupted quiz generation. Your notes are preserved—please check your connection and retry.',
      );
    } finally {
      setIsGenerating(false);
    }
  }, [form, scrollToTop]);

  const draftToSavedQuiz = useCallback((draft: ActiveDraft): SavedQuiz => {
    return {
      id: draft.id,
      title: draft.title.trim() || 'Untitled Quiz',
      notes: draft.notes,
      difficulty: draft.difficulty,
      questions: draft.questions,
      createdAt: draft.createdAt,
      updatedAt: new Date().toISOString(),
      lastScorePercentage: draft.lastScorePercentage,
      lastResult: draft.lastResult,
    };
  }, []);

  const handleReviewQuestionsChange = useCallback(
    (questions: QuizQuestion[]) => {
      setActiveDraft((prev) => (prev ? { ...prev, questions } : prev));
      if (hasAttemptedStart) {
        setReviewErrors(validateQuizQuestions(questions));
      }
    },
    [hasAttemptedStart],
  );

  const handleReviewTitleChange = useCallback((title: string) => {
    setActiveDraft((prev) => (prev ? { ...prev, title } : prev));
  }, []);

  const handleSaveDraft = useCallback(() => {
    if (!activeDraft) return;
    const saved = draftToSavedQuiz(activeDraft);
    const nextList = upsertSavedQuiz(savedQuizzes, saved);
    if (commitSavedQuizzes(nextList)) {
      setBanner({
        type: 'success',
        message: `Saved "${saved.title}" to this browser.`,
      });
    }
  }, [activeDraft, commitSavedQuizzes, draftToSavedQuiz, savedQuizzes]);

  const handleStartFromReview = useCallback(() => {
    if (!activeDraft) return;
    setHasAttemptedStart(true);
    const errs = validateQuizQuestions(activeDraft.questions);
    setReviewErrors(errs);
    const errorIds = Object.keys(errs);
    if (errorIds.length > 0) {
      const target = document.getElementById(`review-card-${errorIds[0]}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    const saved = draftToSavedQuiz(activeDraft);
    commitSavedQuizzes(upsertSavedQuiz(savedQuizzes, saved));
    setAttemptQuestions(saved.questions);
    setAttemptAnswers({});
    setAttemptIsRetryMissed(false);
    setLatestResult(null);
    setBanner(null);
    setView('take');
    scrollToTop();
  }, [activeDraft, commitSavedQuizzes, draftToSavedQuiz, savedQuizzes, scrollToTop]);

  const handleSelectAnswer = useCallback((questionId: string, optionIndex: number) => {
    setAttemptAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  }, []);

  const handleSubmitQuiz = useCallback(() => {
    if (!activeDraft || attemptQuestions.length === 0) return;
    const result = scoreQuiz(attemptQuestions, attemptAnswers, attemptIsRetryMissed);
    setLatestResult(result);

    const baseQuiz = draftToSavedQuiz(activeDraft);
    const updatedQuiz = applyResultToSavedQuiz(baseQuiz, result);
    setActiveDraft({
      id: updatedQuiz.id,
      title: updatedQuiz.title,
      notes: updatedQuiz.notes,
      difficulty: updatedQuiz.difficulty,
      questions: updatedQuiz.questions,
      createdAt: updatedQuiz.createdAt,
      lastScorePercentage: updatedQuiz.lastScorePercentage,
      lastResult: updatedQuiz.lastResult,
    });
    commitSavedQuizzes(upsertSavedQuiz(savedQuizzes, updatedQuiz));
    setView('results');
    scrollToTop();
  }, [
    activeDraft,
    attemptAnswers,
    attemptIsRetryMissed,
    attemptQuestions,
    commitSavedQuizzes,
    draftToSavedQuiz,
    savedQuizzes,
    scrollToTop,
  ]);

  const handleRetryMissed = useCallback(() => {
    if (!activeDraft || !latestResult) return;
    const missed = getMissedQuestionsSubset(attemptQuestions, latestResult);
    if (missed.length === 0) return;
    setAttemptQuestions(missed);
    setAttemptAnswers({});
    setAttemptIsRetryMissed(true);
    setView('take');
    scrollToTop();
  }, [activeDraft, attemptQuestions, latestResult, scrollToTop]);

  const handleRetakeFull = useCallback(() => {
    if (!activeDraft) return;
    setAttemptQuestions(activeDraft.questions);
    setAttemptAnswers({});
    setAttemptIsRetryMissed(false);
    setView('take');
    scrollToTop();
  }, [activeDraft, scrollToTop]);

  const handleOpenSavedQuizToTake = useCallback(
    (quiz: SavedQuiz) => {
      setActiveDraft({
        id: quiz.id,
        title: quiz.title,
        notes: quiz.notes,
        difficulty: quiz.difficulty,
        questions: quiz.questions,
        createdAt: quiz.createdAt,
        lastScorePercentage: quiz.lastScorePercentage,
        lastResult: quiz.lastResult,
      });
      setAttemptQuestions(quiz.questions);
      setAttemptAnswers({});
      setAttemptIsRetryMissed(false);
      setLatestResult(null);
      setBanner(null);
      setView('take');
      scrollToTop();
    },
    [scrollToTop],
  );

  const handleOpenSavedQuizToEdit = useCallback(
    (quiz: SavedQuiz) => {
      setActiveDraft({
        id: quiz.id,
        title: quiz.title,
        notes: quiz.notes,
        difficulty: quiz.difficulty,
        questions: quiz.questions,
        createdAt: quiz.createdAt,
        lastScorePercentage: quiz.lastScorePercentage,
        lastResult: quiz.lastResult,
      });
      setReviewErrors({});
      setHasAttemptedStart(false);
      setBanner(null);
      setView('review');
      scrollToTop();
    },
    [scrollToTop],
  );

  const handleDeleteQuiz = useCallback(
    (quizId: string) => {
      const target = savedQuizzes.find((q) => q.id === quizId);
      const nextList = removeSavedQuiz(savedQuizzes, quizId);
      if (commitSavedQuizzes(nextList)) {
        if (activeDraft?.id === quizId) {
          setActiveDraft(null);
        }
        setBanner({
          type: 'success',
          message: target ? `Deleted "${target.title}".` : 'Quiz deleted.',
        });
      }
    },
    [activeDraft?.id, commitSavedQuizzes, savedQuizzes],
  );

  const handlePreviewSampleQuiz = useCallback(() => {
    const sample = createSampleQuiz();
    const nextList = upsertSavedQuiz(savedQuizzes, sample);
    commitSavedQuizzes(nextList);
    handleOpenSavedQuizToEdit(sample);
    setBanner({
      type: 'success',
      message: 'Sample quiz added. Edit any question or click Start Quiz to try it out.',
    });
  }, [commitSavedQuizzes, handleOpenSavedQuizToEdit, savedQuizzes]);

  const handleStartNewQuiz = useCallback(() => {
    setForm(INITIAL_FORM);
    setCreateErrors({});
    setGenerationError(null);
    setBanner(null);
    setView('create');
    scrollToTop();
  }, [scrollToTop]);

  return (
    <div className={layoutStyles.appShell}>
      <a href="#main-content" className={layoutStyles.skipLink}>
        Skip to content
      </a>

      <header className={layoutStyles.header}>
        <div className={layoutStyles.headerInner}>
          <button
            type="button"
            className={layoutStyles.brandButton}
            onClick={() => setView('create')}
          >
            NoteQuiz
          </button>

          <nav className={layoutStyles.nav} aria-label="Primary navigation">
            <button
              type="button"
              onClick={() => setView('create')}
              aria-current={view === 'create' ? 'page' : undefined}
              className={`${layoutStyles.navLink} ${
                view === 'create' ? layoutStyles.navLinkActive : ''
              }`}
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setView('saved')}
              aria-current={view === 'saved' ? 'page' : undefined}
              className={`${layoutStyles.navLink} ${
                view === 'saved' ? layoutStyles.navLinkActive : ''
              }`}
            >
              Saved ({savedQuizzes.length})
            </button>
            {activeDraft && (
              <button
                type="button"
                onClick={() => setView('review')}
                aria-current={view === 'review' ? 'page' : undefined}
                className={`${layoutStyles.navLink} ${
                  view === 'review' ? layoutStyles.navLinkActive : ''
                }`}
              >
                Review
              </button>
            )}
          </nav>

          <div className={layoutStyles.headerAction}>
            <button
              type="button"
              className={`${sharedStyles.btn} ${sharedStyles.btnPrimary} ${sharedStyles.btnCompact}`}
              onClick={handleStartNewQuiz}
            >
              New Quiz
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className={layoutStyles.main}>
        {banner && (
          <div
            role={banner.type === 'error' ? 'alert' : 'status'}
            aria-live="polite"
            className={`${sharedStyles.alert} ${
              banner.type === 'error' ? sharedStyles.alertError : sharedStyles.alertSuccess
            } ${layoutStyles.bannerWrap}`}
          >
            {banner.type === 'error' ? (
              <AlertCircle size={18} className={sharedStyles.alertIcon} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={18} className={sharedStyles.alertIcon} aria-hidden="true" />
            )}
            <div className={sharedStyles.alertBody}>{banner.message}</div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Dismiss notification"
              style={{
                background: 'transparent',
                border: 0,
                padding: '0.2rem',
                cursor: 'pointer',
                color: 'inherit',
                minWidth: '32px',
                minHeight: '32px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        {view === 'create' && (
          <CreateQuizView
            form={form}
            errors={createErrors}
            isGenerating={isGenerating}
            generationError={generationError}
            savedCount={savedQuizzes.length}
            onChange={handleFormChange}
            onSubmit={runGeneration}
            onRetry={runGeneration}
            onLoadSampleNotes={handleLoadSampleNotes}
            onOpenSaved={() => setView('saved')}
          />
        )}

        {view === 'review' && activeDraft && (
          <ReviewQuizView
            title={activeDraft.title}
            notes={activeDraft.notes}
            difficulty={activeDraft.difficulty}
            questions={activeDraft.questions}
            validationErrors={reviewErrors}
            hasAttemptedStart={hasAttemptedStart}
            onTitleChange={handleReviewTitleChange}
            onQuestionsChange={handleReviewQuestionsChange}
            onSaveDraft={handleSaveDraft}
            onStartQuiz={handleStartFromReview}
            onBackToNotes={() => setView('create')}
          />
        )}

        {view === 'take' && activeDraft && (
          <TakeQuizView
            title={activeDraft.title}
            questions={attemptQuestions}
            answers={attemptAnswers}
            isRetryMissed={attemptIsRetryMissed}
            onSelectAnswer={handleSelectAnswer}
            onSubmitQuiz={handleSubmitQuiz}
            onExitToReview={() => setView('review')}
          />
        )}

        {view === 'results' && activeDraft && latestResult && (
          <ResultsView
            title={activeDraft.title}
            result={latestResult}
            onRetryMissed={handleRetryMissed}
            onRetakeFull={handleRetakeFull}
            onEditQuiz={() => setView('review')}
            onOpenSaved={() => setView('saved')}
          />
        )}

        {view === 'saved' && (
          <SavedQuizzesView
            quizzes={savedQuizzes}
            onTakeQuiz={handleOpenSavedQuizToTake}
            onEditQuiz={handleOpenSavedQuizToEdit}
            onDeleteQuiz={handleDeleteQuiz}
            onCreateNew={() => setView('create')}
            onPreviewSampleQuiz={handlePreviewSampleQuiz}
          />
        )}
      </main>

      <footer className={layoutStyles.footer}>
        <div className={layoutStyles.footerInner}>
          <span>Personal Quiz Generator</span>
          <span>Saved quizzes stay in this browser&apos;s local storage.</span>
        </div>
      </footer>
    </div>
  );
}
