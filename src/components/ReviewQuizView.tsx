import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Play,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import type {
  CorrectOptionIndex,
  QuestionValidationErrors,
  QuizDifficulty,
  QuizQuestion,
} from '../types/quiz';
import { OPTION_LABELS, capitalizeDifficulty, createBlankQuestion } from '../utils/quizLogic';
import layoutStyles from '../styles/layout.module.css';
import sharedStyles from '../styles/shared.module.css';
import styles from './ReviewQuizView.module.css';

interface ReviewQuizViewProps {
  title: string;
  notes: string;
  difficulty: QuizDifficulty;
  questions: QuizQuestion[];
  validationErrors: Record<string, QuestionValidationErrors>;
  hasAttemptedStart: boolean;
  onTitleChange: (title: string) => void;
  onQuestionsChange: (questions: QuizQuestion[]) => void;
  onSaveDraft: () => void;
  onStartQuiz: () => void;
  onBackToNotes: () => void;
}

export function ReviewQuizView({
  title,
  notes,
  difficulty,
  questions,
  validationErrors,
  hasAttemptedStart,
  onTitleChange,
  onQuestionsChange,
  onSaveDraft,
  onStartQuiz,
  onBackToNotes,
}: ReviewQuizViewProps) {
  const [showNotes, setShowNotes] = useState(false);

  const errorCount = Object.keys(validationErrors).length;

  function updateQuestion(questionId: string, updater: (q: QuizQuestion) => QuizQuestion) {
    onQuestionsChange(questions.map((q) => (q.id === questionId ? updater(q) : q)));
  }

  function handleOptionChange(questionId: string, optionIndex: number, value: string) {
    updateQuestion(questionId, (q) => {
      const nextOptions = [...q.options] as [string, string, string, string];
      nextOptions[optionIndex] = value;
      return { ...q, options: nextOptions };
    });
  }

  function handleRemoveQuestion(questionId: string) {
    if (questions.length <= 1) return;
    onQuestionsChange(questions.filter((q) => q.id !== questionId));
  }

  function handleAddQuestion() {
    onQuestionsChange([...questions, createBlankQuestion()]);
  }

  return (
    <section aria-labelledby="review-heading">
      <div className={layoutStyles.pageHeader}>
        <h1 id="review-heading" className={layoutStyles.pageTitle}>
          Review and edit questions
        </h1>
        <p className={layoutStyles.pageSubtitle}>
          Check each prompt, four distinct options, the selected correct answer, and the explanation before starting.
        </p>
      </div>

      {hasAttemptedStart && errorCount > 0 && (
        <div
          role="alert"
          className={`${sharedStyles.alert} ${sharedStyles.alertError} ${layoutStyles.bannerWrap}`}
        >
          <AlertCircle size={18} className={sharedStyles.alertIcon} aria-hidden="true" />
          <div className={sharedStyles.alertBody}>
            <div className={sharedStyles.alertTitle}>
              {errorCount} {errorCount === 1 ? 'question needs' : 'questions need'} attention
            </div>
            <p>Fix the highlighted fields below before starting the quiz.</p>
          </div>
        </div>
      )}

      <div className={styles.workspace}>
        <div className={styles.questionsColumn}>
          {questions.map((question, index) => {
            const qErrors = validationErrors[question.id];
            const promptId = `q-prompt-${question.id}`;
            const explanationId = `q-exp-${question.id}`;

            return (
              <article
                key={question.id}
                id={`review-card-${question.id}`}
                className={`${sharedStyles.card} ${styles.questionCard}`}
                aria-labelledby={`q-heading-${question.id}`}
              >
                <div className={styles.questionHeader}>
                  <h2 id={`q-heading-${question.id}`} className={styles.questionNumber}>
                    Question {index + 1} of {questions.length}
                  </h2>
                  <button
                    type="button"
                    className={`${sharedStyles.btn} ${sharedStyles.btnDangerOutline} ${sharedStyles.btnCompact}`}
                    onClick={() => handleRemoveQuestion(question.id)}
                    disabled={questions.length <= 1}
                    aria-label={`Remove question ${index + 1}`}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    Remove
                  </button>
                </div>

                <div className={sharedStyles.field}>
                  <label htmlFor={promptId} className={sharedStyles.label}>
                    Question prompt
                  </label>
                  <textarea
                    id={promptId}
                    rows={2}
                    value={question.prompt}
                    onChange={(e) =>
                      updateQuestion(question.id, (q) => ({ ...q, prompt: e.target.value }))
                    }
                    placeholder="Enter a clear question..."
                    aria-invalid={Boolean(qErrors?.prompt)}
                    className={`${sharedStyles.textarea} ${qErrors?.prompt ? sharedStyles.inputError : ''}`}
                  />
                  {qErrors?.prompt && (
                    <p className={sharedStyles.errorText} role="alert">
                      <AlertCircle size={15} aria-hidden="true" />
                      <span>{qErrors.prompt}</span>
                    </p>
                  )}
                </div>

                <fieldset>
                  <legend className={sharedStyles.label} style={{ marginBottom: '0.5rem' }}>
                    Answer choices and correct option
                  </legend>
                  <div className={styles.optionsGrid}>
                    {question.options.map((opt, optIdx) => {
                      const optId = `q-${question.id}-opt-${optIdx}`;
                      const isCorrect = question.correctIndex === optIdx;
                      const optError = qErrors?.options?.[optIdx];
                      const optionLabel = OPTION_LABELS[optIdx];

                      return (
                        <div key={optIdx} className={styles.optionRow}>
                          <label htmlFor={optId} className="sr-only">
                            Question {index + 1} Option {optionLabel}
                          </label>
                          <div className={styles.optionInputWrap}>
                            <input
                              id={optId}
                              type="text"
                              value={opt}
                              onChange={(e) => handleOptionChange(question.id, optIdx, e.target.value)}
                              placeholder={`Option ${optionLabel}`}
                              aria-invalid={Boolean(optError)}
                              className={`${sharedStyles.input} ${optError ? sharedStyles.inputError : ''}`}
                            />
                            <label
                              className={`${styles.correctRadioLabel} ${
                                isCorrect ? styles.correctRadioLabelActive : ''
                              }`}
                            >
                              <input
                                type="radio"
                                name={`correct-${question.id}`}
                                checked={isCorrect}
                                onChange={() =>
                                  updateQuestion(question.id, (q) => ({
                                    ...q,
                                    correctIndex: optIdx as CorrectOptionIndex,
                                  }))
                                }
                                aria-label={`Mark option ${optionLabel} as correct for question ${index + 1}`}
                                className={styles.correctRadio}
                              />
                              <span>{optionLabel}</span>
                            </label>
                          </div>
                          {optError && (
                            <p className={sharedStyles.errorText} role="alert">
                              <AlertCircle size={14} aria-hidden="true" />
                              <span>{optError}</span>
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <p className={sharedStyles.helperText} style={{ marginTop: '0.45rem' }}>
                    Correct answer selected: Option {OPTION_LABELS[question.correctIndex]}
                  </p>
                </fieldset>

                <div className={sharedStyles.field}>
                  <label htmlFor={explanationId} className={sharedStyles.label}>
                    Explanation
                  </label>
                  <textarea
                    id={explanationId}
                    rows={2}
                    value={question.explanation}
                    onChange={(e) =>
                      updateQuestion(question.id, (q) => ({ ...q, explanation: e.target.value }))
                    }
                    placeholder="Explain why the selected answer is correct..."
                    aria-invalid={Boolean(qErrors?.explanation)}
                    className={`${sharedStyles.textarea} ${
                      qErrors?.explanation ? sharedStyles.inputError : ''
                    }`}
                  />
                  {qErrors?.explanation && (
                    <p className={sharedStyles.errorText} role="alert">
                      <AlertCircle size={15} aria-hidden="true" />
                      <span>{qErrors.explanation}</span>
                    </p>
                  )}
                </div>
              </article>
            );
          })}

          <div className={styles.addQuestionRow}>
            <button
              type="button"
              className={`${sharedStyles.btn} ${sharedStyles.btnSecondary}`}
              onClick={handleAddQuestion}
            >
              <Plus size={17} aria-hidden="true" />
              Add Question
            </button>
          </div>
        </div>

        <aside className={styles.summaryColumn} aria-label="Quiz summary and actions">
          <div className={sharedStyles.card}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <h2 className={sharedStyles.subHeading}>Quiz summary</h2>

              <div className={sharedStyles.field}>
                <label htmlFor="review-quiz-title" className={sharedStyles.label}>
                  Quiz title
                </label>
                <input
                  id="review-quiz-title"
                  type="text"
                  value={title}
                  onChange={(e) => onTitleChange(e.target.value)}
                  className={sharedStyles.input}
                />
              </div>

              <div className={sharedStyles.metaRow}>
                <span>
                  {questions.length} {questions.length === 1 ? 'question' : 'questions'}
                </span>
                <span className={sharedStyles.metaSep} aria-hidden="true">
                  ·
                </span>
                <span>{capitalizeDifficulty(difficulty)}</span>
              </div>

              <div className={styles.summaryActions}>
                <button
                  type="button"
                  className={`${sharedStyles.btn} ${sharedStyles.btnPrimary}`}
                  onClick={onStartQuiz}
                >
                  <Play size={17} aria-hidden="true" />
                  Start Quiz
                </button>
                <button
                  type="button"
                  className={`${sharedStyles.btn} ${sharedStyles.btnSecondary}`}
                  onClick={onSaveDraft}
                >
                  <Save size={17} aria-hidden="true" />
                  Save Quiz
                </button>
                <button
                  type="button"
                  className={sharedStyles.btnLink}
                  onClick={onBackToNotes}
                  style={{ justifyContent: 'center' }}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  Back to Notes
                </button>
              </div>
            </div>
          </div>

          {notes.trim().length > 0 && (
            <div className={`${sharedStyles.card} ${sharedStyles.cardCompact}`}>
              <button
                type="button"
                className={styles.notesDisclosureBtn}
                aria-expanded={showNotes}
                onClick={() => setShowNotes((prev) => !prev)}
              >
                <span>Source study notes</span>
                {showNotes ? (
                  <ChevronUp size={18} aria-hidden="true" />
                ) : (
                  <ChevronDown size={18} aria-hidden="true" />
                )}
              </button>
              {showNotes && <div className={styles.notesPreview}>{notes}</div>}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
