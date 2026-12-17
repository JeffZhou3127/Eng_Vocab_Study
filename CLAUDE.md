# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`eng-vocab-study` is a React 19 + Vite 8 app for studying vocab sets. [src/App.jsx](src/App.jsx) routes `/` → `Homepage`, `/learn`, `/recall`, `/context` and `/exam`.

**Typed sets:** a set whose words have a `type` (`Concept` / `Vocabulary`; today only Bio Midterms) takes its own branch in every view. `isTypedSet(words)` is in [src/utils/recallDeck.js](src/utils/recallDeck.js). Its Bio-specific content lives in [src/data/bio/](src/data/bio/) and [src/data/conceptQuestions.js](src/data/conceptQuestions.js), and a new concept needs its own questions in each.

### Study sets

- Metadata is in [src/data/studySets.js](src/data/studySets.js): `id`, `slug` (CSV file name and Redux key), `title`, `description`, `course` (from [src/data/courses.js](src/data/courses.js), each with a `--course-*` color), and optional `disabled`, `past`, `note` (the card's "Note ?" button, `SetNote`) and `credits` (`[{ name, roles, previewExclusive }]`).
  - `credits` fill the popup's `SetCredits` dropdown and the card's "✏️ By …" line, which skips `previewExclusive` names (`getCardContributors` / `joinNames` in [src/utils/credits.js](src/utils/credits.js)).
- `Homepage` renders a `StudySetCards` card per set. `disabled` cards are grayed out, unfocusable, and `?set=` won't open them.
- Homepage toolbar (all in `studySets/`, state resets on reload): `StudySetSearch` (`matchesStudySetQuery`), `CourseFilter` (class pills with ×, a + panel) and `SetTabs` (All / Active / Past / Coming Soon, from `getSetTab`), which sit on the dotted `.homepage__folder` panel as Chrome-style tabs.
  - `useToolbarLayout` measures the parts (via a temporary `--measure` class) and picks `homepage__bar--wide` / `--medium` / `--narrow`; the tabs always come last.
  - Pills never wrap: they shrink longest-first to equal widths. `maxPills` comes from media queries (2 below 1600px, 3 below 2000px, 4 below 2560px, else unlimited); extra classes become "…". In the narrow layout `CourseFilter` gets `addFirst`.
  - At ≤510px (`COMPACT_TABS_QUERY`) `SetTabs` gets `compact` (short labels, full-width row). `flush` and `.homepage__folder--square-start/-end` square the folder corner under a selected end tab.
- "Vocab Lists 1-6" has definitions and context sentences only. Every view hides what a set has no data for (Recall fields, Context types, Exam sections).

### Routes

All routes use query params. `/?set=<slug>&method=<method>` opens the review-method popup; its Study button goes to `/<method>?set=<slug>`, and each page's back button returns there.

On Recall and Context, a set with more than one `list` first opens `ListPicker` (in `common/`) with every list selected; closing it before picking goes back home, and "Change" reopens it. For typed sets it gets `kinds` / `listNoun` and counts concepts and terms per unit (`countTypedKinds`).

Recall and Context results have a "Show answers" button that swaps in `ResultsAnswers` (in `common/`, with "Back to results") holding a list of every card or question with the user's answer and the right one (`RecallAnswerList` / `ContextAnswerList`). The results stay mounted but `hidden` meanwhile, so going back doesn't replay them.

High scores shower confetti on the Recall, Context and Exam results (`celebrationThresholds` in [src/data/celebration.js](src/data/celebration.js): 100% remembered, 95% correct, 90% on the exam). `Confetti` (in `common/`) portals into the view's `<main>` and uses the icons in `src/assets/icons/confetti/<course id>/` (`getConfettiIcons` in [src/utils/confettiIcons.js](src/utils/confettiIcons.js)), falling back to `default/`, so a new course only needs a folder of SVGs.

- **Learn**: a `VocabTable` filtered by `VocabSearch` (`matchesVocabQuery` in [src/utils/vocabSearch.js](src/utils/vocabSearch.js), every term, case- and accent-insensitive). Multi-list sets get a sticky `ListToggles` panel (above the table below 900px).
  - Typed sets: two `learn__section`s, Concepts (with a description) then Vocab, each with its own `ListToggles` ("Units"). One search box filters both; "Jump to" buttons are passed as `VocabSearch` children.
- **Recall**: flashcards. Space or click flips; ratings ([src/data/recallRatings.js](src/data/recallRatings.js)) are Don't remember (←), Close (↓) and Remembered (→). `requeueCard` brings missed cards back later; results count each card's first rating.
  - A "Type answers" switch (off by default, kept in `localStorage` as `recall.typeAnswers`) adds an ungraded `TypedAnswer` box under the card, keyed per card; Enter flips and blurs it so the shortcuts work, and it turns read-only once flipped. The text from a card's first rating is kept in the session's `typed` map for Show answers.
  - A "Test on" picker offers the fields of [src/data/recallFields.js](src/data/recallFields.js) that some word has (`availableRecallFields`). Each field keeps its own session; Practice Again restarts only the current one.
  - `buildDeck` ([src/utils/recallDeck.js](src/utils/recallDeck.js)) shuffles, skips words with no answer, and reverses about half the cards on reversible fields. Roots mode makes one card per root across words. Multi-sense answers show as a numbered list.
  - Multi-list sets: `RecallResults` lists each list weakest first and marks "Practice next".
  - Typed sets: only the `typed` fields. Concepts (default) makes a card per question in `conceptQuestions.js` (10 per concept), capped by `deckSize` (50) and drawn evenly (`drawSpread`). Vocab tests definitions, reversible. An "End Flashcard Session" button shows results early.
- **Context**: a quiz of 5–50 questions (`questionCounts` in [src/data/contextQuiz.js](src/data/contextQuiz.js), a stepper by 5).
  - `buildQuestionPools` / `buildQuiz` ([src/utils/contextQuiz.js](src/utils/contextQuiz.js)) mix usage (Yes/No), fill in the blank, synonym/antonym, roots and definitions, rotating types and typing about half of the typeable ones.
  - `gradeResponse` ignores case, hyphens and quotes. A typed answer ≥ `CLOSE_SIMILARITY` (70%, Levenshtein) is "close".
  - Sentences are in [src/data/contextSentences.js](src/data/contextSentences.js) (Vocab Lists 1-6's in [contextSentencesLists1-6.js](src/data/contextSentencesLists1-6.js)) as `correct` / `incorrect` lists with the word in `[brackets]`. Multi-sense words write correct sentences as `{ sense, text }`. Words without sentences skip sentence questions.
  - Typed sets: `buildBioQuestionPools` ([src/utils/bioQuiz.js](src/utils/bioQuiz.js)), all multiple choice, in the `bioQuestionTypes` pools; a "Quiz on" row (Both / Concepts / Vocab) picks pools by `group`. Concept questions are in [src/data/bio/bioQuestions.js](src/data/bio/bioQuestions.js) (`{ q, a, w, why, visual }`), plus generated atom, isotope, cell and pyramid questions.
  - `BioVisual` (in `bio/`) draws a question's `visual`: `QuizChart` (no hover readout on purpose; climographs keep two axes), `FoodWeb`, `EnergyPyramid`, `CellDiagram`, `PhScale`, `AtomModel` and `MoleculeModel` (three.js, lazy-loaded; colors read from CSS variables and re-read on color-scheme change). `periodicTable: true` adds the `PeriodicTable` button.
- **Exam**: `ExamForm` with numbered `ExamSection`s, leaving out ones the set can't fill: Matching (`buildMatchingRows`, raw `partOfSpeech` cell), Roots (`ROOTS_QUESTION_COUNT`, close counts), Synonyms/antonyms (`RELATED_QUESTION_COUNT`, only unambiguous terms) and Story (from [src/data/examStories.js](src/data/examStories.js); every word once in `[brackets]`, derived forms as `[form|word]`).
  - `gradeExam` ([src/utils/examGrade.js](src/utils/examGrade.js)): 1 point per question, 0.5 for part of speech; `letterGrade` uses `gradeScale` in [src/data/exam.js](src/data/exam.js). `Exam` keys the form on an attempt counter so "Take a new exam" remounts it.
  - Typed sets: `BioExamForm`, one shuffled list of 50 from `buildBioExam` ([src/utils/bioExam.js](src/utils/bioExam.js), sizes in `BIO_EXAM`): multiple choice (no 3D molecules), applied vocab, drag and drop, sorting and 1–3 free responses. No vocab definitions. Drag, sort and free-response content is in [src/data/bio/bioExamQuestions.js](src/data/bio/bioExamQuestions.js). `BioExamBoard` drags with pointer events (`touch-action: none`) or click-to-place. `gradeBioExam` gives partial credit per card and full `BIO_POINTS.freeResponse` to every free response; `ExamResults` shows the free-response share, the score without it and the peer-review note.

## Commands

`npm run dev`, `npm run build` (to `dist/`), `npm run preview`, `npm run lint` (oxlint, [.oxlintrc.json](.oxlintrc.json)). No test runner; use Vitest if tests are needed.

## Project structure

- `src/views/<View>/` and `src/components/<feature>/<Component>/`: `Name.jsx` + `Name.css`, the `.jsx` importing its CSS. Feature folders: `common/`, `studySets/`, `reviewMethods/`, `vocab/`, `recall/`, `context/`, `exam/`, `bio/`.
- `src/data/`: static data. `src/utils/`: builders and grading.
- `src/store/`: Redux Toolkit. `vocabSlice` keeps sets in `state.vocab.sets` by CSV name; read with `selectVocabSets` / `selectVocabSet(name)`.
- CSVs (each folder's parser globs its `.csv` files, so a new file adds a set):
  - `src/assets/studySets/indVocab/` ([parseVocabCsv.js](src/assets/studySets/indVocab/parseVocabCsv.js)): `Word,Part of Speech,Definition,Root / Prefix / Suffix / Etymology,Synonyms,Antonyms`. Synonyms/antonyms split on commas, roots on semicolons.
  - `src/assets/studySets/allVocab/` ([parseAllVocabCsv.js](src/assets/studySets/allVocab/parseAllVocabCsv.js)): `Word,Part of Speech,Definition` with divider rows (`Vocabulary List 1,,`) setting `list`. Cells starting `1.` split into `senses`.
  - `src/assets/studySets/bioMidterms/` ([parseBioMidtermsCsv.js](src/assets/studySets/bioMidterms/parseBioMidtermsCsv.js)): `Unit,Type,Number,Term,Definition`; `Term` → `word`, `Unit` → `list`, keeps `type` and `number`.
- `VocabTable`: one `<tbody>` per word (a row per sense), a heading row when `list` changes, and empty columns dropped.
  - The ⋮ (`ColumnMenu`) hides columns. It sits in `.vocab-table__menu`, a sticky strip laid over the header (height `--head-height`; the frame below takes the negative margin so the strip unsticks with the header).
  - Sticky header: `.vocab-table__cover` sticks at the top and the header row at `top: 26px`, which works because `.vocab-table__frame` uses `overflow-x: clip`. When the table overflows, `vocab-table--scroll` switches to `overflow-x: auto`, and a scroll listener moves the header cells by `--head-offset` instead.

## Styling

- Colors, fonts and shadows are CSS variables in [src/index.css](src/index.css); never hardcode colors. Dark mode follows `prefers-color-scheme`, so every new color needs a light and a dark value (a variable that only points at another follows it). `--chart-*` tones were checked with the dataviz palette validator.
- Fonts: Fredoka (`--font-heading`) and Nunito (`--font-body`).
- BEM class names prefixed with the component or view name.
- Colored elements read a custom property set inline: `--set-color` (`getSetColor`), `--method-color` (`--method-learn`/`-recall`/`-context`/`-exam`), `--course-color`. Tints use `color-mix()`; text on fills uses `--on-color`.
- Icons are single-color SVGs in `src/assets/icons/`, painted with a CSS `mask`.
- Popups are native `<dialog>`s opened with `showModal()`, with an `--overlay` blurred backdrop.
- Study set cards are fixed 264px squares (title 2 lines, description 3, "By" 1).

## Stack notes

- Plain JS/JSX, ES modules; `<App />` mounts in `StrictMode`, so effects run twice in dev. No React Compiler.
- oxlint: `react/rules-of-hooks` is an error; `react/only-export-components` warns, so keep non-component exports in separate modules.

## Code style

- Double quotes, and always end statements with semicolons.
- Write every function as an arrow function, components included.
