import { useState } from 'react';
import { BookOpen, CheckCircle2, Edit3, RotateCcw, XCircle } from 'lucide-react';
import type { QuizResult } from '../types/quiz';
import { OPTION_LABELS } from '../utils/quizLogic';
import layoutStyles from '../styles/layout.module.css';
import sharedStyles from '../styles/shared.module.css';
import styles from './ResultsView.module.css';

interface ResultsViewProps {
  title: string;
  result: QuizResult;
  onRetryMissed: () => void;
  onRetakeFull: () => void;
  onEditQuiz: () => void;
  onOpenSaved: () => void;
}

type BreakdownFilter = 'all' | 'incorrect' | 'correct';

export function ResultsView({
  title,
  result,
  onRetryMissed,
  onRetakeFull,
  onEditQuiz,
  onOpenSaved,
}: ResultsViewProps) {
  const [filter, setFilter] = useState<BreakdownFilter>(
    result.incorrectCount > 0 ? 'incorrect' : 'all',
  );

  const passed = result.percentage >= 70;
  const filteredItems = result.items.filter((item) => {
    if (filter === 'incorrect') return !item.isCorrect;
    if (filter === 'correct') return item.isCorrect;
    return true;
  });

  return (
    <section aria-labelledby="results-heading" className={styles.resultsWrapper}>
      <div className={layoutStyles.pageHeader} style={{ marginBottom: 0 }}>
        <div className={sharedStyles.metaRow} style={{ marginBottom: '0.35rem' }}>
          <span>{result.isRetryMissed ? 'Missed questions retry' : 'Quiz results'}</span>
        </div>
        <h1 id="results-heading" className={layoutStyles.pageTitle}>
          {title}
        </h1>
      </div>

      <div className={`${sharedStyles.card} ${styles.summaryCard}`}>
        <div className={styles.scoreTop}>
          <div>
            <div className={styles.scoreFigure}>{result.percentage}%</div>
            <div
              className={`${styles.scoreLabel} ${
                passed ? styles.scoreLabelGood : styles.scoreLabelReview
              }`}
            >
              {passed ? (
                <>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>Strong work — keep reviewing to stay sharp.</span>
                </>
              ) : (
                <>
                  <XCircle size={18} aria-hidden="true" />
                  <span>Good practice — retry missed questions to strengthen weak spots.</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className={styles.statsRow}>
          <div className={styles.statItem}>
            <span className={`${styles.statValue} ${styles.statValueCorrect}`}>
              {result.correctCount}
            </span>
            <span className={styles.statLabel}>Correct</span>
          </div>
          <div className={styles.statItem}>
            <span
              className={`${styles.statValue} ${
                result.incorrectCount > 0 ? styles.statValueIncorrect : ''
              }`}
            >
              {result.incorrectCount}
            </span>
            <span className={styles.statLabel}>
              {result.unansweredCount > 0 ? `Incorrect (${result.unansweredCount} skipped)` : 'Incorrect'}
            </span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statValue}>{result.totalQuestions}</span>
            <span className={styles.statLabel}>Total</span>
          </div>
        </div>

        <div className={styles.actionsRow}>
          {result.missedQuestionIds.length > 0 && (
            <button
              type="button"
              className={`${sharedStyles.btn} ${sharedStyles.btnPrimary}`}
              onClick={onRetryMissed}
            >
              <RotateCcw size={17} aria-hidden="true" />
              Retry Missed Questions ({result.missedQuestionIds.length})
            </button>
          )}
          <button
            type="button"
            className={`${sharedStyles.btn} ${
              result.missedQuestionIds.length > 0 ? sharedStyles.btnSecondary : sharedStyles.btnPrimary
            }`}
            onClick={onRetakeFull}
          >
            Retake Full Quiz
          </button>
          <button
            type="button"
            className={`${sharedStyles.btn} ${sharedStyles.btnSecondary}`}
            onClick={onEditQuiz}
          >
            <Edit3 size={16} aria-hidden="true" />
            Edit Questions
          </button>
          <button
            type="button"
            className={`${sharedStyles.btn} ${sharedStyles.btnSecondary}`}
            onClick={onOpenSaved}
          >
            <BookOpen size={16} aria-hidden="true" />
            Saved Quizzes
          </button>
        </div>
      </div>

      <div className={styles.breakdownHeader}>
        <h2 className={sharedStyles.sectionHeading}>Answer explanations</h2>
        <div className={sharedStyles.segmented} role="group" aria-label="Filter answer breakdown">
          <button
            type="button"
            onClick={() => setFilter('all')}
            aria-pressed={filter === 'all'}
            className={`${sharedStyles.segmentedBtn} ${
              filter === 'all' ? sharedStyles.segmentedBtnActive : ''
            }`}
          >
            All ({result.totalQuestions})
          </button>
          <button
            type="button"
            onClick={() => setFilter('incorrect')}
            aria-pressed={filter === 'incorrect'}
            className={`${sharedStyles.segmentedBtn} ${
              filter === 'incorrect' ? sharedStyles.segmentedBtnActive : ''
            }`}
          >
            Incorrect ({result.incorrectCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('correct')}
            aria-pressed={filter === 'correct'}
            className={`${sharedStyles.segmentedBtn} ${
              filter === 'correct' ? sharedStyles.segmentedBtnActive : ''
            }`}
          >
            Correct ({result.correctCount})
          </button>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className={`${sharedStyles.card} ${sharedStyles.emptyState}`}>
          <p className={sharedStyles.emptyText}>
            {filter === 'incorrect'
              ? 'No incorrect answers in this attempt.'
              : 'No correct answers recorded in this attempt.'}
          </p>
          <button
            type="button"
            className={`${sharedStyles.btn} ${sharedStyles.btnSecondary} ${sharedStyles.btnCompact}`}
            onClick={() => setFilter('all')}
          >
            Show All Questions
          </button>
        </div>
      ) : (
        <div className={styles.breakdownList}>
          {filteredItems.map((item) => {
            const originalIndex = result.items.findIndex((x) => x.questionId === item.questionId);
            const correctOptionText = `${OPTION_LABELS[item.correctIndex]}. ${item.options[item.correctIndex]}`;
            const selectedOptionText =
              item.selectedIndex !== null
                ? `${OPTION_LABELS[item.selectedIndex]}. ${item.options[item.selectedIndex]}`
                : 'No answer selected';

            return (
              <article key={item.questionId} className={sharedStyles.card}>
                <div className={styles.itemHeader}>
                  <span className={sharedStyles.metaRow}>Question {originalIndex + 1}</span>
                  <span
                    className={`${styles.itemStatus} ${
                      item.isCorrect ? styles.itemStatusCorrect : styles.itemStatusIncorrect
                    }`}
                  >
                    {item.isCorrect ? (
                      <>
                        <CheckCircle2 size={16} aria-hidden="true" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle size={16} aria-hidden="true" />
                        <span>{item.selectedIndex === null ? 'Skipped — Incorrect' : 'Incorrect'}</span>
                      </>
                    )}
                  </span>
                </div>

                <h3 className={styles.itemPrompt}>{item.prompt}</h3>

                <div className={styles.answerLines}>
                  <div className={styles.answerRow}>
                    <span className={styles.answerKey}>Your answer:</span>
                    <span className={item.isCorrect ? styles.answerCorrect : styles.answerWrong}>
                      {selectedOptionText}
                    </span>
                  </div>
                  {!item.isCorrect && (
                    <div className={styles.answerRow}>
                      <span className={styles.answerKey}>Correct answer:</span>
                      <span className={styles.answerCorrect}>{correctOptionText}</span>
                    </div>
                  )}
                </div>

                <p className={styles.explanationBlock}>
                  <span className={styles.explanationLabel}>Explanation: </span>
                  {item.explanation}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
