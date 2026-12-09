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

// The "Test on" fields at least one word has an answer for.
export const availableRecallFields = (words) =>
  recallFields.filter((field) => words.some((entry) => hasValue(entry[field.key])));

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

// Builds a shuffled deck of flashcards testing `fieldKey`. On reversible
// fields about half the cards are reversed: they show the answer first.
export const buildDeck = (words, fieldKey) => {
  const field = getRecallField(fieldKey);
  const cards = field.key === "roots" ? rootCards(words) : wordCards(words, field.key);
  return shuffle(
    cards.map((card) => ({ ...card, fieldKey: field.key, reversed: field.reversible && Math.random() < 0.5 })),
  );
};
