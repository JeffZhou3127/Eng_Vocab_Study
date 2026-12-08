import { getExamStories } from "../data/examStories.js";

const pick = (array) => array[Math.floor(Math.random() * array.length)];

// Picks one of the set's stories at random and splits each paragraph into
// text and numbered blanks. "[word]" and "[derived form|word]" both become a
// blank whose answer is the form as written in the story (lowercase), and
// `word` is the vocab word it comes from, as spelled in the CSV. `options` is
// the story's word bank: every blank's answer, in alphabetical order.
// Bracketed text that names no word of the set stays plain text. Returns null
// when the set has no stories.
export const buildStory = (words, slug) => {
  const stories = getExamStories(slug);
  if (stories.length === 0) return null;
  const story = pick(stories);
  const spellings = new Map(words.map((entry) => [entry.word.toLowerCase(), entry.word]));

  const blanks = [];
  const paragraphs = story.paragraphs.map((text) =>
    text.split(/\[(.+?)\]/).map((part, index) => {
      if (index % 2 === 0) return { kind: "text", text: part };
      const [form, base = form] = part.split("|");
      const word = spellings.get(base.trim().toLowerCase());
      if (!word) return { kind: "text", text: form };
      const number = blanks.length + 1;
      const blank = { kind: "blank", id: `blank-${number}`, number, answer: form.trim().toLowerCase(), word };
      blanks.push(blank);
      return blank;
    }),
  );
  const options = [...new Set(blanks.map((blank) => blank.answer))].sort((a, b) => a.localeCompare(b));
  return { title: story.title, paragraphs, blanks, options };
};
