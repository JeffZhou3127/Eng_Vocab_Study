// Study set metadata shown on the homepage. `slug` matches the CSV file name,
// which is also the key of the set's words in the Redux store (state.vocab.sets).
export const studySets = [
  {
    id: 1,
    slug: "Vocab_List_5",
    title: "Vocab List 5",
    description: "Words starting from F-G, includes definitions, roots, and synonyms/antonyms.",
    author: "Jeff Zhou",
  },
  {
    id: 2,
    slug: "Vocab_List_6",
    title: "Vocab Lists 1-6",
    description: "Coming soon",
    author: "Coming soon",
    // Shown grayed out on the homepage and can't be opened yet.
    disabled: true,
  },
];

export const getStudySetBySlug = (slug) => studySets.find((set) => set.slug === slug);
