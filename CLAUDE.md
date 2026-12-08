# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project state

`eng-vocab-study` is a freshly scaffolded React 19 + Vite 8 app (from the `create-vite` React JS template). [src/App.jsx](src/App.jsx) sets up React Router with `Homepage` at `/`, `Learn` at `/learn`, `Recall` at `/recall`, `Context` at `/context` and `Exam` at `/exam`. `Homepage` renders a `StudySetCards` card for each entry in `studySets` from [src/data/studySets.js](src/data/studySets.js) (`id`, `slug`, `title`, `description`, `author`; hardcoded for now). `slug` is the CSV file name and the key of the set's words in Redux.

Routes use query params rather than path params:
- `/?set=<slug>&method=<method>` opens the review-method popup for that set, with `method` (optional) preselected. Opening a card sets `?set=`; closing the popup clears the query.
- `/learn?set=<slug>` shows the set's words in a `VocabTable`. Its back button links to `/?set=<slug>&method=learn`, so the popup reopens. The popup's Study button navigates here when Learn is picked.
- `/recall?set=<slug>` is the flashcard review page. A "Test on" picker (fields from [src/data/recallFields.js](src/data/recallFields.js), default `definition`) picks what is tested; clicking the card or pressing Space (handled on `window`) flips it. The deck comes from `buildDeck` in [src/utils/recallDeck.js](src/utils/recallDeck.js): words with no answer for the field are left out, and in Roots mode each card is a root rather than a word (merged across words): `name = meaning` entries test the meaning, and `from <word>` entries with no `=` test which vocab word they belong to; other entries are skipped. The deck is always shuffled, and on reversible fields about half the cards are reversed (they show the answer and ask for the word or root). Below the card, three outlined rating buttons from [src/data/recallRatings.js](src/data/recallRatings.js) (Don't remember: red, ←; Close: yellow; Remembered: green, →; colors are the `--rating-*` variables) record the rating and advance; the card first flashes the rating's color for about 0.45s (input is ignored meanwhile). They (and the arrow keys) are disabled and grayed out until the card is flipped. The `n / total` counter sits above the card. Cards rated Don't remember or Close are put back at a random later spot by `requeueCard` (never directly next unless they were the last card), so the deck grows; the results count each card's first rating only. After the last card, `RecallResults` shows a ring split by the share of each rating, with animated percentages inside, and a Practice Again button that builds a fresh deck. Each "Test on" field keeps its own session (deck, position and ratings) while the page is open, so switching fields resumes where that field was left; Practice Again restarts only the current field. Its back button links to `/?set=<slug>&method=recall`. The popup's Study button navigates here when Recall is picked.
- `/context?set=<slug>` is the Context quiz. The user first picks a length (5, 10, 15, 20 or 25 questions, from [src/data/contextQuiz.js](src/data/contextQuiz.js); lengths above what the set can produce are disabled), then answers one question at a time, gets correct/close/wrong feedback with the word's definition, and ends on `ContextResults` (ring split into correct/close/wrong, a review of everything not correct, Practice Again / Change length). Questions come from `buildQuestionPools` / `buildQuiz` in [src/utils/contextQuiz.js](src/utils/contextQuiz.js), five types, each aiming for ~100+ distinct questions per set so repeats are rare: usage (is the [bracketed] word used correctly? Yes/No), fill in the blank (4 word options, same part of speech first), synonym/antonym (one shown; word → synonym is pick-only, synonym → word can be typed, plus "which word means the same as / the opposite of the highlighted word" in a sentence), roots (root ↔ meaning, alone or in a sentence using a word with that root; which word contains the root; `from <word>` roots ↔ their vocab word) and definitions (word → definition is pick-only, definition → word can be typed, plus "what does the highlighted word mean" in a sentence). Typeable questions are typed about half the time. `gradeResponse` ignores case, hyphens and quotes; a typed answer that isn't exact but is at least 70% similar (`CLOSE_SIMILARITY`, Levenshtein-based) counts as "close" (passes, tracked separately from correct); picked options must match exactly. `buildQuiz` takes types in turn and prefers words/roots not asked yet. Example sentences aren't in the CSV: they live in [src/data/contextSentences.js](src/data/contextSentences.js) per set and word (`correct` / `incorrect`, vocab word in `[brackets]`; about 7 correct and 6 incorrect per word; correct ones must use the word's exact spelling since they double as blanks and in-context questions), and words without an entry skip all sentence-based questions, so a new set needs sentences to reach ~100 per type. Its back button links to `/?set=<slug>&method=context`. The popup's Study button navigates here when Context is picked.
- `/exam?set=<slug>` is the practice exam: one long form split into sections, not one question at a time. Only Section 1, matching definitions (`ExamMatching`), exists so far: a three-column table of Word, Part of speech and Definition, one row per word with a definition, in random order (`buildMatchingRows` in [src/utils/examMatching.js](src/utils/examMatching.js)). The Word column is a searchable `Combobox` (typed text that doesn't exactly match an option is dropped on blur) over the set's words; Part of speech is a native `<select>` over the standard list in [src/data/exam.js](src/data/exam.js) plus any other part of speech the set uses. Answers live in `Exam` state keyed by row id; there is no grading or submit yet. Its back button links to `/?set=<slug>&method=exam`. The popup's Study button navigates here when Exam is picked.

The template's images have been removed, but its stylesheets ([src/App.css](src/App.css), [src/index.css](src/index.css)) remain; treat them as disposable when building features.

## Commands

- `npm run dev`: start the Vite dev server with HMR
- `npm run build`: production build to `dist/`
- `npm run preview`: serve the built `dist/`
- `npm run lint`: run oxlint (config in [.oxlintrc.json](.oxlintrc.json))

No test runner is configured. If tests are needed, Vitest is the natural fit with Vite (it would need to be installed).

## Project structure

- `src/views/`: page-level components, one per route. Like components, each view lives in its own PascalCase folder holding `ViewName.jsx` and `ViewName.css` (e.g. [src/views/Learn/Learn.jsx](src/views/Learn/Learn.jsx)). Routes are defined in [src/App.jsx](src/App.jsx) with React Router (the `react-router` package).
- `src/components/`: reusable components, grouped into camelCase feature folders: `common/` (shared UI such as `BackButton` and `Combobox`), `studySets/`, `reviewMethods/`, `vocab/` (`VocabTable`, `WordChips`), `recall/` (`Flashcard`, `RecallResults`), `context/` (`ContextQuestion`, `ContextResults`) and `exam/` (`ExamMatching`). Inside a feature folder, each component lives in its own PascalCase folder named after it, holding `ComponentName.jsx` and `ComponentName.css`; the `.jsx` imports its own `.css`. Example: [src/components/studySets/StudySetCards/StudySetCards.jsx](src/components/studySets/StudySetCards/StudySetCards.jsx).
- `src/data/`: static app data as plain modules (e.g. study set metadata).
- `src/store/`: Redux Toolkit store ([store.js](src/store/store.js), provided in [src/index.jsx](src/index.jsx)) and slices. `vocabSlice` holds the vocab study sets as `state.vocab.sets`, keyed by CSV file name; read them with `selectVocabSets` / `selectVocabSet(name)`.
- `src/assets/studySets/indVocab/`: vocab study sets as UTF-8 CSVs (header `Word,Part of Speech,Definition,Root / Prefix / Suffix / Etymology,Synonyms,Antonyms`). [parseVocabCsv.js](src/assets/studySets/indVocab/parseVocabCsv.js) loads every `.csv` in the folder via `import.meta.glob` and parses each row into `{ word, partOfSpeech, definition, roots[], synonyms[], antonyms[] }`. In the CSV, synonyms and antonyms are comma-separated and multiple roots are semicolon-separated (`gyne- = woman; -cracy = rule`); other columns are never split. Dropping in a new CSV adds a set automatically.

## Styling

- Theme colors, fonts and shadows are CSS variables on `:root` in [src/index.css](src/index.css). Use these variables rather than hardcoded colors.
- Dark mode follows the device setting through a `@media (prefers-color-scheme: dark)` block that overrides the same variables. There is no toggle. New colors need both a light value and a dark value.
- Fonts are Fredoka (`--font-heading`) and Nunito (`--font-body`), loaded from Google Fonts in [index.html](index.html).
- Class names follow BEM, prefixed with the component or view name, e.g. `study-set-card__title` and `homepage__cards`.
- Colored elements read a local custom property set through inline `style`: `--set-color` for study sets (from `getSetColor(id)` in [src/utils/setColor.js](src/utils/setColor.js), which cycles through `--set-color-0`…`--set-color-9` by `id % 10`) and `--method-color` for review methods (`--method-learn`/`-recall`/`-context`/`-exam`). Tints use `color-mix()` rather than separate "soft" variables. Text on colored fills uses `--on-color`.
- Icons live in `src/assets/icons/` as single-color SVGs. Components import them as URLs and paint them with a CSS `mask` plus `background-color` set to a theme color (e.g. `var(--method-color)`), so the icon color follows the theme (see `ReviewMethodCard`).
- Popups use a native `<dialog>` opened with `showModal()` (see `ReviewMethodModal`). The backdrop is styled through `::backdrop` with `--overlay` and a blur.
- `StudySetCards` cards are fixed 240px squares. The title is clamped to 2 lines, the description to 3 and the author to 1, so long text ends in "…" instead of resizing the card.

## Stack notes

- Plain JavaScript/JSX (no TypeScript), ES modules (`"type": "module"`).
- Entry: [index.html](index.html) loads [src/index.jsx](src/index.jsx), which mounts `<App />` inside `StrictMode` (effects run twice in dev).
- Linting uses **oxlint**, not ESLint. Enabled plugins: `react`, `oxc`. Notable rules: `react/rules-of-hooks` (error) and `react/only-export-components` (warn; keeps component files Fast Refresh–compatible, so put non-component exports in separate modules).
- The React Compiler is not enabled.

## Code style

- Use double quotes for strings and always end statements with semicolons. No formatter or lint rule enforces this, so follow it by hand.
- Write every function as an arrow function (e.g. `const App = () => { ... };`), including components; don't use function declarations.
