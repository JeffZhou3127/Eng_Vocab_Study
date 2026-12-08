import { partsOfSpeech } from "../data/exam.js";
import { shuffle } from "./shuffle.js";

// One row per word that has a definition, in random order. `id` is the
// answer's word, which is unique within a set.
export const buildMatchingRows = (words) =>
  shuffle(words.filter((entry) => entry.definition)).map((entry) => ({
    id: entry.word,
    definition: entry.definition,
    word: entry.word,
    partOfSpeech: entry.partOfSpeech,
  }));

// The set's words in alphabetical order, for the word dropdowns.
export const getWordOptions = (words) =>
  words.map((entry) => entry.word).sort((a, b) => a.localeCompare(b));

// The standard parts of speech, then any others the set uses.
export const getPartOfSpeechOptions = (words) => {
  const extras = words
    .map((entry) => entry.partOfSpeech?.trim().toLowerCase())
    .filter((part) => part && !partsOfSpeech.includes(part));
  return [...partsOfSpeech, ...new Set(extras)];
};
