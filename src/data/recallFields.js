// What a Recall flashcard can test on. `key` is a field of a parsed vocab word.
export const recallFields = [
  { key: "partOfSpeech", label: "Part of speech", question: "What is the part of speech?" },
  { key: "definition", label: "Definition", question: "What is the definition?" },
  { key: "roots", label: "Roots", question: "What are the roots / etymology?" },
  { key: "synonyms", label: "Synonyms", question: "What are the synonyms?" },
  { key: "antonyms", label: "Antonyms", question: "What are the antonyms?" },
];

export const DEFAULT_RECALL_FIELD = "definition";

export const getRecallField = (key) =>
  recallFields.find((field) => field.key === key) ?? recallFields.find((field) => field.key === DEFAULT_RECALL_FIELD);
