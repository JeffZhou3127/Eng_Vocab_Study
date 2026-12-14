// The names credited on a study set's card: every contributor except those
// marked `previewExclusive`, who appear only in the Credits dropdown.
export const getCardContributors = (credits = []) =>
  credits.filter((person) => !person.previewExclusive).map((person) => person.name);

// Joins names for a byline: "A", "A and B", "A, B and C".
export const joinNames = (names) => {
  if (names.length <= 2) return names.join(" and ");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
};
