import { courses } from "./courses.js";

// Study set metadata shown on the homepage. `slug` matches the CSV file name,
// which is also the key of the set's words in the Redux store (state.vocab.sets).
// `course` is the class the set is for (from courses.js), shown as a label on its card.
// A `past` set is listed under the homepage's Past Sets tab instead of Active Sets.
// `credits` lists who made the set, as [{ name, roles, previewExclusive }],
// shown in the review-method popup's Credits dropdown. The card's "By …" line
// names them too, except those marked `previewExclusive`.
export const studySets = [
  {
    id: 1,
    slug: "Vocab_List_5",
    title: "Vocab List 5",
    description: "Words starting from F-G, includes definitions, roots, and synonyms/antonyms.",
    course: courses.english9Acc,
    past: true,
    credits: [{ name: "Jeff Zhou", roles: ["Programmer", "Designer"] }],
  },
  {
    id: 2,
    slug: "Vocab_Lists_1-6",
    title: "Vocab Lists 1-6",
    description: "Practice all the Vocab Lists for midterms, definitions only.",
    course: courses.english9Acc,
    past: true,
    credits: [{ name: "Jeff Zhou", roles: ["Programmer", "Designer"] }],
  },
  {
    id: 3,
    slug: "bioMidterms",
    title: "Bio Midterms",
    description: "Study biology concepts from the Chemistry of Life to the Cycling of Matter.",
    course: courses.coreBiologyAcc,
    credits: [{ name: "Jeff Zhou", roles: ["Programmer", "Designer"] }],
    note: "This study set is based on NGSS (Next Generation Science Standards). Because of the modified curriculum due to CORE projects and other factors, this set is not 100% accurate. For concepts that are not covered, try your best to answer it, and make sure you have the fundamental idea.",
  },
];

export const getStudySetBySlug = (slug) => studySets.find((set) => set.slug === slug);
