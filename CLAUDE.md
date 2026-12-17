# CLAUDE.md

## Overview

`eng-vocab-study` is a React 19 + Vite 8 app for studying vocab sets. [src/App.jsx](src/App.jsx) routes `/` → `Homepage`, `/learn`, `/recall`, `/context` and `/exam`.

**Typed sets:** a set whose words have a `type` (`Concept` / `Vocabulary`; today only Bio Midterms) takes its own branch in every view (`isTypedSet(words)` in [src/utils/recallDeck.js](src/utils/recallDeck.js)). Its content lives in [src/data/bio/](src/data/bio/) and [src/data/conceptQuestions.js](src/data/conceptQuestions.js); a new concept needs questions in each.

### Study sets

- Metadata is in [src/data/studySets.js](src/data/studySets.js): `id`, `slug` (CSV file name and Redux key), `title`, `description`, `course` (from [src/data/courses.js](src/data/courses.js), each with a `--course-*` color), and optional `disabled` (grayed out, unfocusable, `?set=` won't open it), `past`, `note` (`SetNote` button) and `credits` (`[{ name, roles, previewExclusive }]`: the popup's `SetCredits` and the card's "✏️ By …" line, which skips `previewExclusive` names; see [src/utils/credits.js](src/utils/credits.js)).
- Homepage toolbar (in `studySets/`, state resets on reload): `StudySetSearch`, `CourseFilter` (class pills) and `SetTabs` (All / Active / Past / Coming Soon, from `getSetTab`) as Chrome-style tabs on the dotted `.homepage__folder`.
  - `useToolbarLayout` measures the parts and picks `homepage__bar--wide` / `--medium` / `--narrow`. Pills never wrap: they shrink longest-first, and past `maxPills` (media queries in `Homepage.jsx`) the rest become "…". At ≤510px `SetTabs` goes `compact`.
- "Vocab Lists 1-6" has definitions and context sentences only. Every view hides what a set has no data for (Recall fields, Context types, Exam sections).

### Routes

All routes use query params. `/?set=<slug>&method=<method>` opens the review-method popup; Study goes to `/<method>?set=<slug>`, and each page's back button returns there.

- Recall and Context: a set with several `list`s first opens `ListPicker` (in `common/`); closing it before picking goes home, "Change" reopens it. Typed sets pass `kinds` / `listNoun` (`countTypedKinds`).
- Their multi-list results rank lists weakest first, marking "Practice next" (`ListBreakdown` in `common/`; Context assigns a question to its `topic` word's list).
- Their results have "Show answers", which swaps in `ResultsAnswers` (in `common/`, with "Back to results") around `RecallAnswerList` / `ContextAnswerList`. The results stay mounted but `hidden`, so going back doesn't replay them.
- High scores shower `Confetti` (in `common/`) on Recall, Context and Exam results (thresholds in [src/data/celebration.js](src/data/celebration.js)). It portals into the view's `<main>` and uses `src/assets/icons/confetti/<course id>/` (falling back to `default/`), so a new course only needs a folder of SVGs.

- **Learn**: a `VocabTable` filtered by `VocabSearch` (`matchesVocabQuery` in [src/utils/vocabSearch.js](src/utils/vocabSearch.js), case- and accent-insensitive). Multi-list sets get a sticky `ListToggles` panel. Typed sets get Concepts and Vocab `learn__section`s, each with its own `ListToggles`, one shared search and "Jump to" buttons (`VocabSearch` children).
- **Recall**: flashcards. Space or click flips; ratings ([src/data/recallRatings.js](src/data/recallRatings.js)) are Don't remember (←), Close (↓) and Remembered (→). `requeueCard` brings missed cards back; results count each card's first rating.
  - "Type answers" (`localStorage` `recall.typeAnswers`) adds an ungraded `TypedAnswer` box per card; Enter flips and blurs it. The text from a card's first rating is kept in the session's `typed` map for Show answers.
  - "Test on" offers the [src/data/recallFields.js](src/data/recallFields.js) fields some word has (`availableRecallFields`); each field keeps its own session.
  - `buildDeck` ([src/utils/recallDeck.js](src/utils/recallDeck.js)) shuffles, skips words with no answer and reverses about half the cards on reversible fields. Roots mode makes one card per root.
  - Typed sets: Concepts (default) makes a card per question in `conceptQuestions.js`, capped by `deckSize` (50) and drawn evenly (`drawSpread`); Vocab tests definitions. "End Flashcard Session" shows results early.
- **Context**: a quiz of 5–50 questions (`questionCounts` in [src/data/contextQuiz.js](src/data/contextQuiz.js)).
  - `buildQuestionPools` / `buildQuiz` ([src/utils/contextQuiz.js](src/utils/contextQuiz.js)) mix usage (Yes/No), fill in the blank, synonym/antonym, roots and definitions, typing about half of the typeable ones. `gradeResponse` ignores case, hyphens and quotes; ≥ `CLOSE_SIMILARITY` (70%, Levenshtein) is "close".
  - Sentences are in [src/data/contextSentences.js](src/data/contextSentences.js) (Vocab Lists 1-6's in [contextSentencesLists1-6.js](src/data/contextSentencesLists1-6.js)): `correct` / `incorrect` lists with the word in `[brackets]`, multi-sense correct ones as `{ sense, text }`.
  - Typed sets: `buildBioQuestionPools` ([src/utils/bioQuiz.js](src/utils/bioQuiz.js)), all multiple choice; "Quiz on" (Both / Concepts / Vocab) picks pools by `group`. Questions are in [src/data/bio/bioQuestions.js](src/data/bio/bioQuestions.js) (`{ q, a, w, why, visual }`), plus generated atom, isotope, cell and pyramid ones.
  - `BioVisual` (in `bio/`) draws `visual`s: `QuizChart` (no hover readout on purpose), `FoodWeb`, `EnergyPyramid`, `CellDiagram`, `PhScale`, `AtomModel` and `MoleculeModel` (three.js, lazy; colors from CSS variables, re-read on color-scheme change). `periodicTable: true` adds the `PeriodicTable` button.
- **Exam**: `ExamForm` with numbered `ExamSection`s the set can fill: Matching (raw `partOfSpeech` cell), Roots (`ROOTS_QUESTION_COUNT`), Synonyms/antonyms (`RELATED_QUESTION_COUNT`, unambiguous terms only) and Story ([src/data/examStories.js](src/data/examStories.js): every word once in `[brackets]`, derived forms as `[form|word]`).
  - `gradeExam` ([src/utils/examGrade.js](src/utils/examGrade.js)): 1 point per question, 0.5 for part of speech; `letterGrade` uses `gradeScale` ([src/data/exam.js](src/data/exam.js)). An attempt counter keys the form so "Take a new exam" remounts it.
  - Typed sets: `BioExamForm`, 50 shuffled questions from `buildBioExam` ([src/utils/bioExam.js](src/utils/bioExam.js), sizes in `BIO_EXAM`): multiple choice (no 3D molecules), applied vocab, drag and drop, sorting and 1–3 free responses (content in [src/data/bio/bioExamQuestions.js](src/data/bio/bioExamQuestions.js)). `BioExamBoard` uses pointer events (`touch-action: none`) or click-to-place. `gradeBioExam` gives partial credit per card and full credit to free responses, which `ExamResults` reports separately.

## Commands

`npm run dev`, `npm run build` (to `dist/`), `npm run preview`, `npm run lint` (oxlint, [.oxlintrc.json](.oxlintrc.json)). No test runner; use Vitest if tests are needed.

## Project structure

- `src/views/<View>/` and `src/components/<feature>/<Component>/`: `Name.jsx` importing `Name.css`. Feature folders: `common/`, `studySets/`, `reviewMethods/`, `vocab/`, `recall/`, `context/`, `exam/`, `bio/`.
- `src/data/`: static data. `src/utils/`: builders and grading. `src/store/`: Redux Toolkit; `vocabSlice` keeps sets in `state.vocab.sets` by CSV name (`selectVocabSets` / `selectVocabSet(name)`).
- CSVs (each folder's parser globs its `.csv` files, so a new file adds a set):
  - `indVocab/` ([parseVocabCsv.js](src/assets/studySets/indVocab/parseVocabCsv.js)): `Word,Part of Speech,Definition,Root / Prefix / Suffix / Etymology,Synonyms,Antonyms`. Synonyms/antonyms split on commas, roots on semicolons.
  - `allVocab/` ([parseAllVocabCsv.js](src/assets/studySets/allVocab/parseAllVocabCsv.js)): `Word,Part of Speech,Definition`; divider rows (`Vocabulary List 1,,`) set `list`, and cells starting `1.` split into `senses`.
  - `bioMidterms/` ([parseBioMidtermsCsv.js](src/assets/studySets/bioMidterms/parseBioMidtermsCsv.js)): `Unit,Type,Number,Term,Definition`; `Term` → `word`, `Unit` → `list`.
- `VocabTable`: one `<tbody>` per word (a row per sense), heading rows between lists, empty columns dropped. The ⋮ `ColumnMenu` sits in a sticky strip over the header (`--head-height`). The sticky header works because `.vocab-table__frame` uses `overflow-x: clip`; when the table overflows, `vocab-table--scroll` switches to `overflow-x: auto` and a scroll listener moves the header by `--head-offset`.

## Styling

- Colors, fonts and shadows are CSS variables in [src/index.css](src/index.css); never hardcode colors. Dark mode follows `prefers-color-scheme`, so every new color needs a light and a dark value (unless it only points at another variable). `--chart-*` tones were checked with the dataviz palette validator.
- Fonts: Fredoka (`--font-heading`) and Nunito (`--font-body`). BEM class names prefixed with the component or view name.
- Colored elements read a custom property set inline: `--set-color` (`getSetColor`), `--method-color` (`--method-learn`/`-recall`/`-context`/`-exam`), `--course-color`. Tints use `color-mix()`; text on fills uses `--on-color`.
- Icons are single-color SVGs in `src/assets/icons/`, painted with a CSS `mask`. Popups are native `<dialog>`s (`showModal()`, `--overlay` blurred backdrop).
- Study set cards are fixed 264px squares (title 2 lines, description 3, "By" 1).

## Stack notes

- Plain JS/JSX, ES modules; `<App />` mounts in `StrictMode`, so effects run twice in dev. No React Compiler.
- oxlint: `react/rules-of-hooks` is an error; `react/only-export-components` warns, so keep non-component exports in separate modules.

## Code style

- Double quotes, and always end statements with semicolons.
- Write every function as an arrow function, components included.
