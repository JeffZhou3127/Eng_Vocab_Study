// How many questions a Context quiz can have.
export const questionCounts = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];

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

// Sets whose words have a `type` (Bio Midterms) use these kinds instead, all
// multiple choice (src/utils/bioQuiz.js). `group` is the quiz mode that
// includes them. A question's own `label` (e.g. "Climograph") overrides this one.
export const bioQuestionTypes = [
  { key: "vocabDefinition", label: "Vocab", phrase: "vocab definitions", group: "vocab" },
  { key: "vocabScenario", label: "Vocab in action", phrase: "real-world examples", group: "vocab" },
  { key: "concept", label: "Concepts", phrase: "concept questions", group: "concepts" },
  { key: "diagram", label: "Graphs & diagrams", phrase: "graphs and diagrams", group: "concepts" },
  { key: "molecule", label: "3D molecule", phrase: "3D molecules", group: "concepts" },
  { key: "atom", label: "Atoms & ions", phrase: "atom and ion models", group: "concepts" },
];

// The "Quiz on" choices for those sets.
export const bioQuizModes = [
  { key: "both", label: "Both" },
  { key: "concepts", label: "Concepts" },
  { key: "vocab", label: "Vocab" },
];

export const DEFAULT_BIO_QUIZ_MODE = "both";

export const getContextQuestionType = (key) =>
  [...contextQuestionTypes, ...bioQuestionTypes].find((type) => type.key === key);
