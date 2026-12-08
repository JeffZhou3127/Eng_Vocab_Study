// What a Recall flashcard can test on. `key` is a field of a parsed vocab word.
// `question` is asked when the card shows the word (or root); `reverseQuestion`
// when it shows the answer instead. Only `reversible` fields get reversed cards.
// `answerLabel` names the answer on the back of the card.
export const recallFields = [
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

export const getRecallField = (key) =>
  recallFields.find((field) => field.key === key) ?? recallFields.find((field) => field.key === DEFAULT_RECALL_FIELD);
