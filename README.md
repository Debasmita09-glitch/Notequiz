# Personal Quiz Generator

Turn pasted study notes into editable multiple-choice practice quizzes with explanations, progress tracking, missed-question retries, and browser-based saving.
URL:https://github.com/Debasmita09-glitch/Notequiz.git
## Features

- Paste study notes, enter a quiz title, choose 5, 10, or 15 questions, and select Easy, Medium, or Hard difficulty.
- External processing disclosure and required consent before sending notes to Google Gemini via the server endpoint (`store: false`).
- Review and edit generated questions, options, correct answer selections, and explanations before starting.
- Take one question at a time with progress tracking, keyboard-friendly native radio controls, and unanswered-question checks.
- View scores, correct/incorrect counts, explanations, and filterable breakdowns.
- Retry only missed questions to reinforce weak areas.
- Save, reopen, edit, and delete quizzes locally in `localStorage`.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set your Gemini API key on the server (never commit `.env` or prefix keys with `VITE_`):
   ```bash
   cp .env.example .env
   ```

3. Start the development server (runs Express API + Vite on port 3000):
   ```bash
   npm run dev
   ```

4. Run unit tests:
   ```bash
   npm test
   ```

5. Build and run for production:
   ```bash
   npm run build
   NODE_ENV=production npm start
   ```

## Environment Variables

- `GEMINI_API_KEY`: Server-side Google Gemini API key used by `POST /api/generate-quiz`. Never sent to the browser.
- `PORT`: Optional HTTP port (defaults to `3000`).
- `APP_URL`: Optional deployed application URL.

## Architecture

- `server.ts`: Express server hosting `POST /api/generate-quiz` using `@google/genai` (`ai.interactions.create` with structured JSON output and `store: false`) plus Vite middleware in dev and static serving of `dist/` in production.
- `src/types/quiz.ts`: Shared TypeScript definitions.
- `src/utils/quizLogic.ts`: Pure validation, normalization, scoring, and missed-question logic (unit-tested in `src/utils/quizLogic.test.ts`).
- `src/utils/storage.ts`: Safe `localStorage` persistence.
- `src/components/`: Accessible, mobile-first React views styled with CSS Modules and custom properties.
