// Lowercases text and folds accents, so "cafe" finds "café".
export const normalize = (text) =>
  String(text ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

// Every searchable piece of text on a word: the word, its parts of speech,
// definitions (whole and per sense), roots, synonyms and antonyms.
const getSearchText = (entry) =>
  normalize(
    [
      entry.word,
      entry.partOfSpeech,
      entry.definition,
      ...(entry.senses ?? []).flatMap((sense) => [sense.partOfSpeech, sense.definition]),
      ...(entry.roots ?? []),
      ...(entry.synonyms ?? []),
      ...(entry.antonyms ?? []),
    ].join("\n"),
  );

// True if every space-separated term of the query appears somewhere on the
// word (case- and accent-insensitive). An empty query matches everything.
export const matchesVocabQuery = (entry, query) => {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const text = getSearchText(entry);
  return terms.every((term) => text.includes(term));
};
