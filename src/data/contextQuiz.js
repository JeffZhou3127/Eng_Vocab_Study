// How many questions a Context quiz can have.
export const questionCounts = [5, 10, 15, 20, 25];

export const DEFAULT_QUESTION_COUNT = 10;

// The kinds of Context question, in the order they are mixed into a quiz.
// `label` is shown above each question, and `phrase` in the setup note.
export const contextQuestionTypes = [
  { key: "usage", label: "Usage", phrase: "word usage" },
  { key: "blank", label: "Fill in the blank", phrase: "fill in the blank" },
  { key: "synonym", label: "Synonyms & antonyms", phrase: "synonyms and antonyms" },
  { key: "root", label: "Roots", phrase: "roots" },
  { key: "definition", label: "Definitions", phrase: "definitions" },
];

export const getContextQuestionType = (key) => contextQuestionTypes.find((type) => type.key === key);
