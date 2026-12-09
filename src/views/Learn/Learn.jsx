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

// Shows every word of a study set in a table, with a search box that filters
// it as the user types. A set whose words come from more than one `list` also
// gets a side panel of buttons that show or hide each list. The set comes from
// ?set=<slug>.
const Learn = () => {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get("set");
  const studySet = getStudySetBySlug(slug);
  const vocabSet = useSelector(selectVocabSet(slug));
  const words = vocabSet?.words ?? [];
  const title = studySet?.title ?? vocabSet?.title ?? "Study set";
  const color = studySet ? getSetColor(studySet.id) : undefined;
  const backTo = studySet ? `/?set=${encodeURIComponent(studySet.slug)}&method=learn` : "/";

  const listCounts = {};
  words.forEach((entry) => {
    if (entry.list) listCounts[entry.list] = (listCounts[entry.list] ?? 0) + 1;
  });
  const lists = Object.keys(listCounts);
  const hasLists = lists.length > 1;

  const [query, setQuery] = useState("");
  // The lists turned off, so every list starts shown.
  const [hiddenLists, setHiddenLists] = useState(() => new Set());
  const shownLists = new Set(lists.filter((list) => !hiddenLists.has(list)));

  const toggleList = (list) => {
    setHiddenLists((current) => {
      const next = new Set(current);
      if (next.has(list)) next.delete(list);
      else next.add(list);
      return next;
    });
  };

  const toggleAllLists = () => setHiddenLists(hiddenLists.size === 0 ? new Set(lists) : new Set());

  const isListShown = (entry) => !hasLists || !hiddenLists.has(entry.list);
  const listWords = words.filter(isListShown);
  const filter = (entry) => isListShown(entry) && matchesVocabQuery(entry, query);
  const matchCount = listWords.filter((entry) => matchesVocabQuery(entry, query)).length;

  const renderContent = () => {
    if (listWords.length === 0) {
      return <p className="learn__empty">Turn on a list to see its words.</p>;
    }
    if (matchCount === 0) {
      return <p className="learn__empty">No words match “{query.trim()}”.</p>;
    }
    return <VocabTable words={words} filter={filter} />;
  };

  return (
    <main className="learn" style={{ "--set-color": color, "--method-color": "var(--method-learn)" }}>
      <BackButton to={backTo}>Back to study sets</BackButton>
      <header className="learn__header">
        <h1 className="learn__title">
          <span className="learn__highlight">{title}</span>
        </h1>
        <p className="learn__subtitle">
          <span className="learn__method">Learn</span>
          {words.length} {words.length === 1 ? "word" : "words"}
        </p>
      </header>
      {words.length > 0 ? (
        <div className={`learn__body${hasLists ? " learn__body--lists" : ""}`}>
          <div className="learn__search">
            <VocabSearch value={query} onChange={setQuery} matchCount={matchCount} totalCount={listWords.length} />
          </div>
          <div className="learn__main">{renderContent()}</div>
          {hasLists && (
            <aside className="learn__sidebar">
              <ListToggles
                lists={lists}
                counts={listCounts}
                selected={shownLists}
                onToggle={toggleList}
                onToggleAll={toggleAllLists}
              />
            </aside>
          )}
        </div>
      ) : (
        <p className="learn__empty">This study set has no words yet.</p>
      )}
    </main>
  );
};

export default Learn;
