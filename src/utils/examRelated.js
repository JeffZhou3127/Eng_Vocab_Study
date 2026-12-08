import { RELATED_QUESTION_COUNT } from "../data/exam.js";
import { isSameAnswer, normalizeAnswer } from "./contextQuiz.js";
import { shuffle } from "./shuffle.js";

const kinds = ["synonym", "antonym"];
const keys = { synonym: "synonyms", antonym: "antonyms" };

const pick = (array) => array[Math.floor(Math.random() * array.length)];

// For `key` ("synonyms" or "antonyms"), how many words of the set list each term.
const countOwners = (words, key) => {
  const owners = new Map();
  words.forEach((entry) => {
    new Set(entry[key].map(normalizeAnswer)).forEach((term) => {
      owners.set(term, (owners.get(term) ?? 0) + 1);
    });
  });
  return owners;
};

// Up to RELATED_QUESTION_COUNT questions, one per word, that show a synonym or
// antonym and ask for the word. Kinds alternate where a word has both, so
// about half are each. Only terms listed under a single word of the set are
// used, so the answer is never ambiguous.
export const buildRelatedQuestions = (words) => {
  const owners = { synonym: countOwners(words, "synonyms"), antonym: countOwners(words, "antonyms") };
  const termsOf = (entry, kind) =>
    entry[keys[kind]].filter(
      (term) => owners[kind].get(normalizeAnswer(term)) === 1 && !isSameAnswer(term, entry.word),
    );

  const candidates = shuffle(words).filter((entry) => kinds.some((kind) => termsOf(entry, kind).length > 0));
  const questions = candidates.slice(0, RELATED_QUESTION_COUNT).map((entry, index) => {
    const preferred = kinds[index % 2];
    const kind = termsOf(entry, preferred).length > 0 ? preferred : kinds[(index + 1) % 2];
    return { id: entry.word, kind, given: pick(termsOf(entry, kind)), answer: entry.word };
  });
  return shuffle(questions);
};
