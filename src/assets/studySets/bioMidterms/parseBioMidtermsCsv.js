import { parseCsv } from "../indVocab/parseVocabCsv.js";

// Parses the review CSVs in this folder into study sets.
// Expected header: Unit,Type,Number,Term,Definition
// `Unit` (e.g. "Chemistry") becomes the word's `list`, so each unit works like
// a list in the multi-list views. `Type` is "Concept" or "Vocabulary", and
// `Number` is the term's number within its unit and type.

// Turns a review CSV into word objects shaped like parseVocabCsv's, with no
// part of speech and empty roots, synonyms and antonyms, plus the `list`
// (unit), `type` and `number` of each term.
export const parseBioMidtermsCsv = (text) => {
  const [, ...rows] = parseCsv(text);

  return rows.map(([unit = "", type = "", number = "", term = "", definition = ""]) => ({
    word: term.trim(),
    partOfSpeech: "",
    definition: definition.trim(),
    roots: [],
    synonyms: [],
    antonyms: [],
    list: unit.trim(),
    type: type.trim(),
    number: Number(number) || null,
  }));
};

// Every CSV in this folder, keyed by file name (e.g. "bioMidterms").
const csvFiles = import.meta.glob("./*.csv", { query: "?raw", import: "default", eager: true });

export const bioMidtermsSets = Object.fromEntries(
  Object.entries(csvFiles).map(([path, text]) => {
    const name = path.replace(/^\.\//, "").replace(/\.csv$/, "");
    return [name, { name, title: name.replace(/_/g, " "), words: parseBioMidtermsCsv(text) }];
  }),
);
