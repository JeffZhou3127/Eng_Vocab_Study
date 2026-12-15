import { useState } from "react";
import { useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import BackButton from "../../components/common/BackButton/BackButton.jsx";
import ListToggles from "../../components/vocab/ListToggles/ListToggles.jsx";
import VocabSearch from "../../components/vocab/VocabSearch/VocabSearch.jsx";
import VocabTable from "../../components/vocab/VocabTable/VocabTable.jsx";
import { getStudySetBySlug } from "../../data/studySets.js";
import { selectVocabSet } from "../../store/vocabSlice.js";
import { getSetColor } from "../../utils/setColor.js";
import { matchesVocabQuery } from "../../utils/vocabSearch.js";
import "./Learn.css";

// The tables of a set whose words have a `type` (the Bio Midterms review
// CSVs), in this order. Types not listed here get no table. `description`
// (optional) shows under the table's heading.
const TYPED_SECTIONS = [
  {
    key: "Concept",
    title: "Concepts",
    noun: "concept",
    wordLabel: "Concept",
    definitionLabel: "Description",
    description:
      "Below are guidelines on what concepts to prepare for. It doesn't go into each concept with detail. The best way to practice these is to use the recall and context study methods.",
  },
  { key: "Vocabulary", title: "Vocab", noun: "term", wordLabel: "Term", definitionLabel: "Definition" },
];

// The lists in a group of words, in order, with how many words each has.
const countLists = (words) => {
  const counts = {};
  words.forEach((entry) => {
    if (entry.list) counts[entry.list] = (counts[entry.list] ?? 0) + 1;
  });
  return counts;
};

// Shows every word of a study set in a table, with a search box that filters
// it as the user types. A set whose words have a `type` gets one table per
// type (Concepts, then Vocab). A table whose words come from more than one
// `list` also gets a side panel of buttons that show or hide each list, kept
// separately per table. The set comes from ?set=<slug>.
const Learn = () => {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get("set");
  const studySet = getStudySetBySlug(slug);
  const vocabSet = useSelector(selectVocabSet(slug));
  const words = vocabSet?.words ?? [];
  const title = studySet?.title ?? vocabSet?.title ?? "Study set";
  const color = studySet ? getSetColor(studySet.id) : undefined;
  const backTo = studySet ? `/?set=${encodeURIComponent(studySet.slug)}&method=learn` : "/";

  const isTyped = words.some((entry) => entry.type);
  const sections = (
    isTyped
      ? TYPED_SECTIONS.map((section) => ({ ...section, words: words.filter((entry) => entry.type === section.key) }))
      : [{ key: "all", words }]
  )
    .filter((section) => section.words.length > 0)
    .map((section) => {
      const listCounts = countLists(section.words);
      return { ...section, listCounts, lists: Object.keys(listCounts) };
    });
  const hasLists = sections.some((section) => section.lists.length > 1);

  const [query, setQuery] = useState("");
  // The lists turned off in each table (by section key), so every list
  // starts shown.
  const [hiddenLists, setHiddenLists] = useState(() => ({}));
  const getHidden = (sectionKey) => hiddenLists[sectionKey] ?? new Set();

  const toggleList = (sectionKey, list) => {
    setHiddenLists((current) => {
      const next = new Set(current[sectionKey] ?? []);
      if (next.has(list)) next.delete(list);
      else next.add(list);
      return { ...current, [sectionKey]: next };
    });
  };

  const toggleAllLists = (section) => {
    setHiddenLists((current) => ({
      ...current,
      [section.key]: (current[section.key]?.size ?? 0) === 0 ? new Set(section.lists) : new Set(),
    }));
  };

  const isListShown = (section, entry) => section.lists.length <= 1 || !getHidden(section.key).has(entry.list);
  const listWords = sections.flatMap((section) => section.words.filter((entry) => isListShown(section, entry)));
  const matchCount = listWords.filter((entry) => matchesVocabQuery(entry, query)).length;

  const renderTable = (section) => {
    const shownWords = section.words.filter((entry) => isListShown(section, entry));
    if (shownWords.length === 0) {
      return <p className="learn__empty">Turn on a {isTyped ? "unit" : "list"} to see its words.</p>;
    }
    if (!shownWords.some((entry) => matchesVocabQuery(entry, query))) {
      return <p className="learn__empty">No {section.noun ?? "word"}s match “{query.trim()}”.</p>;
    }
    return (
      <VocabTable
        words={section.words}
        filter={(entry) => isListShown(section, entry) && matchesVocabQuery(entry, query)}
        wordLabel={section.wordLabel}
        definitionLabel={section.definitionLabel}
      />
    );
  };

  const renderSection = (section) => {
    const sectionHasLists = section.lists.length > 1;
    const hidden = getHidden(section.key);

    return (
      <section
        key={section.key}
        id={`learn-section-${section.key}`}
        className="learn__section"
        aria-label={section.title}
      >
        {section.title && <h2 className="learn__section-title">{section.title}</h2>}
        {section.description && <p className="learn__section-description">{section.description}</p>}
        <div className={`learn__body${sectionHasLists ? " learn__body--lists" : ""}`}>
          <div className="learn__main">{renderTable(section)}</div>
          {sectionHasLists && (
            <aside className="learn__sidebar">
              <ListToggles
                lists={section.lists}
                counts={section.listCounts}
                selected={new Set(section.lists.filter((list) => !hidden.has(list)))}
                onToggle={(list) => toggleList(section.key, list)}
                onToggleAll={() => toggleAllLists(section)}
                title={isTyped ? "Units" : "Lists"}
              />
            </aside>
          )}
        </div>
      </section>
    );
  };

  // Scrolls to a table's section; smoothly unless the user prefers less motion.
  const jumpTo = (sectionKey) => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById(`learn-section-${sectionKey}`)
      ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  const countLabel = isTyped
    ? sections
        .map(({ words: sectionWords, noun }) => `${sectionWords.length} ${noun}${sectionWords.length === 1 ? "" : "s"}`)
        .join(" · ")
    : `${words.length} ${words.length === 1 ? "word" : "words"}`;

  return (
    <main className="learn" style={{ "--set-color": color, "--method-color": "var(--method-learn)" }}>
      <BackButton to={backTo}>Back to study sets</BackButton>
      <header className="learn__header">
        <h1 className="learn__title">
          <span className="learn__highlight">{title}</span>
        </h1>
        <p className="learn__subtitle">
          <span className="learn__method">Learn</span>
          {countLabel}
        </p>
      </header>
      {words.length > 0 ? (
        <>
          <div className={`learn__search${hasLists ? " learn__search--lists" : ""}`}>
            <VocabSearch
              value={query}
              onChange={setQuery}
              matchCount={matchCount}
              totalCount={listWords.length}
              {...(isTyped && {
                placeholder: "Search by term, concept, definition…",
                label: "Search terms and concepts",
                noun: "item",
              })}
            >
              {sections.length > 1 && (
                <nav className="learn__jump" aria-label="Jump to a table">
                  <span className="learn__jump-label">Jump to</span>
                  {sections.map((section) => (
                    <button
                      key={section.key}
                      type="button"
                      className="learn__jump-link"
                      onClick={() => jumpTo(section.key)}
                    >
                      {section.title}
                    </button>
                  ))}
                </nav>
              )}
            </VocabSearch>
          </div>
          {sections.map(renderSection)}
        </>
      ) : (
        <p className="learn__empty">This study set has no words yet.</p>
      )}
    </main>
  );
};

export default Learn;
