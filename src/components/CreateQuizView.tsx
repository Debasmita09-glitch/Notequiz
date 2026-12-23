import { useId } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, ArrowRight, RotateCcw, ShieldCheck } from 'lucide-react';
import type {
  CreateQuizFormState,
  CreateValidationErrors,
  QuestionCount,
  QuizDifficulty,
} from '../types/quiz';
import { MAX_NOTES_CHARS, MAX_TITLE_CHARS, countWords } from '../utils/quizLogic';
import layoutStyles from '../styles/layout.module.css';
import sharedStyles from '../styles/shared.module.css';
import styles from './CreateQuizView.module.css';

interface CreateQuizViewProps {
  form: CreateQuizFormState;
  errors: CreateValidationErrors;
  isGenerating: boolean;
  generationError: string | null;
  savedCount: number;
  onChange: (patch: Partial<CreateQuizFormState>) => void;
  onSubmit: () => void;
  onRetry: () => void;
  onLoadSampleNotes: () => void;
  onOpenSaved: () => void;
}

const QUESTION_COUNTS: QuestionCount[] = [5, 10, 15];
const DIFFICULTIES: { value: QuizDifficulty; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

export function CreateQuizView({
  form,
  errors,
  isGenerating,
  generationError,
  savedCount,
  onChange,
  onSubmit,
  onRetry,
  onLoadSampleNotes,
  onOpenSaved,
}: CreateQuizViewProps) {
  const titleId = useId();
  const titleErrorId = useId();
  const notesId = useId();
  const notesHelpId = useId();
  const notesErrorId = useId();
  const consentId = useId();
  const consentErrorId = useId();

  const words = countWords(form.notes);
  const chars = form.notes.length;

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isGenerating) {
      onSubmit();
    }
  }

  return (
    <section aria-labelledby="create-heading">
      <div className={layoutStyles.pageHeader}>
        <h1 id="create-heading" className={layoutStyles.pageTitle}>
          Create a study quiz
        </h1>
        <p className={layoutStyles.pageSubtitle}>
          Paste your study notes, pick how many questions you want, and review every question before you start.
        </p>
      </div>

      {generationError && (
        <div
          role="alert"
          className={`${sharedStyles.alert} ${sharedStyles.alertError} ${layoutStyles.bannerWrap}`}
        >
          <AlertCircle size={18} className={sharedStyles.alertIcon} aria-hidden="true" />
          <div className={sharedStyles.alertBody}>
            <div className={sharedStyles.alertTitle}>Could not generate quiz</div>
            <p>{generationError}</p>
            <p style={{ marginTop: '0.35rem' }}>Your title and study notes are preserved below.</p>
            <div className={sharedStyles.alertActions}>
              <button
                type="button"
                className={`${sharedStyles.btn} ${sharedStyles.btnSecondary} ${sharedStyles.btnCompact}`}
                onClick={onRetry}
                disabled={isGenerating}
              >
                <RotateCcw size={16} aria-hidden="true" />
                Retry Generation
              </button>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleFormSubmit} noValidate className={styles.formGrid}>
        <div className={styles.primaryColumn}>
          <div className={sharedStyles.card}>
            <div className={sharedStyles.field}>
              <label htmlFor={titleId} className={sharedStyles.label}>
                Quiz title
              </label>
              <input
                id={titleId}
                type="text"
                value={form.title}
                onChange={(e) => onChange({ title: e.target.value })}
                placeholder="e.g., Cellular Respiration — Chapter 4"
                maxLength={MAX_TITLE_CHARS}
                autoComplete="off"
                disabled={isGenerating}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? titleErrorId : undefined}
                className={`${sharedStyles.input} ${errors.title ? sharedStyles.inputError : ''}`}
              />
              {errors.title && (
                <p id={titleErrorId} className={sharedStyles.errorText} role="alert">
                  <AlertCircle size={15} aria-hidden="true" />
                  <span>{errors.title}</span>
                </p>
              )}
            </div>

            <div className={sharedStyles.field} style={{ marginTop: '1.25rem' }}>
              <div className={sharedStyles.labelRow}>
                <label htmlFor={notesId} className={sharedStyles.label}>
                  Study notes
                </label>
                <button
                  type="button"
                  className={sharedStyles.btnLink}
                  onClick={onLoadSampleNotes}
                  disabled={isGenerating}
                >
                  Load sample notes
                </button>
              </div>
              <textarea
                id={notesId}
                value={form.notes}
                onChange={(e) => onChange({ notes: e.target.value })}
                placeholder="Paste definitions, lecture highlights, textbook summaries, or bullet points here..."
                disabled={isGenerating}
                aria-invalid={Boolean(errors.notes)}
                aria-describedby={errors.notes ? `${notesHelpId} ${notesErrorId}` : notesHelpId}
                className={`${sharedStyles.textarea} ${styles.notesTextarea} ${
                  errors.notes ? sharedStyles.inputError : ''
                }`}
              />
              <div className={styles.notesMeta} id={notesHelpId}>
                <span>Questions are grounded strictly in the text you paste.</span>
                <span>
                  {words.toLocaleString()} {words === 1 ? 'word' : 'words'} · {chars.toLocaleString()} /{' '}
                  {MAX_NOTES_CHARS.toLocaleString()} chars
                </span>
              </div>
              {errors.notes && (
                <p id={notesErrorId} className={sharedStyles.errorText} role="alert">
                  <AlertCircle size={15} aria-hidden="true" />
                  <span>{errors.notes}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        <aside className={styles.settingsColumn} aria-label="Quiz settings and generation">
          <div className={sharedStyles.card}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h2 className={sharedStyles.subHeading}>Quiz settings</h2>

              <div className={styles.settingsPair}>
                <fieldset disabled={isGenerating}>
                  <legend className={styles.fieldsetLegend}>Questions</legend>
                  <div className={styles.optionGroup}>
                    {QUESTION_COUNTS.map((count) => {
                      const selected = form.questionCount === count;
                      return (
                        <label
                          key={count}
                          className={`${styles.radioTile} ${selected ? styles.radioTileSelected : ''}`}
                        >
                          <input
                            type="radio"
                            name="questionCount"
                            value={count}
                            checked={selected}
                            onChange={() => onChange({ questionCount: count })}
                            className={styles.radioInput}
                          />
                          <span>{count}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset disabled={isGenerating}>
                  <legend className={styles.fieldsetLegend}>Difficulty</legend>
                  <div className={styles.optionGroup}>
                    {DIFFICULTIES.map((diff) => {
                      const selected = form.difficulty === diff.value;
                      return (
                        <label
                          key={diff.value}
                          className={`${styles.radioTile} ${selected ? styles.radioTileSelected : ''}`}
                        >
                          <input
                            type="radio"
                            name="difficulty"
                            value={diff.value}
                            checked={selected}
                            onChange={() => onChange({ difficulty: diff.value })}
                            className={styles.radioInput}
                          />
                          <span>{diff.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              </div>

              <div className={styles.disclosureBox}>
                <div className={styles.disclosureTitle}>
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>External processing notice</span>
                </div>
                <p className={styles.disclosureCopy}>
                  When you click Generate Quiz, your study notes are sent through this app&apos;s server to Google Gemini
                  solely to create your questions and explanations. Notes are not retained after generation, and saved
                  quizzes stay in your browser&apos;s local storage.
                </p>
                <label htmlFor={consentId} className={styles.consentLabel}>
                  <input
                    id={consentId}
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => onChange({ consent: e.target.checked })}
                    disabled={isGenerating}
                    aria-invalid={Boolean(errors.consent)}
                    aria-describedby={errors.consent ? consentErrorId : undefined}
                    className={styles.checkbox}
                  />
                  <span>I understand my notes will be sent to Google Gemini to generate this quiz.</span>
                </label>
                {errors.consent && (
                  <p id={consentErrorId} className={sharedStyles.errorText} role="alert">
                    <AlertCircle size={15} aria-hidden="true" />
                    <span>{errors.consent}</span>
                  </p>
                )}
              </div>

              <div className={styles.actionsStack}>
                <button
                  type="submit"
                  disabled={isGenerating}
                  className={`${sharedStyles.btn} ${sharedStyles.btnPrimary} ${sharedStyles.btnFullMobile}`}
                >
                  {isGenerating ? (
                    <>
                      <span className={sharedStyles.spinner} aria-hidden="true" />
                      Generating {form.questionCount} questions…
                    </>
                  ) : (
                    <>
                      Generate Quiz
                      <ArrowRight size={18} aria-hidden="true" />
                    </>
                  )}
                </button>
                {isGenerating && (
                  <p className={styles.loadingNote} role="status" aria-live="polite">
                    Drafting {form.questionCount} {form.difficulty} questions grounded in your notes. This usually takes
                    a few seconds.
                  </p>
                )}
              </div>

              {savedCount > 0 && (
                <div className={styles.recentLinkRow}>
                  <span>
                    {savedCount} saved {savedCount === 1 ? 'quiz' : 'quizzes'} on this device
                  </span>
                  <button type="button" className={sharedStyles.btnLink} onClick={onOpenSaved}>
                    View saved
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>
      </form>
    </section>
  );
}
