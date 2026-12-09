import { useState } from "react";
import { useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import BackButton from "../../components/common/BackButton/BackButton.jsx";
import VocabSearch from "../../components/vocab/VocabSearch/VocabSearch.jsx";
import VocabTable from "../../components/vocab/VocabTable/VocabTable.jsx";
import { getStudySetBySlug } from "../../data/studySets.js";
import { selectVocabSet } from "../../store/vocabSlice.js";
import { getSetColor } from "../../utils/setColor.js";
import { matchesVocabQuery } from "../../utils/vocabSearch.js";
import "./Learn.css";

// Shows every word of a study set in a table, with a search box that filters
// it as the user types. The set comes from ?set=<slug>.
const Learn = () => {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get("set");
  const studySet = getStudySetBySlug(slug);
  const vocabSet = useSelector(selectVocabSet(slug));
  const words = vocabSet?.words ?? [];
  const title = studySet?.title ?? vocabSet?.title ?? "Study set";
  const color = studySet ? getSetColor(studySet.id) : undefined;
  const [query, setQuery] = useState("");
  const matchCount = words.filter((entry) => matchesVocabQuery(entry, query)).length;
  const backTo = studySet ? `/?set=${encodeURIComponent(studySet.slug)}&method=learn` : "/";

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
        <>
          <VocabSearch value={query} onChange={setQuery} matchCount={matchCount} totalCount={words.length} />
          {matchCount > 0 ? (
            <VocabTable words={words} query={query} />
          ) : (
            <p className="learn__empty">No words match “{query.trim()}”.</p>
          )}
        </>
      ) : (
        <p className="learn__empty">This study set has no words yet.</p>
      )}
    </main>
  );
};

export default Learn;
