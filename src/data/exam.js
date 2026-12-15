// Choices for the exam's part-of-speech dropdowns, in display order. Any other
// part of speech a set uses is added after these.
export const partsOfSpeech = ["noun", "verb", "adjective", "adverb"];

// How many questions the roots section asks, at most (one per root).
export const ROOTS_QUESTION_COUNT = 10;

// How many questions the synonyms and antonyms section asks, at most (one per
// word, about half of each kind).
export const RELATED_QUESTION_COUNT = 6;

// Points per question. Each matching row is worth a word point plus a
// part-of-speech point; every other question is worth one point.
export const POINTS = { word: 1, partOfSpeech: 0.5, question: 1 };

// Letter grades by lowest percentage, highest first (F below 60%).
export const gradeScale = [
  { min: 97, grade: "A+" },
  { min: 93, grade: "A" },
  { min: 90, grade: "A-" },
  { min: 87, grade: "B+" },
  { min: 83, grade: "B" },
  { min: 80, grade: "B-" },
  { min: 77, grade: "C+" },
  { min: 73, grade: "C" },
  { min: 70, grade: "C-" },
  { min: 67, grade: "D+" },
  { min: 63, grade: "D" },
  { min: 60, grade: "D-" },
  { min: 0, grade: "F" },
];

// The Bio Midterms exam (src/utils/bioExam.js): `questions` in all, with
// `dragDrop`, `sort` and `appliedVocab` questions, 1 to `maxFreeResponse`
// free responses, and multiple choice for the rest, all shuffled together.
export const BIO_EXAM = {
  questions: 50,
  dragDrop: 6,
  sort: 6,
  appliedVocab: 8,
  maxFreeResponse: 3,
  sortItems: 8,
};

// Bio exam points: 1 per question (drag and drop and sorting give credit for
// each item placed right), and free responses get full credit automatically.
export const BIO_POINTS = { question: 1, freeResponse: 2 };
