import { bioFreeResponses, bioMatchQuestions, bioOrderQuestions, bioSortQuestions } from "../data/bio/bioExamQuestions.js";
import { BIO_EXAM, BIO_POINTS } from "../data/exam.js";
import { buildBioQuestionPools } from "./bioQuiz.js";
import { letterGrade } from "./examGrade.js";
import { shuffle } from "./shuffle.js";

// Builds and grades the Bio Midterms exam: one shuffled list mixing
// multiple-choice concept questions, applied vocab, drag and drop, sorting
// into buckets and free response. Vocab definitions are never asked, only
// terms used in real-world examples, and there are no 3D models (the real
// test has none). Only the concepts and terms in `words` are used.

// The kinds of question, by `group`, for the results breakdown.
export const bioExamGroups = [
  { key: "choice", title: "Multiple choice" },
  { key: "appliedVocab", title: "Applied vocab" },
  { key: "dragDrop", title: "Drag and drop" },
  { key: "sort", title: "Categorization" },
  { key: "free", title: "Free response" },
];

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

// Up to `count` items, taken round-robin across `groupOf` (a concept) after
// shuffling, so questions spread over as many concepts as possible.
const spread = (items, count, groupOf) => {
  const groups = new Map();
  shuffle(items).forEach((item) => {
    const key = groupOf(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  });
  const queues = shuffle([...groups.values()]);
  const picked = [];
  while (picked.length < count && queues.some((queue) => queue.length > 0)) {
    queues.forEach((queue) => {
      if (picked.length < count && queue.length > 0) picked.push(queue.shift());
    });
  }
  return picked;
};

// Multiple choice from the Context concept pools, leaving out the 3D
// molecules. Concepts in `avoid` (those with a free response, which can
// share a scenario) are skipped while there are enough others.
const pickChoiceQuestions = (concepts, count, avoid) => {
  const all = buildBioQuestionPools(concepts, "concepts")
    .flat()
    .filter((item) => item.type !== "molecule");
  const kept = all.filter((item) => !avoid.has(item.topic));
  const pool = new Set(kept.map((item) => item.topic)).size >= count ? kept : all;
  return spread(pool, count, (item) => item.topic);
};

const tiles = (questionId, texts) => texts.map((text, index) => ({ id: `${questionId}:item${index}`, text }));

// Order and match questions both drop one item into each slot.
const orderQuestion = (item, index) => {
  const id = `bio-exam:order:${index}`;
  const items = tiles(id, item.items);
  return {
    id,
    kind: "slots",
    variant: "order",
    concept: item.concept,
    prompt: item.prompt,
    first: item.first,
    last: item.last,
    items: shuffle(items),
    slots: items.map((tile, position) => ({ id: `${id}:slot${position}`, label: String(position + 1), answer: tile.id })),
  };
};

const matchQuestion = (item, index) => {
  const id = `bio-exam:match:${index}`;
  const items = tiles(
    id,
    item.pairs.map(([, text]) => text),
  );
  const slots = item.pairs.map(([target], position) => ({
    id: `${id}:slot${position}`,
    label: target,
    answer: items[position].id,
  }));
  return {
    id,
    kind: "slots",
    variant: "match",
    concept: item.concept,
    prompt: item.prompt,
    items: shuffle(items),
    slots: shuffle(slots),
  };
};

// At most `sortItems` items, at least one from every bucket.
const sortQuestion = (item, index) => {
  const id = `bio-exam:sort:${index}`;
  const buckets = Object.keys(item.buckets).map((label, position) => ({ id: `${id}:bucket${position}`, label }));
  const all = buckets.flatMap((bucket) =>
    item.buckets[bucket.label].map((text) => ({ text, answer: bucket.id })),
  );
  const firsts = buckets.map((bucket) => shuffle(all.filter((entry) => entry.answer === bucket.id))[0]);
  const rest = shuffle(all.filter((entry) => !firsts.includes(entry)));
  const picked = [...firsts, ...rest].slice(0, Math.max(BIO_EXAM.sortItems, buckets.length));
  return {
    id,
    kind: "sort",
    concept: item.concept,
    prompt: item.prompt,
    buckets,
    items: shuffle(picked.map((entry, position) => ({ id: `${id}:item${position}`, ...entry }))),
  };
};

const freeResponseQuestion = (item, index) => ({
  id: `bio-exam:free:${index}`,
  kind: "free",
  concept: item.concept,
  prompt: item.prompt,
  rubric: item.rubric,
});

// The exam's questions, shuffled together, each with its `group` (a key of
// bioExamGroups). Multiple choice makes up whatever the picked units can't
// fill of the other kinds, for `BIO_EXAM.questions` in all.
export const buildBioExam = (words) => {
  const conceptNames = new Set(words.filter((entry) => entry.type === "Concept").map((entry) => entry.word));
  const hasConcept = (item) => conceptNames.has(item.concept);
  const concepts = words.filter((entry) => entry.type === "Concept");
  const vocab = words.filter((entry) => entry.type === "Vocabulary");

  const appliedVocab = spread(
    buildBioQuestionPools(vocab, "vocab").flat().filter((item) => item.type === "vocabScenario"),
    BIO_EXAM.appliedVocab,
    (item) => item.topic,
  );

  const dragItems = spread(
    [
      ...bioOrderQuestions.map((item, index) => orderQuestion(item, index)),
      ...bioMatchQuestions.map((item, index) => matchQuestion(item, index)),
    ].filter(hasConcept),
    BIO_EXAM.dragDrop,
    (item) => item.concept,
  );

  const sortItems = spread(
    bioSortQuestions.map((item, index) => sortQuestion(item, index)).filter(hasConcept),
    BIO_EXAM.sort,
    (item) => item.concept,
  );

  const freeItems = spread(
    bioFreeResponses.map((item, index) => freeResponseQuestion(item, index)).filter(hasConcept),
    randomInt(1, BIO_EXAM.maxFreeResponse),
    (item) => item.concept,
  );

  const choiceCount =
    BIO_EXAM.questions - appliedVocab.length - dragItems.length - sortItems.length - freeItems.length;
  const choice = pickChoiceQuestions(concepts, choiceCount, new Set(freeItems.map((item) => item.concept))).map(
    (item) => ({ ...item, kind: "choice" }),
  );

  const tag = (items, group) => items.map((item) => ({ ...item, group }));
  return shuffle([
    ...tag(choice, "choice"),
    ...tag(appliedVocab, "appliedVocab").map((item) => ({ ...item, kind: "choice" })),
    ...tag(dragItems, "dragDrop"),
    ...tag(sortItems, "sort"),
    ...tag(freeItems, "free"),
  ]);
};

// Whether a question has a full answer: an option picked, every card placed,
// or any text written.
export const isAnswered = (question, answer) => {
  if (question.kind === "choice") return Boolean(answer);
  if (question.kind === "free") return Boolean(answer?.trim());
  return question.items.every((item) => answer?.[item.id]);
};

// Where each card belongs: its slot or bucket id.
const expectedPlace = (question) =>
  question.kind === "slots"
    ? Object.fromEntries(question.slots.map((slot) => [slot.answer, slot.id]))
    : Object.fromEntries(question.items.map((item) => [item.id, item.answer]));

const sum = (values) => values.reduce((total, value) => total + value, 0);

// Grades one question: { earned, possible, correct, items } where `items`
// marks each card (true when placed right) for drag and drop and sorting.
const gradeQuestion = (question, answer) => {
  if (question.kind === "free") {
    return { earned: BIO_POINTS.freeResponse, possible: BIO_POINTS.freeResponse, correct: true };
  }
  if (question.kind === "choice") {
    const correct = answer === question.answer;
    return { earned: correct ? BIO_POINTS.question : 0, possible: BIO_POINTS.question, correct };
  }
  const expected = expectedPlace(question);
  const items = Object.fromEntries(question.items.map((item) => [item.id, answer?.[item.id] === expected[item.id]]));
  const right = Object.values(items).filter(Boolean).length;
  return {
    earned: (right / question.items.length) * BIO_POINTS.question,
    possible: BIO_POINTS.question,
    correct: right === question.items.length,
    items,
  };
};

// Grades the exam. `answers` maps a question id to its answer: the picked
// option, the written text, or { cardId: slotOrBucketId }. Returns { marks
// (by question id), groups (points per bioExamGroups key on the exam),
// earned, possible, percent, grade, freeResponse: { earned, share,
// percentWithout } }, where `percentWithout` leaves the free responses out.
export const gradeBioExam = (questions, answers) => {
  const marks = Object.fromEntries(questions.map((question) => [question.id, gradeQuestion(question, answers[question.id])]));
  const groups = {};
  questions.forEach((question) => {
    const group = (groups[question.group] ??= { earned: 0, possible: 0 });
    group.earned += marks[question.id].earned;
    group.possible += marks[question.id].possible;
  });
  const earned = sum(Object.values(groups).map((group) => group.earned));
  const possible = sum(Object.values(groups).map((group) => group.possible));
  const percent = possible > 0 ? (earned / possible) * 100 : 0;
  const free = groups.free;
  const withoutPossible = possible - (free?.possible ?? 0);
  return {
    marks,
    groups,
    earned,
    possible,
    percent,
    grade: letterGrade(Math.round(percent * 100) / 100),
    freeResponse: free && {
      earned: free.earned,
      share: (free.earned / earned) * 100,
      percentWithout: withoutPossible > 0 ? ((earned - free.earned) / withoutPossible) * 100 : 0,
    },
  };
};
