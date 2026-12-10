# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`eng-vocab-study` is a React 19 + Vite 8 app (scaffolded from the `create-vite` React JS template) for studying vocab sets. [src/App.jsx](src/App.jsx) routes `/` → `Homepage`, `/learn`, `/recall`, `/context` and `/exam`.

### Study sets

- Metadata lives in [src/data/studySets.js](src/data/studySets.js) (`id`, `slug`, `title`, `description`, `author`, `course`, optional `disabled`). `slug` is both the CSV file name and the set's key in Redux.
- `course` is an entry of `courses` in [src/data/courses.js](src/data/courses.js), a `{ name, color }` object. Each course's `color` is its own `--course-*` variable in `index.css` (light and dark), independent of the set color.
- `Homepage` renders a `StudySetCards` card per set. A `disabled` card is grayed out, can't be clicked or focused, and `?set=` for it doesn't open the popup. After the sets, `Homepage` also renders a hardcoded disabled "Bio Midterms" placeholder card (no author, not in `studySets.js`). `StudySetCards` always shows `course` and shows the author line only when `author` is given.
- "Vocab Lists 1-6" (`Vocab_Lists_1-6`) matches [allVocab/Vocab_Lists_1-6.csv](src/assets/studySets/allVocab/Vocab_Lists_1-6.csv). It has definitions only (no roots, synonyms, antonyms, sentences or stories).

### Routes

All routes use query params. `/?set=<slug>&method=<method>` opens the review-method popup, with `method` (optional) preselected; closing the popup clears the query. The popup's Study button goes to the chosen method's page (`/<method>?set=<slug>`), and each page's back button returns to `/?set=<slug>&method=<method>`.

- **Learn** (`/learn`): the set's words in a `VocabTable`, with a `VocabSearch` box above it that filters the table as the user types. `matchesVocabQuery` in [src/utils/vocabSearch.js](src/utils/vocabSearch.js) matches every space-separated term (case- and accent-insensitive) against the word, parts of speech, definitions, roots, synonyms and antonyms. Filtered rows keep their original numbers and the columns don't change (`VocabTable` takes a `filter` predicate for this).
  - A set with more than one `list` also gets `ListToggles` (in `vocab/`): a sticky panel right of the table, not a popup, with a button per list that shows or hides its words right away, plus Show all / Hide all. It moves above the table below 900px wide.
- **Recall** (`/recall`): flashcards.
  - A "Test on" picker chooses the field from [src/data/recallFields.js](src/data/recallFields.js) (default `definition`). It only offers fields some word has (`availableRecallFields`), so Vocab Lists 1-6 gets Part of speech and Definition only. Space or a click flips the card.
  - A set whose words come from more than one `list` first opens `ListPicker` (in `common/`), a popup with every list selected. The user toggles lists and presses Continue; closing it goes back to the study sets. The toolbar's "Change" button reopens it, and confirming restarts every field on the picked lists.
  - A word with several `senses` shows its answer as a numbered list (`parts` on the card).
  - For such sets, `RecallResults` also lists each studied list under the ring, weakest first (lowest share remembered), with a rating bar and counts. The weakest list (or lists, if tied) is marked "Practice next" unless all its cards were remembered.
  - `buildDeck` in [src/utils/recallDeck.js](src/utils/recallDeck.js):
    - always shuffles the deck and skips words with no answer for the field;
    - reverses about half the cards on reversible fields;
    - in Roots mode makes one card per root, merged across words: `name = meaning` entries test the meaning, `from <word>` entries test the vocab word, and other entries are skipped.
  - Ratings come from [src/data/recallRatings.js](src/data/recallRatings.js): Don't remember (←), Close and Remembered (→), colored by the `--rating-*` variables. They're disabled until the card is flipped.
  - `requeueCard` puts Don't remember and Close cards back at a random later spot. Results count only each card's first rating.
  - Each "Test on" field keeps its own session while the page is open. Practice Again restarts only the current field.
