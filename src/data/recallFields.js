// What a Recall flashcard can test on. `key` is a field of a parsed vocab word.
// `question` is asked when the card shows the word (or root); `reverseQuestion`
// when it shows the answer instead. Only `reversible` fields get reversed cards.
// `answerLabel` names the answer on the back of the card.
// `deckSize` (optional) caps how many cards one session draws.
// Fields marked `typed` are only offered for sets whose words have a `type`
// (Bio Midterms), and those sets get only them: Concepts tests each Concept
// row's questions from conceptQuestions.js, Vocab the Vocabulary rows' definitions.
export const recallFields = [
  {
    key: "concepts",
    label: "Concepts",
    answerLabel: "Answer",
    deckSize: 50,
    typed: true,
    reversible: false,
  },
  {
    key: "vocab",
    label: "Vocab",
    answerLabel: "Definition",
    question: "What is the definition?",
    reverseQuestion: "Which term has this definition?",
    reversible: true,
    typed: true,
  },
  {
    key: "partOfSpeech",
    label: "Part of speech",
    answerLabel: "Part of speech",
    question: "What is the part of speech?",
    reversible: false,
  },
  {
    key: "definition",
    label: "Definition",
    answerLabel: "Definition",
    question: "What is the definition?",
    reverseQuestion: "Which word has this definition?",
    reversible: true,
  },
  {
    key: "roots",
    label: "Roots",
    answerLabel: "Meaning",
    question: "What does this root mean?",
    reverseQuestion: "Which root means this?",
    reversible: true,
  },
  {
    key: "synonyms",
    label: "Synonyms",
    answerLabel: "Synonyms",
    question: "What are the synonyms?",
    reverseQuestion: "Which word has these synonyms?",
    reversible: true,
  },
  {
    key: "antonyms",
    label: "Antonyms",
    answerLabel: "Antonyms",
    question: "What are the antonyms?",
    reverseQuestion: "Which word has these antonyms?",
    reversible: true,
  },
];

export const DEFAULT_RECALL_FIELD = "definition";

// The default for typed sets.
export const DEFAULT_TYPED_RECALL_FIELD = "concepts";

export const getRecallField = (key) =>
  recallFields.find((field) => field.key === key) ?? recallFields.find((field) => field.key === DEFAULT_RECALL_FIELD);
