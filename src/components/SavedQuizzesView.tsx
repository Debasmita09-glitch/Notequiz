import { useState } from 'react';
import { BookOpen, Edit3, Play, Plus, Trash2 } from 'lucide-react';
import type { SavedQuiz } from '../types/quiz';
import { capitalizeDifficulty, formatDisplayDate } from '../utils/quizLogic';
import layoutStyles from '../styles/layout.module.css';
import sharedStyles from '../styles/shared.module.css';
import styles from './SavedQuizzesView.module.css';

interface SavedQuizzesViewProps {
  quizzes: SavedQuiz[];
  onTakeQuiz: (quiz: SavedQuiz) => void;
  onEditQuiz: (quiz: SavedQuiz) => void;
  onDeleteQuiz: (quizId: string) => void;
  onCreateNew: () => void;
  onPreviewSampleQuiz: () => void;
}

export function SavedQuizzesView({
  quizzes,
  onTakeQuiz,
  onEditQuiz,
  onDeleteQuiz,
  onCreateNew,
  onPreviewSampleQuiz,
}: SavedQuizzesViewProps) {
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  return (
    <section aria-labelledby="saved-heading">
      <div className={layoutStyles.pageHeader}>
        <h1 id="saved-heading" className={layoutStyles.pageTitle}>
          Saved quizzes
        </h1>
        <p className={layoutStyles.pageSubtitle}>
          Quizzes and scores are stored locally in this browser so you can return anytime.
        </p>
      </div>

      {quizzes.length === 0 ? (
        <div className={`${sharedStyles.card} ${sharedStyles.emptyState}`}>
          <BookOpen size={32} color="#3949AB" aria-hidden="true" />
          <h2 className={sharedStyles.emptyTitle}>No saved quizzes yet</h2>
          <p className={sharedStyles.emptyText}>
            Paste your study notes to create a custom practice quiz, or explore a sample quiz to see how the flow
            works.
          </p>
          <div className={sharedStyles.emptyActions}>
            <button
              type="button"
              className={`${sharedStyles.btn} ${sharedStyles.btnPrimary} ${sharedStyles.btnFullMobile}`}
              onClick={onCreateNew}
            >
              <Plus size={18} aria-hidden="true" />
              Create Your First Quiz
            </button>
            <button
              type="button"
              className={`${sharedStyles.btn} ${sharedStyles.btnSecondary} ${sharedStyles.btnFullMobile}`}
              onClick={onPreviewSampleQuiz}
            >
              Try Sample Quiz
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.list}>
          {quizzes.map((quiz) => {
            const isConfirming = confirmingDeleteId === quiz.id;
            return (
              <article key={quiz.id} className={`${sharedStyles.card} ${styles.quizCard}`}>
                <div className={styles.cardTop}>
                  <h2 className={styles.quizTitle}>{quiz.title}</h2>
                  <div className={sharedStyles.metaRow}>
                    <span>
                      {quiz.questions.length} {quiz.questions.length === 1 ? 'question' : 'questions'}
                    </span>
                    <span className={sharedStyles.metaSep} aria-hidden="true">
                      ·
                    </span>
                    <span>{capitalizeDifficulty(quiz.difficulty)}</span>
                    <span className={sharedStyles.metaSep} aria-hidden="true">
                      ·
                    </span>
                    <span>{formatDisplayDate(quiz.updatedAt || quiz.createdAt)}</span>
                  </div>
                  <div className={sharedStyles.metaRow}>
                    {quiz.lastScorePercentage !== null ? (
                      <span>
                        Last score: <span className={styles.scoreValue}>{quiz.lastScorePercentage}%</span>
                      </span>
                    ) : (
                      <span>Not taken yet</span>
                    )}
                  </div>
                </div>

                {isConfirming ? (
                  <div className={styles.confirmBox} role="region" aria-label={`Confirm deleting ${quiz.title}`}>
                    <p className={styles.confirmText}>Delete &ldquo;{quiz.title}&rdquo; from this browser?</p>
                    <div className={styles.confirmActions}>
                      <button
                        type="button"
                        className={`${sharedStyles.btn} ${sharedStyles.btnDanger} ${sharedStyles.btnCompact}`}
                        onClick={() => {
                          onDeleteQuiz(quiz.id);
                          setConfirmingDeleteId(null);
                        }}
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        className={`${sharedStyles.btn} ${sharedStyles.btnSecondary} ${sharedStyles.btnCompact}`}
                        onClick={() => setConfirmingDeleteId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className={styles.cardActions}>
                    <button
                      type="button"
                      className={`${sharedStyles.btn} ${sharedStyles.btnPrimary} ${sharedStyles.btnCompact}`}
                      onClick={() => onTakeQuiz(quiz)}
                      aria-label={`Start quiz ${quiz.title}`}
                    >
                      <Play size={15} aria-hidden="true" />
                      {quiz.lastScorePercentage !== null ? 'Retake' : 'Start'}
                    </button>
                    <div className={styles.secondaryActions}>
                      <button
                        type="button"
                        className={`${sharedStyles.btn} ${sharedStyles.btnSecondary} ${sharedStyles.btnCompact}`}
                        onClick={() => onEditQuiz(quiz)}
                        aria-label={`Edit quiz ${quiz.title}`}
                      >
                        <Edit3 size={15} aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className={`${sharedStyles.btn} ${sharedStyles.btnDangerOutline} ${sharedStyles.btnCompact}`}
                        onClick={() => setConfirmingDeleteId(quiz.id)}
                        aria-label={`Delete quiz ${quiz.title}`}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
