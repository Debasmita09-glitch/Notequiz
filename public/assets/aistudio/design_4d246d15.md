# Personal Quiz Generator — Design

## Direction
A calm, focused, mobile-first study experience. Use generous spacing, readable text, clear progress and accessible controls.

## Technology stack
- Next.js with React and TypeScript for the responsive web app and generation endpoint.
- CSS Modules and CSS custom properties for reusable responsive styles.
- LocalStorage for saved quizzes and results in the first release.
- A server-side AI provider integration for question generation. Keep provider credentials on the server.
- Playwright for browser and viewport tests.

## Visual system
- Background: #F5F7FB
- Surface: #FFFFFF
- Text: #172033
- Muted text: #475569
- Primary: #3949AB
- Success: #166534
- Error: #B91C1C
- Use a system sans-serif font stack.
- Body: 1rem, small text: 0.875rem, section headings: 1.5rem, page headings: 2rem.
- Line height: 1.5 for body text.
- Use 1px borders, 12px card corners and subtle shadows such as 0 2px 8px rgba(23,32,51,0.08).
- Button padding: 0.75em 1.25em. Ensure interactive targets are at least 44px high.

## Responsive layout
Start with a single column. Use percentage widths for containers, cards and form controls. Center content with a 90% width on phones and 88% on larger screens. Limit overly long reading lines using a max-width in rem.

Use 100vw for full-bleed sections only where needed. Prefer 100% for ordinary page sections to avoid horizontal overflow. Use min-height: 100dvh for full-screen views.

### Breakpoints
- Below 40rem: stacked form, compact navigation, full-width primary action.
- From 40rem: group short settings side by side where space permits.
- From 64rem: use a two-column workspace with notes on the left and settings or review on the right.
- From 80rem: retain centered content and cap reading widths.

Use flexible grids and wrapping. Test narrow phones, landscape phones, tablets, laptops and wide monitors.

## Screens
### Create quiz
Show a title field, notes textarea, question count and difficulty controls. Display a clear Generate Quiz button and inline validation. Explain any external processing before sending notes.

### Review questions
Show numbered question cards with editable prompts, four options, correct-answer selection and explanation. Provide Start Quiz after validation.

### Take quiz
Display one question at a time with progress text and a progress bar. Use native radio controls with large clickable labels. Include Previous and Next or Submit actions.

### Results
Show score, correct and incorrect counts, explanations and a Retry Missed Questions action.

### Saved quizzes
List saved quizzes with title, date and last score. Allow opening and deleting with confirmation.

## States
Provide empty, loading, error and success states. Preserve notes after generation errors. Disable duplicate submissions while generating.

## Accessibility
Use semantic headings, form labels, fieldsets and visible keyboard focus. Maintain WCAG AA text contrast. Do not communicate correctness through color alone. Announce errors and progress changes to assistive technology. Respect reduced motion preferences.

## Verification
Check for horizontal overflow at 320px, 375px, 768px, 1024px and 1440px. Verify keyboard navigation, zoom at 200%, long notes, long answer options, saved quiz persistence and generation failure recovery.