- **Context** (`/context`): a quiz of a chosen length (from [src/data/contextQuiz.js](src/data/contextQuiz.js)). The length is picked with a stepper: the number in the middle, with arrows that step through the lengths by 5. An arrow is disabled when there is no shorter (or longer) length the set can fill. 5 is always allowed; a set with fewer questions uses them all.
  - A set with more than one `list` first opens the same `ListPicker` as Recall; closing it before picking goes back to the study sets. The questions use only the picked lists' words, and the setup card's "Change" button reopens the picker.
  - `buildQuestionPools` / `buildQuiz` in [src/utils/contextQuiz.js](src/utils/contextQuiz.js) use five question types: usage (Yes/No), fill in the blank, synonym/antonym, roots and definitions. Each type aims for ~100+ distinct questions per set.
  - `buildQuiz` rotates through the types and prefers words not asked yet. Typeable questions are typed about half the time.
  - `gradeResponse` ignores case, hyphens and quotes.
    - A typed answer that is at least `CLOSE_SIMILARITY` (70%, Levenshtein) alike counts as "close": it passes but is tracked separately.
    - Picked options must match exactly.
  - Example sentences live in [src/data/contextSentences.js](src/data/contextSentences.js), per set and word, as `correct` / `incorrect` lists with the word in `[brackets]` (about 7 correct and 6 incorrect each).
    - Correct sentences must use the word's exact spelling.
    - Words without sentences skip all sentence-based questions, so a new set needs sentences.
    - Vocab Lists 1-6's sentences are in [src/data/contextSentencesLists1-6.js](src/data/contextSentencesLists1-6.js). Its List 5 words reuse Vocab List 5's sentences.
    - A word with several `senses` writes each correct sentence as `{ sense, text }` (numbered as in the CSV). Definition questions are asked per sense, and in-sentence ones offer the word's other senses as wrong options.
  - The setup note lists only the question types the set has. Vocab Lists 1-6 has no synonym or root questions.
- **Exam** (`/exam`): one form, split into `ExamSection`s. Sections a set can't fill are left out, and the rest are renumbered.
  1. **Matching** (`ExamMatching`, `buildMatchingRows` in [src/utils/examMatching.js](src/utils/examMatching.js)): each row has a Word `Combobox` and a Part of speech `<select>`. The options are the list in [src/data/exam.js](src/data/exam.js) plus any part of speech the set uses.
  2. **Roots** (`ExamRoots`, `buildRootQuestions` in [src/utils/examRoots.js](src/utils/examRoots.js)): up to `ROOTS_QUESTION_COUNT` typed questions, root → meaning or the reverse. A close answer (`CLOSE_SIMILARITY`) counts as correct.
  3. **Synonyms/antonyms** (`ExamRelated`, `buildRelatedQuestions` in [src/utils/examRelated.js](src/utils/examRelated.js)): up to `RELATED_QUESTION_COUNT` rows. It only uses terms listed under a single word, so each answer is unambiguous.
  4. **Story** (`ExamStory`, `buildStory` in [src/utils/examStory.js](src/utils/examStory.js)): one random story from [src/data/examStories.js](src/data/examStories.js).
     - A set has about 25 stories, and each story uses every vocab word exactly once in `[brackets]`.
     - A derived form is written `[foreordained|foreordain]`: the form, then the CSV spelling.
     - The answer for each blank is the form the story uses, and the word bank is that story's forms. A set without stories has no Story section.
  - Vocab Lists 1-6 gets only the Matching section. Matching uses the raw `partOfSpeech` cell, so a multi-sense word's answer is e.g. `1. verb; 2. noun`.
  - Grading:
    - `ExamForm` holds the answers. `Exam` keys `ExamForm` on an attempt counter, so "Take a new exam" remounts it with fresh questions.
    - Enter doesn't submit the form.
    - `gradeExam` in [src/utils/examGrade.js](src/utils/examGrade.js) gives every question 1 point, except part of speech, which is 0.5 (`POINTS`). Blank answers are wrong.
    - `letterGrade` maps the percentage through `gradeScale` (in `exam.js`) to a letter grade (A+ ≥97 … D- ≥60, else F).
    - After submitting, fields are marked right or wrong (`ExamMark`), and `ExamResults` shows the grade.

The template stylesheets ([src/App.css](src/App.css), [src/index.css](src/index.css)) are disposable.

## Commands

- `npm run dev`: start the Vite dev server
- `npm run build`: production build to `dist/`
- `npm run preview`: serve the build in `dist/`
- `npm run lint`: run oxlint (config in [.oxlintrc.json](.oxlintrc.json))

No test runner is set up. If tests are needed, use Vitest (not installed).

## Project structure

- `src/views/<View>/`: one page per route, as `View.jsx` + `View.css`.
- `src/components/<feature>/<Component>/`: `Component.jsx` + `Component.css`, and the `.jsx` imports its own `.css`. The feature folders are camelCase: `common/`, `studySets/`, `reviewMethods/`, `vocab/`, `recall/`, `context/`, `exam/`.
- `src/data/`: static app data modules.
- `src/utils/`: question and deck builders and grading.
- `src/store/`: the Redux Toolkit store. `vocabSlice` holds the vocab sets as `state.vocab.sets`, keyed by CSV file name. Read them with `selectVocabSets` / `selectVocabSet(name)`.
- `src/assets/studySets/indVocab/`: one UTF-8 CSV per set, with the header `Word,Part of Speech,Definition,Root / Prefix / Suffix / Etymology,Synonyms,Antonyms`.
  - [parseVocabCsv.js](src/assets/studySets/indVocab/parseVocabCsv.js) globs every `.csv` here, so a new CSV adds a set automatically. Each row becomes `{ word, partOfSpeech, definition, roots[], synonyms[], antonyms[] }`.
  - Synonyms and antonyms are split on commas, and roots on semicolons (`gyne- = woman; -cracy = rule`). The other columns are never split.
