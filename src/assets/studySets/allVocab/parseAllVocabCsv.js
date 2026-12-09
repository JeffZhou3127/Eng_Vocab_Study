import { parseCsv } from "../indVocab/parseVocabCsv.js";

// Parses the combined vocab CSVs in this folder into study sets.
// Expected header: Word,Part of Speech,Definition
// Divider rows (e.g. "Vocabulary List 1,,") start a new list: every word after
// one gets that list's name in `list`, until the next divider.

const DIVIDER = /^vocabulary list\b/i;

const isDivider = ([word = "", partOfSpeech = "", definition = ""]) =>
  DIVIDER.test(word.trim()) && partOfSpeech.trim() === "" && definition.trim() === "";

// Splits a numbered cell ("1. verb; 2. noun") into its parts (["verb", "noun"]).
// A cell that doesn't start with "1." is one part, even if it has semicolons.
const NUMBERED = /^\s*1\.\s/;
const splitNumbered = (value) =>
  NUMBERED.test(value)
    ? value.split(/;\s*(?=\d+\.\s)/).map((part) => part.replace(/^\s*\d+\.\s*/, "").trim())
    : [value.trim()];

// Pairs each part of speech with its definition. A word with one meaning has
// one sense. If one column has fewer parts, its last part is reused.
const buildSenses = (partOfSpeech, definition) => {
  const parts = splitNumbered(partOfSpeech);
  const definitions = splitNumbered(definition);
  const count = Math.max(parts.length, definitions.length);

  return Array.from({ length: count }, (_, i) => ({
    partOfSpeech: parts[Math.min(i, parts.length - 1)],
    definition: definitions[Math.min(i, definitions.length - 1)],
  }));
};

// Turns a combined vocab CSV into word objects shaped like parseVocabCsv's,
// with empty roots, synonyms and antonyms, plus the `list` each word is from
// and its `senses` ({ partOfSpeech, definition } per meaning). `partOfSpeech`
// and `definition` keep the whole cell, numbering included.
export const parseAllVocabCsv = (text) => {
  const [, ...rows] = parseCsv(text);
  const words = [];
  let list = "";

  rows.forEach((row) => {
    if (isDivider(row)) {
      list = row[0].trim();
      return;
    }

    const [word = "", partOfSpeech = "", definition = ""] = row;
    words.push({
      word: word.trim(),
      partOfSpeech: partOfSpeech.trim(),
      definition: definition.trim(),
      senses: buildSenses(partOfSpeech, definition),
      roots: [],
      synonyms: [],
      antonyms: [],
      list,
    });
  });

  return words;
};

// Every CSV in this folder, keyed by file name (e.g. "Vocab_Lists_1-6").
const csvFiles = import.meta.glob("./*.csv", { query: "?raw", import: "default", eager: true });

export const allVocabSets = Object.fromEntries(
  Object.entries(csvFiles).map(([path, text]) => {
    const name = path.replace(/^\.\//, "").replace(/\.csv$/, "");
    return [name, { name, title: name.replace(/_/g, " "), words: parseAllVocabCsv(text) }];
  }),
);
