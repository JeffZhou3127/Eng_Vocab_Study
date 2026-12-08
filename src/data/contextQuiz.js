// How many questions a Context quiz can have.
export const questionCounts = [5, 10, 15, 20, 25];

export const DEFAULT_QUESTION_COUNT = 10;

// The kinds of Context question, in the order they are mixed into a quiz.
// `label` is shown above each question.
export const contextQuestionTypes = [
  { key: "usage", label: "Usage" },
  { key: "blank", label: "Fill in the blank" },
  { key: "synonym", label: "Synonyms & antonyms" },
  { key: "root", label: "Roots" },
  { key: "definition", label: "Definitions" },
];

export const getContextQuestionType = (key) => contextQuestionTypes.find((type) => type.key === key);
