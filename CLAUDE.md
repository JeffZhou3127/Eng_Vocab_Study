# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`eng-vocab-study` is a React 19 + Vite 8 app for studying vocab sets. [src/App.jsx](src/App.jsx) routes `/` → `Homepage`, `/learn`, `/recall`, `/context` and `/exam`.

### Study sets

- Metadata lives in [src/data/studySets.js](src/data/studySets.js): `id`, `slug` (both the CSV file name and the set's key in Redux), `title`, `description`, `course`, optional `disabled`, optional `past` and optional `credits` (`[{ name, roles, previewExclusive }]`). `credits` shows in the review-method popup's bottom-left `SetCredits` (in `studySets/`): a native `<details>` "Credits" dropdown, closed by default, listing each **name** with its roles joined by " & ", contributors comma-separated. The card's "✏️ By …" line names everyone not `previewExclusive` (`getCardContributors` / `joinNames` in [src/utils/credits.js](src/utils/credits.js): "A", "A and B", "A, B and C"), cut with an ellipsis when too long. Below 480px the popup's Study button goes full width above it. `course` is a `{ id, name, color }` entry of [src/data/courses.js](src/data/courses.js) (`courseList` lists them all), and each `color` is its own `--course-*` variable in `index.css`.
- `Homepage` renders a `StudySetCards` card per set in `studySets.js`.
  - Above the cards: a `StudySetSearch` box on the left (`matchesStudySetQuery` in [src/utils/studySetSearch.js](src/utils/studySetSearch.js): title, description, card-credited names, course), and on the right `CourseFilter` (a pill per shown class with an × to hide it, then a + opening a panel with a class search and checkboxes; all shown by default) and `SetTabs` (All Sets, the default / Active Sets / Past Sets / Coming Soon; `getSetTab` in `Homepage` puts `disabled` sets under Coming Soon, `past` ones under Past, the rest under Active). All three are in `studySets/` and their state resets on reload. The tabs are browser-style (like Chrome's) on a borderless, dotted `.homepage__folder` panel (`--folder-*` colors) that holds the cards: the selected tab is the panel's color and flares into it at the bottom (radial-gradient `::before`/`::after`), the others are see-through with `set-tabs__divider`s, hidden beside the selected or hovered tab via `:has()`. The toolbar has three layouts (`homepage__bar--wide`/`--medium`/`--narrow`), picked by `useToolbarLayout` in `Homepage` from what fits: it briefly applies `--measure` (search at 220px, pills on one line) to read each part's natural width, and reruns on resize, font load and pill changes. Wide is search | filter | tabs; medium puts the search on top and the tabs left of the (right-aligned) filter; narrow stacks search, filter, tabs. The tabs are always last so they stay on the panel. The pills never wrap: each is `flex: 1 1 0` capped at `max-width: max-content`, so when space runs out the longest shortens first (ellipsis) until all are equal. `CourseFilter`'s `maxPills` (from media queries in `Homepage`: 2 below 1600px, 3 below 2000px, 4 below 2560px, else no limit) caps how many show; extra classes become a "…" item in the same row. In the narrow layout (filter on its own row above the tabs), `CourseFilter` gets `addFirst`: the + moves before the pills, the filter is left-aligned and its panel opens from the left (it nudges itself back inside the window if it would overflow). At a screen width of 510px or less (`COMPACT_TABS_QUERY`, a fixed media query read with `useMediaQuery`, not measured), `SetTabs` gets `compact`: each tab shows its `shortLabel` (All, Active, Past, Upcoming), the tabs stretch across their own row (layout forced to narrow), and the text keeps its size. `SetTabs`' `flush` (`end` on wide, `start` otherwise, `both` when compact) drops the strip's side padding and the selected end tab's flare there, and `.homepage__folder--square-start`/`--square-end` square the matching top corner only while that end tab is selected, so it runs straight down the folder's edge (an unselected end tab leaves the corner rounded). A `disabled` card is grayed out, can't be clicked or focused, and `?set=` for it doesn't open the popup. The "By" line shows only when some contributor isn't `previewExclusive`.
- "Vocab Lists 1-6" (`Vocab_Lists_1-6`, [allVocab/Vocab_Lists_1-6.csv](src/assets/studySets/allVocab/Vocab_Lists_1-6.csv)) has definitions only: no roots, synonyms, antonyms or stories, though it has context sentences. Every view hides what a set has no data for (Recall fields, Context types, Exam sections), so this set gets Part of speech and Definition in Recall, no synonym or root questions in Context, and only Matching in Exam.

### Routes

All routes use query params. `/?set=<slug>&method=<method>` opens the review-method popup with `method` (optional) preselected; closing it clears the query. Its Study button goes to `/<method>?set=<slug>`, and each page's back button returns to `/?set=<slug>&method=<method>`.

On Recall and Context, a set with more than one `list` first opens `ListPicker` (in `common/`), a popup with every list selected. Continue confirms the lists; closing it before picking goes back to the study sets. A "Change" button reopens it.

- **Learn** (`/learn`): the words in a `VocabTable`, filtered by a `VocabSearch` box as the user types. `matchesVocabQuery` ([src/utils/vocabSearch.js](src/utils/vocabSearch.js)) matches every space-separated term, case- and accent-insensitive, against the word, parts of speech, definitions, roots, synonyms and antonyms. Filtered rows keep their numbers and columns (`VocabTable` takes a `filter` predicate).
  - A multi-list set also gets `ListToggles` (in `vocab/`): a sticky panel right of the table (above it below 900px) with a show/hide button per list, plus Show all / Hide all.
  - A set whose words have a `type` (Bio Midterms) gets two `learn__section`s, Vocab (`Vocabulary` rows, Word column headed Term) then Concepts (`Concept` rows, headed Concept / Description), each with its own `ListToggles` titled Units and its own hidden lists; the one search box filters both (with Bio-specific placeholder and count text via `VocabSearch`'s `placeholder` / `label` / `noun`), and "Jump to" buttons right after the box (passed as `VocabSearch` children) scroll to each table. `VocabTable` drops Part of speech when no word has one.
- **Recall** (`/recall`): flashcards. Space or a click flips the card.
  - A "Test on" picker chooses a field from [src/data/recallFields.js](src/data/recallFields.js) (default `definition`), offering only fields some word has (`availableRecallFields`). Each field keeps its own session while the page is open; Practice Again restarts only the current one, and confirming `ListPicker` restarts them all.
  - A word with several `senses` shows its answer as a numbered list (`parts` on the card).
  - `buildDeck` ([src/utils/recallDeck.js](src/utils/recallDeck.js)) shuffles, skips words with no answer for the field, and reverses about half the cards on reversible fields. In Roots mode it makes one card per root, merged across words: `name = meaning` tests the meaning, `from <word>` tests the vocab word, and other entries are skipped.
  - Ratings ([src/data/recallRatings.js](src/data/recallRatings.js)): Don't remember (←), Close and Remembered (→), colored by `--rating-*`, disabled until the card is flipped. `requeueCard` puts Don't remember and Close cards back at a random later spot. Results count only each card's first rating.
  - For multi-list sets, `RecallResults` lists each studied list under the ring, weakest first (lowest share remembered), with a rating bar and counts. The weakest list(s) are marked "Practice next" unless all their cards were remembered.
- **Context** (`/context`): a quiz whose length ([src/data/contextQuiz.js](src/data/contextQuiz.js)) is picked with a stepper that steps by 5. An arrow is disabled when no shorter (longer) length can be filled. 5 is always allowed; a set with fewer questions uses them all. Questions use only the picked lists' words.
  - `buildQuestionPools` / `buildQuiz` ([src/utils/contextQuiz.js](src/utils/contextQuiz.js)) use five types: usage (Yes/No), fill in the blank, synonym/antonym, roots and definitions, aiming for ~100+ distinct questions per type per set. `buildQuiz` rotates types, prefers words not asked yet, and makes typeable questions typed about half the time. The setup note lists only the types the set has.
  - `gradeResponse` ignores case, hyphens and quotes. Picked options must match exactly. A typed answer at least `CLOSE_SIMILARITY` (70%, Levenshtein) alike is "close": it passes but is tracked separately.
  - Sentences live in [src/data/contextSentences.js](src/data/contextSentences.js) per set and word, as `correct` / `incorrect` lists (about 7 and 6) with the word in `[brackets]`. Correct sentences use the word's exact spelling. Words without sentences skip all sentence-based questions, so a new set needs them.
    - Vocab Lists 1-6's are in [src/data/contextSentencesLists1-6.js](src/data/contextSentencesLists1-6.js); its List 5 words reuse Vocab List 5's.
    - A multi-sense word writes each correct sentence as `{ sense, text }` (numbered as in the CSV). Definition questions are asked per sense, and in-sentence ones offer the other senses as wrong options.
- **Exam** (`/exam`): one form of `ExamSection`s; sections a set can't fill are left out and the rest renumbered.
  1. **Matching** (`ExamMatching`, `buildMatchingRows` in [src/utils/examMatching.js](src/utils/examMatching.js)): a Word `Combobox` and a Part of speech `<select>` per row, with options from [src/data/exam.js](src/data/exam.js) plus any part of speech the set uses. It uses the raw `partOfSpeech` cell, so a multi-sense answer is e.g. `1. verb; 2. noun`.
  2. **Roots** (`ExamRoots`, `buildRootQuestions` in [src/utils/examRoots.js](src/utils/examRoots.js)): up to `ROOTS_QUESTION_COUNT` typed questions, root → meaning or the reverse. Close answers (`CLOSE_SIMILARITY`) count as correct.
  3. **Synonyms/antonyms** (`ExamRelated`, `buildRelatedQuestions` in [src/utils/examRelated.js](src/utils/examRelated.js)): up to `RELATED_QUESTION_COUNT` rows, using only terms listed under a single word so each answer is unambiguous.
  4. **Story** (`ExamStory`, `buildStory` in [src/utils/examStory.js](src/utils/examStory.js)): one random story from [src/data/examStories.js](src/data/examStories.js). A set has about 25 stories, each using every vocab word exactly once in `[brackets]`; a derived form is written `[foreordained|foreordain]` (form, then CSV spelling). Each blank's answer is the story's form, and the word bank is that story's forms.
  - Grading: `ExamForm` holds the answers, and `Exam` keys it on an attempt counter so "Take a new exam" remounts it with fresh questions. Enter doesn't submit. `gradeExam` ([src/utils/examGrade.js](src/utils/examGrade.js)) gives 1 point per question, 0.5 for part of speech (`POINTS`); blanks are wrong. `letterGrade` maps the percentage through `gradeScale` (in `exam.js`): A+ ≥97 … D- ≥60, else F. After submitting, `ExamMark` marks each field and `ExamResults` shows the grade.

## Commands

`npm run dev` (Vite dev server), `npm run build` (to `dist/`), `npm run preview` (serve `dist/`), `npm run lint` (oxlint, config in [.oxlintrc.json](.oxlintrc.json)). No test runner is set up; if tests are needed, use Vitest (not installed).

## Project structure

- `src/views/<View>/`: one page per route, as `View.jsx` + `View.css`.
- `src/components/<feature>/<Component>/`: `Component.jsx` + `Component.css`, the `.jsx` importing its own `.css`. Feature folders are camelCase: `common/`, `studySets/`, `reviewMethods/`, `vocab/`, `recall/`, `context/`, `exam/`.
- `src/data/`: static app data. `src/utils/`: question and deck builders and grading.
- `src/store/`: Redux Toolkit. `vocabSlice` holds the sets as `state.vocab.sets`, keyed by CSV file name, merging both CSV folders below. Read them with `selectVocabSets` / `selectVocabSet(name)`.
- `src/assets/studySets/indVocab/`: one UTF-8 CSV per set (`Word,Part of Speech,Definition,Root / Prefix / Suffix / Etymology,Synonyms,Antonyms`). [parseVocabCsv.js](src/assets/studySets/indVocab/parseVocabCsv.js) globs every `.csv`, so a new CSV adds a set. Rows become `{ word, partOfSpeech, definition, roots[], synonyms[], antonyms[] }`; synonyms and antonyms split on commas, roots on semicolons (`gyne- = woman; -cracy = rule`), other columns never.
- `src/assets/studySets/allVocab/`: multi-list sets with only `Word,Part of Speech,Definition` and divider rows such as `Vocabulary List 1,,`. [parseAllVocabCsv.js](src/assets/studySets/allVocab/parseAllVocabCsv.js) reuses `parseCsv` and adds `list` (the divider above the row) and `senses`.
  - A multi-meaning word numbers both cells (`1. verb; 2. noun` / `1. To become worse; 2. Somebody immoral`), and `senses` pairs them as `[{ partOfSpeech, definition }]`. Only cells starting with `1.` are split, so a plain `;` is kept. `partOfSpeech` and `definition` keep the raw cell.
- `src/assets/studySets/bioMidterms/`: review CSVs (`Unit,Type,Number,Term,Definition`). [parseBioMidtermsCsv.js](src/assets/studySets/bioMidterms/parseBioMidtermsCsv.js) reuses `parseCsv`; `Term` becomes `word`, `Unit` becomes `list`, and it keeps `type` (Concept / Vocabulary) and `number`, with an empty `partOfSpeech` and empty roots, synonyms and antonyms.
- `VocabTable`: a Part of speech column next to Word. Each word is its own `<tbody>` with one row per sense, the other cells spanning them. It drops the Roots, Synonyms and Antonyms columns when no word has them, and adds a heading row whenever `list` changes.
  - The ⋮ at the header's right end opens `ColumnMenu` (in `vocab/`): checkboxes hiding any column but # and Word, kept in `VocabTable` state (reset on reload). It sits in `.vocab-table__menu`, a strip outside the frame laid over the header (its height is `--head-height`, set by `VocabTable`) that sticks like the header, so the ⋮ stays at the right end while the headings scroll sideways under it. With Definition hidden, an empty `vocab-table__filler` column takes the spare width.
  - Sticky header: `.vocab-table__cover` (16px of page background over the accent bar, level with the Learn list panel) sticks to the top and the header row sticks below it (`top: 26px`). The cover repeats `--page-grid` with `background-attachment: fixed`, as does the body, so they line up. This works only because `.vocab-table__frame` uses `overflow-x: clip` (not a scroll container); when the table is wider than the frame (it has no fixed minimum; the cells' min-widths and unwrapped words set it), `VocabTable` adds `vocab-table--scroll`, switching it to `overflow-x: auto`. The frame then captures sticky, so the header cells go `position: relative` and a scroll listener in `VocabTable` moves them down by `--head-offset` to sit under the (still sticky) cover.

## Styling

- Theme colors, fonts and shadows are CSS variables on `:root` in [src/index.css](src/index.css); don't hardcode colors.
- Dark mode follows `prefers-color-scheme` (no toggle), so every new color needs a light and a dark value.
- Fonts: Fredoka (`--font-heading`) and Nunito (`--font-body`), from Google Fonts in [index.html](index.html).
- BEM class names prefixed with the component or view name (e.g. `study-set-card__title`).
- Colored elements read a custom property set via inline `style`:
  - `--set-color` from `getSetColor(id)` in [src/utils/setColor.js](src/utils/setColor.js) (`--set-color-0`…`9`).
  - `--method-color` from `--method-learn`/`-recall`/`-context`/`-exam`, used by each mode's accents, including Learn's `vocab/` components and the Exam section tables (`--set-color` is their fallback).
  - `--course-color` from the course's `color`, tinting the course pill.
  - Tints use `color-mix()`; text on colored fills uses `--on-color`.
- Icons are single-color SVGs in `src/assets/icons/`, imported as URLs and painted with a CSS `mask` plus `background-color` (see `ReviewMethodCard`).
- Popups are a native `<dialog>` opened with `showModal()`, with a `::backdrop` of `--overlay` and a blur (see `ReviewMethodModal`).
- `StudySetCards` cards are fixed 264px squares: title clamped to 2 lines, description to 3, the "By" line to 1, with the course pill under the title.

## Stack notes

- Plain JS/JSX, ES modules. [index.html](index.html) loads [src/index.jsx](src/index.jsx), which mounts `<App />` in `StrictMode`, so effects run twice in dev.
- oxlint (plugins `react`, `oxc`): `react/rules-of-hooks` is an error; `react/only-export-components` is a warning, so put non-component exports in separate modules.
- The React Compiler is not enabled.

## Code style

- Double quotes, and always end statements with semicolons (not enforced; follow by hand).
- Write every function as an arrow function, components included.
