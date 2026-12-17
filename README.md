# Study App

A free study app for vocab lists and other study sets. No ads, nothing behind a paywall, and no login. Pick a study set, pick a way to review it, and start studying.

## Review methods

Each study set can be reviewed four ways:

- **Learn**: browse every word in a table with its part of speech and definition, plus roots, synonyms and antonyms when the set has them. A search box filters the table as you type, and the ⋮ menu hides or shows columns. Sets made of several lists also get a panel to show or hide each list.
- **Recall**: flashcards. Choose what to be tested on (definition, roots, synonyms and so on), flip each card, and rate yourself: Don't remember, Close or Remembered. Press Space or click to flip, and ← / ↓ / → to rate. Turn on "Type answers" to write each answer before flipping. Cards you miss come back later in the deck, and a results ring shows how you did at the end; "Show answers" lists every card with your rating, what you typed and the answer. Sets made of several lists first ask which lists to study, and the results break down each list, marking the weakest one to practice next.
- **Context**: a quiz of 5 to 50 questions mixing five types: is the word used correctly in a sentence, fill in the blank, synonyms and antonyms, roots and definitions. Some questions are multiple choice and some are typed. Typed answers that are close count as "close" rather than wrong. "Show answers" on the results lists every question with your answer and the correct one. Sets made of several lists first ask which lists to study.
- **Exam**: a full practice test in sections: matching definitions and parts of speech, roots, synonyms and antonyms, and a fill-in-the-blank story. Sections a set has no data for are left out. Submit it to get a score and a letter grade, with every wrong answer marked and corrected.

### Concept sets

Some sets (such as a science course's review) mix **concepts** with **vocab terms**, grouped into units. They work a little differently:

- **Learn** shows a Concepts table and a Vocab table, each with its own unit panel, and buttons to jump between them.
- **Recall** tests either Concepts (several questions written for each concept, 50 cards per session) or Vocab. A button ends the session early and shows the results.
- **Context** is all multiple choice and can include graphs, climographs, food webs, cell diagrams, atom models and 3D molecules you can turn, plus a periodic table to open on atom questions. Choose to be quizzed on concepts, vocab or both.
- **Exam** is 50 questions in one shuffled list: multiple choice, real-world vocab examples, drag and drop, sorting into groups and 1–3 free responses. Free responses get full credit automatically, and the results show how much of the score came from them.

## Getting started

You need [Node.js](https://nodejs.org/) installed.

```sh
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).

| Command           | What it does                              |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Start the dev server with hot reload      |
| `npm run build`   | Build for production into `dist/`         |
| `npm run preview` | Serve the production build locally        |
| `npm run lint`    | Lint the code with oxlint                 |

Alternatively, you can visit the [published website](https://jeffsstudyquizzes.vercel.app/).

## Adding a study set

Study sets are CSV files in `src/assets/studySets/indVocab/`, with this header:

```csv
Word,Part of Speech,Definition,Root / Prefix / Suffix / Etymology,Synonyms,Antonyms
Facetious,adjective,"joking or jesting, often inappropriately",,"kidding, tongue-in-cheek",serious
```

- Separate multiple synonyms or antonyms with commas, and wrap the cell in quotes.
- Separate multiple roots with semicolons, for example `gyne- = woman; -cracy = rule`.
- The file name (without `.csv`) is the set's slug.

Note that this is an example format, and may or may not be applicable to other formats.

A set that combines several lists goes in `src/assets/studySets/allVocab/` instead, with only `Word,Part of Speech,Definition`:

```csv
Word,Part of Speech,Definition
Vocabulary List 1,,
Degenerate,1. verb; 2. noun,1. To become worse; 2. Somebody immoral
```

- A divider row such as `Vocabulary List 1,,` starts a new list.
- For a word with several meanings, number both cells the same way (`1. ...; 2. ...`).

A concept set goes in `src/assets/studySets/bioMidterms/`, with `Type` set to `Concept` or `Vocabulary`:

```csv
Unit,Type,Number,Term,Definition
Ecology,Concept,1,Energy pyramids,Only about 10% of energy passes to the next trophic level
Ecology,Vocabulary,1,Producer,An organism that makes its own food
```

To show the set on the homepage, add an entry for it in `src/data/studySets.js` with a unique `id`, that slug, a title, a description, a `course` from `src/data/courses.js` and, optionally, `credits` (who made it, shown on its card). Set `disabled: true` to show it grayed out and unclickable, `past: true` to move it to the Past tab, or add a `note` to show a "Note" button on its card.

For a new course, add it to `src/data/courses.js` with a name and a color, and define that color as a `--course-…` variable in `src/index.css` for both light and dark mode.

Some features need extra content written for each set:

- **Context** sentence questions use example sentences from `src/data/contextSentences.js`. Words without sentences still get the other question types.
- **Exam** fill-in-the-blank stories come from `src/data/examStories.js`. Without stories, that section is left out.
- **Concept sets** need questions for each concept: Recall's in `src/data/conceptQuestions.js`, Context's in `src/data/bio/bioQuestions.js`, and the Exam's drag-and-drop, sorting and free-response questions in `src/data/bio/bioExamQuestions.js`.

Want a study set added but don't want to do it yourself? Ask Jeff, and have a Google Sheet or CSV file with the study data ready. Implementation is not guaranteed.

## Built with

- [React 19](https://react.dev/) and [Vite](https://vite.dev/)
- [React Router](https://reactrouter.com/) for pages
- [Redux Toolkit](https://redux-toolkit.js.org/) for the study set data
- [three.js](https://threejs.org/) for 3D molecule models
- [oxlint](https://oxc.rs/docs/guide/usage/linter) for linting

The app follows your device's light or dark mode setting.
