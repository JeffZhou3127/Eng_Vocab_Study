import { contextQuestionTypes } from "../data/contextQuiz.js";
import { getContextSentences } from "../data/contextSentences.js";
import { parseRoot } from "./recallDeck.js";
import { shuffle } from "./shuffle.js";

// A choice question shows the answer plus up to this many wrong options.
const DISTRACTOR_COUNT = 3;

// A typed answer at least this similar to the right one (but not equal) is
// accepted as "close": right, apart from the spelling.
export const CLOSE_SIMILARITY = 0.7;

// Compares answers loosely: case, hyphens, quotes and extra spaces are ignored,
// so "-cracy" matches "cracy" and "Fore" matches "fore-".
export const normalizeAnswer = (text) =>
  text
    .toLowerCase()
    .replace(/[-"'“”‘’]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export const isSameAnswer = (a, b) => normalizeAnswer(a) === normalizeAnswer(b);

// Edit distance between two strings (insertions, deletions, substitutions).
const levenshtein = (a, b) => {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return previous[b.length];
};

// How alike two answers are, from 0 (nothing alike) to 1 (the same).
export const answerSimilarity = (a, b) => {
  const x = normalizeAnswer(a);
  const y = normalizeAnswer(b);
  const longest = Math.max(x.length, y.length);
  if (longest === 0) return 1;
  return 1 - levenshtein(x, y) / longest;
};

// Splits a sentence around its [bracketed] vocab word.
export const splitSentence = (text) => {
  const match = /\[(.+?)\]/.exec(text);
  if (!match) return { before: text, target: "", after: "" };
  return {
    before: text.slice(0, match.index),
    target: match[1],
    after: text.slice(match.index + match[0].length),
  };
};

// The sentence with its brackets removed.
export const plainSentence = (text) => text.replace(/\[(.+?)\]/g, "$1");

// Shuffles the answer in with up to DISTRACTOR_COUNT candidates, taken in the
// order given and skipping the answer, anything in `excluded` and repeats.
// Returns null when there is nothing to choose between.
const buildOptions = (answer, candidates, excluded = []) => {
  const taken = new Set([answer, ...excluded].map(normalizeAnswer));
  const distractors = [];
  candidates.forEach((candidate) => {
    const key = normalizeAnswer(candidate);
    if (distractors.length < DISTRACTOR_COUNT && key && !taken.has(key)) {
      taken.add(key);
      distractors.push(candidate);
    }
  });
  return distractors.length > 0 ? shuffle([answer, ...distractors]) : null;
};

// A word's meanings as { partOfSpeech, definition }: its `senses` (combined
// sets) or one sense built from its own part of speech and definition.
const sensesOf = (entry) =>
  entry.senses?.length > 0 ? entry.senses : [{ partOfSpeech: entry.partOfSpeech, definition: entry.definition }];

const wordInfo = (entry) => {
  const senses = sensesOf(entry).filter((sense) => sense.definition);
  if (senses.length === 0) return "";
  if (senses.length === 1) {
    const [{ partOfSpeech, definition }] = senses;
    return `${entry.word}${partOfSpeech ? ` (${partOfSpeech})` : ""}: ${definition}`;
  }
  const meanings = senses.map(
    ({ partOfSpeech, definition }, index) => `${index + 1}. ${partOfSpeech ? `(${partOfSpeech}) ` : ""}${definition}`,
  );
  return `${entry.word}: ${meanings.join("; ")}`;
};

// The word's correct sentences as { text, sense }, where `sense` is the index
// of the sense the sentence uses, or null when it isn't marked.
const correctSentences = (slug, entry) =>
  (getContextSentences(slug, entry.word)?.correct ?? []).map((item) =>
    typeof item === "string" ? { text: item, sense: null } : { text: item.text, sense: item.sense - 1 },
  );

// Every root of the set, merged across words by name. Roots with a meaning
// ("fore- = before") and "from <word>" roots without one are kept apart.
export const collectRoots = (words) => {
  const roots = new Map();
  words.forEach((entry) => {
    entry.roots.forEach((text) => {
      const root = parseRoot(text);
      if (!root) return;
      const id = `${root.meaning === null ? "from" : "root"}:${normalizeAnswer(root.name)}`;
      const existing = roots.get(id);
      if (existing) {
        if (!existing.sources.includes(entry)) existing.sources.push(entry);
      } else {
        roots.set(id, { ...root, sources: [entry] });
      }
    });
  });
  return [...roots.values()];
};

// 1. Is the word used correctly in the sentence? Yes / No.
const usageQuestions = (words, slug) =>
  words.flatMap((entry) => {
    const sentences = getContextSentences(slug, entry.word);
    if (!sentences) return [];
    const make = (text, isCorrect, index) => ({
      id: `usage:${entry.word}:${isCorrect ? "correct" : "incorrect"}:${index}`,
      topic: entry.word,
      type: "usage",
      prompt: "Is the word used correctly in this sentence?",
      subject: { kind: "sentence", text },
      answer: isCorrect ? "Yes" : "No",
      options: ["No", "Yes"],
      typeable: false,
      info: wordInfo(entry),
    });
    return [
      ...correctSentences(slug, entry).map(({ text }, index) => make(text, true, index)),
      ...(sentences.incorrect ?? []).map((text, index) => make(text, false, index)),
    ];
  });

// 2. Which word belongs in the blank? Four word options, preferably of the
// same part of speech so the grammar doesn't give the answer away. The part of
// speech is the one of the sense the sentence uses, if it is marked.
const partsOfSpeech = (entry) => sensesOf(entry).map((sense) => sense.partOfSpeech);

const blankQuestions = (words, slug) =>
  words.flatMap((entry) => {
    const others = words.filter((other) => other !== entry);
    return correctSentences(slug, entry).flatMap(({ text, sense }, index) => {
      const answer = entry.word.toLowerCase();
      const usedSense = sense === null ? null : sensesOf(entry)[sense];
      const wanted = usedSense ? [usedSense.partOfSpeech] : partsOfSpeech(entry);
      const sharesPart = (other) => partsOfSpeech(other).some((part) => wanted.includes(part));
      const samePart = shuffle(others.filter(sharesPart));
      const otherPart = shuffle(others.filter((other) => !sharesPart(other)));
      const options = buildOptions(
        answer,
        [...samePart, ...otherPart].map((other) => other.word.toLowerCase()),
      );
      if (!options) return [];
      return [
        {
          id: `blank:${entry.word}:${index}`,
          topic: entry.word,
          type: "blank",
          prompt: "Which word belongs in the blank?",
          subject: { kind: "blank", text },
          answer,
          options,
          typeable: false,
          info: wordInfo(entry),
        },
      ];
    });
  });

// 3. Synonyms and antonyms. Only one synonym or antonym is shown or asked for.
// - word → synonym/antonym (pick only, since the word is shown)
// - synonym/antonym → word (pick or type)
// - in a sentence: which word means the same as (or the opposite of) the
//   highlighted word? (pick only)
const synonymQuestions = (words, slug) => {
  const allRelated = words.flatMap((entry) => [...entry.synonyms, ...entry.antonyms]);
  const kinds = [
    { key: "synonyms", label: "Synonym", article: "a", inSentence: "is closest in meaning to" },
    { key: "antonyms", label: "Antonym", article: "an", inSentence: "means the opposite of" },
  ];

  const direct = words.flatMap((entry) =>
    kinds.flatMap(({ key, label, article }) =>
      entry[key].flatMap((value) => {
        const questions = [];
        const forwardOptions = buildOptions(value, shuffle(allRelated), entry[key]);
        if (forwardOptions) {
          questions.push({
            id: `synonym:${key}:${entry.word}:${value}:forward`,
            topic: entry.word,
            type: "synonym",
            prompt: `What is ${article} ${label.toLowerCase()} of this word?`,
            subject: { kind: "term", label: "Word", text: entry.word },
            answer: value,
            options: forwardOptions,
            typeable: false,
            info: `${label}s of ${entry.word}: ${entry[key].join(", ")}`,
          });
        }
        // Other words that list the same value would also be right, so they
        // are never offered as wrong options.
        const alsoRight = words.filter((other) => other[key].some((item) => isSameAnswer(item, value)));
        const reverseOptions = buildOptions(
          entry.word,
          shuffle(words).map((other) => other.word),
          alsoRight.map((other) => other.word),
        );
        if (reverseOptions) {
          questions.push({
            id: `synonym:${key}:${entry.word}:${value}:reverse`,
            topic: entry.word,
            type: "synonym",
            prompt: `Which word has this ${label.toLowerCase()}?`,
            subject: { kind: "term", label, text: value },
            answer: entry.word,
            accepted: alsoRight.map((other) => other.word),
            options: reverseOptions,
            typeable: true,
            info: wordInfo(entry),
          });
        }
        return questions;
      }),
    ),
  );

  // In context: sentences alternate between asking for a synonym and an
  // antonym (when the word has both), and rotate through the word's values.
  const inContext = words.flatMap((entry) => {
    const available = kinds.filter(({ key }) => entry[key].length > 0);
    if (available.length === 0) return [];
    return correctSentences(slug, entry).flatMap(({ text }, index) => {
      const { key, label, inSentence } = available[index % available.length];
      const values = entry[key];
      const answer = values[Math.floor(index / available.length) % values.length];
      const options = buildOptions(answer, shuffle(allRelated), values);
      if (!options) return [];
      return [
        {
          id: `synonym:${key}:${entry.word}:sentence:${index}`,
          topic: entry.word,
          type: "synonym",
          prompt: `Which word ${inSentence} the highlighted word?`,
          subject: { kind: "sentence", text },
          answer,
          options,
          typeable: false,
          info: `${label}s of ${entry.word}: ${values.join(", ")}`,
        },
      ];
    });
  });

  return [...direct, ...inContext];
};

// 4. Roots. Root ↔ meaning on its own and inside a sentence using a word that
// has the root, plus which word contains the root. "from <word>" roots ask
// which vocab word comes from it, and the other way around.
const rootQuestions = (words, slug) => {
  const roots = collectRoots(words);
  const meaningRoots = roots.filter((root) => root.meaning !== null);
  const fromRoots = roots.filter((root) => root.meaning === null);
  const allNames = roots.map((root) => root.name);

  const withMeaning = meaningRoots.flatMap((root) => {
    const others = meaningRoots.filter((other) => other !== root);
    const sourceWords = root.sources.map((entry) => entry.word);
    const info = `${root.name} = ${root.meaning} (in ${sourceWords.join(", ")})`;
    const topic = `root:${root.name}`;
    const questions = [];
    const meaningOptions = () => buildOptions(root.meaning, shuffle(others).map((other) => other.meaning));
    const nameOptions = () => buildOptions(root.name, shuffle(others).map((other) => other.name));

    const add = (question, options) => {
      if (options) questions.push({ topic, type: "root", typeable: true, info, ...question, options });
    };

    add(
      {
        id: `root:${root.name}:meaning`,
        prompt: "What does this root mean?",
        subject: { kind: "term", label: "Root", text: root.name },
        answer: root.meaning,
      },
      meaningOptions(),
    );
    add(
      {
        id: `root:${root.name}:name`,
        prompt: "Which root has this meaning?",
        subject: { kind: "term", label: "Meaning", text: root.meaning },
        answer: root.name,
      },
      nameOptions(),
    );
    // Which word contains it? Words that share the root are never wrong options.
    const wordOptions = buildOptions(
      root.sources[0].word,
      shuffle(words).map((entry) => entry.word),
      sourceWords,
    );
    add(
      {
        id: `root:${root.name}:word`,
        prompt: `Which word contains a root meaning "${root.meaning}"?`,
        subject: { kind: "term", label: "Root", text: root.name },
        answer: root.sources[0].word,
        accepted: sourceWords,
        typeable: false,
      },
      wordOptions,
    );

    root.sources.forEach((entry) => {
      correctSentences(slug, entry).forEach(({ text }, index) => {
        add(
          {
            id: `root:${root.name}:${entry.word}:sentence-meaning:${index}`,
            prompt: `In the highlighted word, what does the root "${root.name}" mean?`,
            subject: { kind: "sentence", text },
            answer: root.meaning,
          },
          meaningOptions(),
        );
        add(
          {
            id: `root:${root.name}:${entry.word}:sentence-name:${index}`,
            prompt: `Which root in the highlighted word means "${root.meaning}"?`,
            subject: { kind: "sentence", text },
            answer: root.name,
          },
          nameOptions(),
        );
      });
    });
    return questions;
  });

  const withoutMeaning = fromRoots.flatMap((root) => {
    const sourceWords = root.sources.map((entry) => entry.word);
    const info = `${sourceWords.join(", ")} comes from "${root.name}"`;
    const topic = `root:${root.name}`;
    const questions = [];
    const wordOptions = buildOptions(
      root.sources[0].word,
      shuffle(words).map((entry) => entry.word),
      sourceWords,
    );
    if (wordOptions) {
      questions.push({
        id: `root:from:${root.name}:word`,
        topic,
        type: "root",
        prompt: "Which word comes from this?",
        subject: { kind: "term", label: "Comes from", text: root.name },
        answer: root.sources[0].word,
        accepted: sourceWords,
        options: wordOptions,
        typeable: true,
        info,
      });
    }
    root.sources.forEach((entry) => {
      const nameOptions = buildOptions(root.name, shuffle(allNames));
      if (!nameOptions) return;
      questions.push({
        id: `root:from:${root.name}:${entry.word}:name`,
        topic,
        type: "root",
        prompt: "Which word or root does this word come from?",
        subject: { kind: "term", label: "Word", text: entry.word },
        answer: root.name,
        options: nameOptions,
        typeable: true,
        info,
      });
    });
    return questions;
  });

  return [...withMeaning, ...withoutMeaning];
};

// 5. Definitions: word → definition (pick only, definitions are too long to
// type), definition → word (pick or type), and what the highlighted word
// means in a sentence (pick only). A word with several senses gets the first
// two for each sense; its other senses are never wrong options there. In a
// sentence they are offered first, since only the context tells them apart,
// so its sentences must say which sense they use.
const definitionQuestions = (words, slug) => {
  const definitionsOf = (entry) => sensesOf(entry).map((sense) => sense.definition).filter(Boolean);
  const withDefinition = words.filter((entry) => definitionsOf(entry).length > 0);
  return withDefinition.flatMap((entry) => {
    const others = withDefinition.filter((other) => other !== entry);
    const otherDefinitions = () => shuffle(others.flatMap(definitionsOf));
    const definitions = definitionsOf(entry);
    const several = definitions.length > 1;
    const questions = [];
    const add = (question, options) => {
      if (options) {
        questions.push({ topic: entry.word, type: "definition", info: wordInfo(entry), ...question, options });
      }
    };

    definitions.forEach((definition, index) => {
      const suffix = several ? `:${index + 1}` : "";
      add(
        {
          id: `definition:${entry.word}:definition${suffix}`,
          prompt: several ? "What is one definition of this word?" : "What is the definition of this word?",
          subject: { kind: "term", label: "Word", text: entry.word },
          answer: definition,
          typeable: false,
        },
        buildOptions(definition, otherDefinitions(), definitions),
      );
      add(
        {
          id: `definition:${entry.word}:word${suffix}`,
          prompt: "Which word has this definition?",
          subject: { kind: "term", label: "Definition", text: definition },
          answer: entry.word,
          typeable: true,
        },
        buildOptions(entry.word, shuffle(others).map((other) => other.word)),
      );
    });

    const senses = sensesOf(entry);
    correctSentences(slug, entry).forEach(({ text, sense }, index) => {
      const answer = several ? senses[sense]?.definition : definitions[0];
      if (!answer) return;
      const otherSenses = definitions.filter((definition) => definition !== answer);
      add(
        {
          id: `definition:${entry.word}:sentence:${index}`,
          prompt: "What does the highlighted word mean in this sentence?",
          subject: { kind: "sentence", text },
          answer,
          typeable: false,
        },
        buildOptions(answer, [...otherSenses, ...otherDefinitions()]),
      );
    });
    return questions;
  });
};

const builders = {
  usage: usageQuestions,
  blank: blankQuestions,
  synonym: synonymQuestions,
  root: rootQuestions,
  definition: definitionQuestions,
};

// Every question the set can produce, grouped by type (in contextQuestionTypes order).
export const buildQuestionPools = (words, slug) =>
  contextQuestionTypes.map((type) => builders[type.key](words, slug));

export const countQuestions = (pools) => pools.reduce((sum, pool) => sum + pool.length, 0);

// Picks `count` questions, taking them from each type in turn so the types
// stay balanced, then shuffles them. Within a type, the question whose topic
// (word or root) has been asked least so far is picked, so one question rarely
// gives away another. Questions that can be typed are typed about half the
// time; the rest are multiple choice.
export const buildQuiz = (pools, count) => {
  const queues = pools.map((pool) => shuffle(pool)).filter((queue) => queue.length > 0);
  const picked = [];
  const topicUses = new Map();
  const uses = (question) => topicUses.get(question.topic) ?? 0;
  for (let turn = 0; picked.length < count && queues.some((queue) => queue.length > 0); turn++) {
    const queue = queues[turn % queues.length];
    if (queue.length === 0) continue;
    const index = queue.reduce((best, question, i) => (uses(question) < uses(queue[best]) ? i : best), 0);
    const [question] = queue.splice(index, 1);
    topicUses.set(question.topic, uses(question) + 1);
    picked.push(question);
  }
  return shuffle(picked).map((question) => ({
    ...question,
    input: question.typeable && Math.random() < 0.5 ? "typing" : "choice",
  }));
};

// Grades a response: "correct", "close" (typed and at least CLOSE_SIMILARITY
// alike, so only the spelling is off) or "wrong". Picked options must match.
export const gradeResponse = (question, response) => {
  const answers = [question.answer, ...(question.accepted ?? [])];
  if (answers.some((answer) => isSameAnswer(answer, response))) return "correct";
  if (question.input !== "typing") return "wrong";
  const best = Math.max(...answers.map((answer) => answerSimilarity(answer, response)));
  return best >= CLOSE_SIMILARITY ? "close" : "wrong";
};

export const isCorrectOption = (question, option) =>
  [question.answer, ...(question.accepted ?? [])].some((answer) => isSameAnswer(answer, option));
