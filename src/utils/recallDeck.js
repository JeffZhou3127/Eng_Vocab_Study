import { conceptQuestions } from "../data/conceptQuestions.js";
import { getRecallField, recallFields } from "../data/recallFields.js";
import { shuffle } from "./shuffle.js";

const cleanRootName = (text) =>
  text
    .trim()
    .replace(/^from\s+/i, "")
    .replace(/^["“]|["”]$/g, "")
    .trim();

// Turns a root entry into { name, meaning }:
// - "fore- = before" / "from feeble = weak" give the name and its meaning.
// - "from gesture" / "from "fruit"" give the name with meaning null: the card
//   pairs the root with the vocab word it is attached to instead.
// Anything else (no "=" and no "from") gives null and is not tested.
export const parseRoot = (text) => {
  const index = text.indexOf("=");
  if (index === -1) {
    if (!/^\s*from\s+/i.test(text)) return null;
    const name = cleanRootName(text);
    return name ? { name, meaning: null } : null;
  }

  const name = cleanRootName(text.slice(0, index));
  const meaning = text.slice(index + 1).trim();
  return name && meaning ? { name, meaning } : null;
};

const hasValue = (value) => (Array.isArray(value) ? value.length > 0 : Boolean(value));

// Card text for "from <word>" roots, whose answer is the vocab word itself.
const FROM_WORD_CARD = {
  answerLabel: "Word",
  question: "Which word comes from this?",
  reverseQuestion: "Which word does this come from?",
};

// One card per root, merged across words by name (and by whether it has a meaning).
const rootCards = (words) => {
  const roots = new Map();
  words.forEach((entry) => {
    entry.roots.forEach((text) => {
      const root = parseRoot(text);
      if (!root) return;
      const id = `${root.meaning === null ? "from" : "root"}:${root.name.toLowerCase()}`;
      const existing = roots.get(id);
      if (existing) {
        if (!existing.sources.includes(entry.word)) existing.sources.push(entry.word);
      } else {
        roots.set(id, { id, term: root.name, termKind: "root", meaning: root.meaning, sources: [entry.word] });
      }
    });
  });
  return [...roots.values()].map(({ meaning, ...card }) =>
    meaning === null
      ? { ...card, ...FROM_WORD_CARD, value: card.sources.join(", "), sources: undefined }
      : { ...card, value: meaning },
  );
};

export const isTypedSet = (words) => words.some((entry) => entry.type);

// For a typed set's unit picker: how many concepts and terms each unit has.
export const countTypedKinds = (words) => {
  const countType = (type) => {
    const result = {};
    words.forEach((entry) => {
      if (entry.type === type) result[entry.list] = (result[entry.list] ?? 0) + 1;
    });
    return result;
  };
  return [
    { noun: "concept", counts: countType("Concept") },
    { noun: "term", counts: countType("Vocabulary") },
  ];
};

const VOCAB_TYPE = "Vocabulary";
const CONCEPT_TYPE = "Concept";

// The questions written for a concept row, or [] if there are none.
const questionsFor = (setSlug, entry) => conceptQuestions[setSlug]?.[entry.word] ?? [];

// Whether a typed field has anything to test in `words`.
const hasTypedCards = (field, words, setSlug) =>
  field.key === "concepts"
    ? words.some((entry) => entry.type === CONCEPT_TYPE && questionsFor(setSlug, entry).length > 0)
    : words.some((entry) => entry.type === VOCAB_TYPE && entry.definition);

// The "Test on" fields at least one word has an answer for. Typed sets get
// only the typed fields, other sets only the rest.
export const availableRecallFields = (words, setSlug) => {
  if (isTypedSet(words)) return recallFields.filter((field) => field.typed && hasTypedCards(field, words, setSlug));
  return recallFields.filter((field) => !field.typed && words.some((entry) => hasValue(entry[field.key])));
};

// One card per question of each concept row. The front shows the question
// (`prompt`) under the concept's name; the back shows the answer.
const conceptCards = (words, setSlug) =>
  words
    .filter((entry) => entry.type === CONCEPT_TYPE)
    .flatMap((entry) =>
      questionsFor(setSlug, entry).map((item, index) => ({
        id: `concept:${entry.word}:${index}`,
        term: entry.word,
        termKind: "concept",
        list: entry.list,
        prompt: item.question,
        value: item.answer,
      })),
    );

// One card per word that has an answer for the field. A word with several
// senses also gets `parts`, its answer for each sense, shown as a numbered list.
const wordCards = (words, fieldKey) =>
  words
    .filter((entry) => hasValue(entry[fieldKey]))
    .map((entry) => ({
      id: `word:${entry.word}`,
      term: entry.word,
      termKind: "word",
      list: entry.list,
      value: entry[fieldKey],
      parts: entry.senses?.length > 1 ? entry.senses.map((sense) => sense[fieldKey]) : undefined,
    }));

// Returns a copy of `deck` with the card at `index` placed again at a random
// later spot, never directly after `index` unless it is the last card.
export const requeueCard = (deck, index) => {
  const next = [...deck];
  const lastSpot = next.length;
  const firstSpot = Math.min(index + 2, lastSpot);
  const spot = firstSpot + Math.floor(Math.random() * (lastSpot - firstSpot + 1));
  next.splice(spot, 0, deck[index]);
  return next;
};

// Draws `size` cards spread evenly over their terms: a random card of each
// term (in random order), then a second of each, and so on.
const drawSpread = (cards, size) => {
  const groups = new Map();
  cards.forEach((card) => {
    if (!groups.has(card.term)) groups.set(card.term, []);
    groups.get(card.term).push(card);
  });
  const queues = shuffle([...groups.values()].map((group) => shuffle(group)));
  const drawn = [];
  while (drawn.length < size && queues.some((queue) => queue.length > 0)) {
    queues.forEach((queue) => {
      if (drawn.length < size && queue.length > 0) drawn.push(queue.shift());
    });
  }
  return drawn;
};

const cardsFor = (field, words, setSlug) => {
  if (field.key === "roots") return rootCards(words);
  if (field.key === "concepts") return conceptCards(words, setSlug);
  if (field.key === "vocab") return wordCards(words.filter((entry) => entry.type === VOCAB_TYPE), "definition");
  return wordCards(words, field.key);
};

// Builds a shuffled deck of flashcards testing `fieldKey`. On reversible
// fields about half the cards are reversed: they show the answer first.
// `setSlug` finds a typed set's concept questions. A field with a `deckSize`
// draws that many cards, spread over its terms.
export const buildDeck = (words, fieldKey, setSlug) => {
  const field = getRecallField(fieldKey);
  const allCards = cardsFor(field, words, setSlug);
  const cards = field.deckSize ? drawSpread(allCards, field.deckSize) : allCards;
  return shuffle(
    cards.map((card) => ({ ...card, fieldKey: field.key, reversed: field.reversible && Math.random() < 0.5 })),
  );
};
