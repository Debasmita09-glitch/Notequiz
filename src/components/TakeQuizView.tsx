import { useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { QuizQuestion } from '../types/quiz';
import { OPTION_LABELS } from '../utils/quizLogic';
import layoutStyles from '../styles/layout.module.css';
import sharedStyles from '../styles/shared.module.css';
import styles from './TakeQuizView.module.css';

interface TakeQuizViewProps {
  title: string;
  questions: QuizQuestion[];
  answers: Record<string, number>;
  isRetryMissed: boolean;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onSubmitQuiz: () => void;
  onExitToReview: () => void;
}

export function TakeQuizView({
  title,
  questions,
  answers,
  isRetryMissed,
  onSelectAnswer,
  onSubmitQuiz,
  onExitToReview,
}: TakeQuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showUnansweredWarning, setShowUnansweredWarning] = useState(false);

  const safeIndex = Math.min(currentIndex, Math.max(questions.length - 1, 0));
  const currentQuestion = questions[safeIndex];
  const answeredCount = questions.filter((q) => typeof answers[q.id] === 'number').length;
  const unansweredIndices = questions
    .map((q, idx) => (typeof answers[q.id] === 'number' ? -1 : idx))
    .filter((idx) => idx >= 0);

  const progressPercent =
    questions.length > 0 ? Math.round(((safeIndex + 1) / questions.length) * 100) : 0;

  if (!currentQuestion) {
    return null;
  }

  const isFirst = safeIndex === 0;
  const isLast = safeIndex === questions.length - 1;
  const selectedOption = answers[currentQuestion.id];

  function handleNextOrSubmit() {
    if (!isLast) {
      setShowUnansweredWarning(false);
      setCurrentIndex((prev) => Math.min(prev + 1, questions.length - 1));
      return;
    }

    if (unansweredIndices.length > 0 && !showUnansweredWarning) {
      setShowUnansweredWarning(true);
      return;
    }

    onSubmitQuiz();
  }

  function handleJumpToUnanswered() {
    if (unansweredIndices.length > 0) {
      setCurrentIndex(unansweredIndices[0]);
      setShowUnansweredWarning(false);
    }
  }

  return (
    <section aria-labelledby="take-heading" className={styles.takeWrapper}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div className={sharedStyles.metaRow}>
          <span>{isRetryMissed ? 'Missed questions retry' : 'Practice quiz'}</span>
          <span className={sharedStyles.metaSep} aria-hidden="true">
            ·
          </span>
          <button type="button" className={sharedStyles.btnLink} onClick={onExitToReview} style={{ minHeight: 'auto', padding: 0 }}>
            Edit questions
          </button>
        </div>
        <h1 id="take-heading" className={layoutStyles.pageTitle}>
          {title}
        </h1>
      </div>

      <div className={styles.progressHeader}>
        <div className={styles.progressTop}>
          <span className={styles.progressText} aria-live="polite">
            Question {safeIndex + 1} of {questions.length}
          </span>
          <span className={styles.answeredText}>
            {answeredCount} of {questions.length} answered
          </span>
        </div>
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-label="Quiz progress"
          aria-valuemin={1}
          aria-valuemax={questions.length}
          aria-valuenow={safeIndex + 1}
        >
          <div className={styles.progressFill} style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      {showUnansweredWarning && unansweredIndices.length > 0 && (
        <div role="alert" className={`${sharedStyles.alert} ${sharedStyles.alertWarning}`}>
          <AlertCircle size={18} className={sharedStyles.alertIcon} aria-hidden="true" />
          <div className={sharedStyles.alertBody}>
            <div className={sharedStyles.alertTitle}>
              {unansweredIndices.length} unanswered{' '}
              {unansweredIndices.length === 1 ? 'question' : 'questions'}
            </div>
            <p>Unanswered questions will be counted as incorrect. You can review them or submit now.</p>
            <div className={sharedStyles.alertActions}>
              <button
                type="button"
                className={`${sharedStyles.btn} ${sharedStyles.btnSecondary} ${sharedStyles.btnCompact}`}
                onClick={handleJumpToUnanswered}
              >
                Go to Question {unansweredIndices[0] + 1}
              </button>
              <button
                type="button"
                className={`${sharedStyles.btn} ${sharedStyles.btnPrimary} ${sharedStyles.btnCompact}`}
                onClick={onSubmitQuiz}
              >
                Submit Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      <article className={sharedStyles.card}>
        <fieldset>
          <legend className={styles.questionPrompt}>{currentQuestion.prompt}</legend>
          <div className={styles.choicesList}>
            {currentQuestion.options.map((option, optIdx) => {
              const isSelected = selectedOption === optIdx;
              const radioId = `take-${currentQuestion.id}-opt-${optIdx}`;
              return (
                <label
                  key={optIdx}
                  htmlFor={radioId}
                  className={`${styles.choiceLabel} ${isSelected ? styles.choiceLabelSelected : ''}`}
                >
                  <input
                    id={radioId}
                    type="radio"
                    name={`answer-${currentQuestion.id}`}
                    value={optIdx}
                    checked={isSelected}
                    onChange={() => {
                      onSelectAnswer(currentQuestion.id, optIdx);
                      if (showUnansweredWarning) {
                        setShowUnansweredWarning(false);
                      }
                    }}
                    className={styles.choiceRadio}
                  />
                  <span className={styles.choiceKey}>{OPTION_LABELS[optIdx]}.</span>
                  <span className={styles.choiceText}>{option}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className={styles.navFooter}>
          <button
            type="button"
            className={`${sharedStyles.btn} ${sharedStyles.btnSecondary} ${sharedStyles.btnFullMobile}`}
            onClick={() => {
              setShowUnansweredWarning(false);
              setCurrentIndex((prev) => Math.max(prev - 1, 0));
            }}
            disabled={isFirst}
          >
            <ArrowLeft size={17} aria-hidden="true" />
            Previous
          </button>

          <button
            type="button"
            className={`${sharedStyles.btn} ${sharedStyles.btnPrimary} ${sharedStyles.btnFullMobile}`}
            onClick={handleNextOrSubmit}
          >
            {isLast ? (
              <>
                <CheckCircle2 size={17} aria-hidden="true" />
                Submit Quiz
              </>
            ) : (
              <>
                Next
                <ArrowRight size={17} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </article>

      {questions.length > 1 && (
        <nav aria-label="Jump to question" className={styles.jumpNav}>
          {questions.map((q, idx) => {
            const isCurrent = idx === safeIndex;
            const isAnswered = typeof answers[q.id] === 'number';
            return (
              <button
                key={q.id}
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Question ${idx + 1}${isAnswered ? ', answered' : ', unanswered'}`}
                onClick={() => {
                  setShowUnansweredWarning(false);
                  setCurrentIndex(idx);
                }}
                className={`${styles.jumpButton} ${
                  isCurrent ? styles.jumpButtonCurrent : isAnswered ? styles.jumpButtonAnswered : ''
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </nav>
      )}
    </section>
  );
}