- `src/assets/studySets/allVocab/`: combined sets that span several lists. Their CSVs have only `Word,Part of Speech,Definition`, with divider rows such as `Vocabulary List 1,,`.
  - [parseAllVocabCsv.js](src/assets/studySets/allVocab/parseAllVocabCsv.js) globs every `.csv` here, reusing `parseCsv`. Each row becomes the same shape as above (empty `roots`, `synonyms`, `antonyms`) plus `list`, the name of the divider it falls under, and `senses`.
  - A word with several meanings numbers both cells (`1. verb; 2. noun` / `1. To become worse; 2. Somebody immoral`). `senses` pairs them up as `[{ partOfSpeech, definition }]`. Only cells starting with `1.` are split, so a plain `;` in a definition is kept. `partOfSpeech` and `definition` keep the raw cell for the other views.
  - `vocabSlice` merges these sets with the `indVocab/` ones.
- `VocabTable` has a Part of speech column next to Word. Each word is its own `<tbody>` with one row per sense (its `senses`, or one row built from `partOfSpeech` / `definition`), and the other cells span those rows. It leaves out the Roots, Synonyms and Antonyms columns when no word has them, and adds a heading row whenever `list` changes.
  - A ⋮ button at the right end of the header opens `ColumnMenu` (in `vocab/`), a panel of checkboxes that hide or show each column except # and Word. The choice lives in `VocabTable` state and resets when the page reloads. The panel sits inside the last header cell, so it sticks with the header and overlaps the rows. With Definition hidden, an empty `vocab-table__filler` column at the end takes the spare width (and holds the ⋮), so the shown columns stay next to Word.
  - While scrolling, `.vocab-table__cover` sticks to the top of the page. It's 16px of page background (level with the Learn view's list panel) over the accent bar, so rows vanish under it. The header row sticks just below it (`top: 26px`).
    - The cover repeats the page grid (`--page-grid`) with `background-attachment: fixed`, and the body's background is fixed too so the two line up.
    - Sticking only works because `.vocab-table__frame` uses `overflow-x: clip`, which isn't a scroll container. A container query switches it to `overflow-x: auto` only when the 900px-wide table doesn't fit, and then nothing sticks.

## Styling

- Theme colors, fonts and shadows are CSS variables on `:root` in [src/index.css](src/index.css), so don't hardcode colors.
- Dark mode follows `prefers-color-scheme` (there is no toggle), so every new color needs both a light and a dark value.
- Fonts: Fredoka (`--font-heading`) and Nunito (`--font-body`), from Google Fonts in [index.html](index.html).
- Class names follow BEM, prefixed with the component or view name (e.g. `study-set-card__title`).
- Colored elements read a custom property set through inline `style`:
  - `--set-color` comes from `getSetColor(id)` in [src/utils/setColor.js](src/utils/setColor.js) (`--set-color-0`…`9`).
  - `--method-color` uses `--method-learn`/`-recall`/`-context`/`-exam`. Each mode's accents use it, Learn's `vocab/` components and the Exam section tables included (`--set-color` is their fallback).
  - Tints use `color-mix()`, and text on colored fills uses `--on-color`.
- Icons are single-color SVGs in `src/assets/icons/`, imported as URLs and painted with a CSS `mask` plus `background-color` (see `ReviewMethodCard`).
- Popups are a native `<dialog>` opened with `showModal()`, with `::backdrop` using `--overlay` and a blur (see `ReviewMethodModal`).
- `StudySetCards` cards are fixed 264px squares, with the title clamped to 2 lines, the description to 3 and the author to 1. Under the title, a pill tinted with the course's color (`--course-color`, set inline) shows the course name (the class the set is for).

## Stack notes

- Plain JS/JSX, ES modules. [index.html](index.html) loads [src/index.jsx](src/index.jsx), which mounts `<App />` in `StrictMode`, so effects run twice in dev.
- Lint with **oxlint** (plugins `react` and `oxc`).
  - `react/rules-of-hooks` is an error.
  - `react/only-export-components` is a warning, so put non-component exports in separate modules.
- The React Compiler is not enabled.

## Code style

- Use double quotes and always end statements with semicolons. Nothing enforces this, so follow it by hand.
- Write every function as an arrow function, components included.
