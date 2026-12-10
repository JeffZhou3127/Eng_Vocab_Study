// Study set metadata shown on the homepage. `slug` matches the CSV file name,
// which is also the key of the set's words in the Redux store (state.vocab.sets).
// `course` is the class the set is for, shown as a label on its card.
export const studySets = [
  {
    id: 1,
    slug: "Vocab_List_5",
    title: "Vocab List 5",
    description: "Words starting from F-G, includes definitions, roots, and synonyms/antonyms.",
    author: "Jeff Zhou",
    course: "English 9 Acc",
  },
  {
    id: 2,
    slug: "Vocab_Lists_1-6",
    title: "Vocab Lists 1-6",
    description: "Practice all the Vocab Lists for midterms, definitions only",
    author: "Jeff Zhou",
    course: "English 9 Acc",
  },
];

export const getStudySetBySlug = (slug) => studySets.find((set) => set.slug === slug);
