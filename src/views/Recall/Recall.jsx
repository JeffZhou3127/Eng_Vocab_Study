import { useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import BackButton from "../../components/common/BackButton/BackButton.jsx";
import { getStudySetBySlug } from "../../data/studySets.js";
import { selectVocabSet } from "../../store/vocabSlice.js";
import { getSetColor } from "../../utils/setColor.js";
import "./Recall.css";

// Flashcard review of a study set. The set comes from ?set=<slug>.
const Recall = () => {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get("set");
  const studySet = getStudySetBySlug(slug);
  const vocabSet = useSelector(selectVocabSet(slug));
  const words = vocabSet?.words ?? [];
  const title = studySet?.title ?? vocabSet?.title ?? "Study set";
  const color = studySet ? getSetColor(studySet.id) : undefined;
  const backTo = studySet ? `/?set=${encodeURIComponent(studySet.slug)}&method=recall` : "/";

  return (
    <main className="recall" style={{ "--set-color": color, "--method-color": "var(--method-recall)" }}>
      <BackButton to={backTo}>Back to study sets</BackButton>
      <header className="recall__header">
        <h1 className="recall__title">
          <span className="recall__highlight">{title}</span>
        </h1>
        <p className="recall__subtitle">
          <span className="recall__method">Recall</span>
          {words.length} {words.length === 1 ? "word" : "words"}
        </p>
      </header>
      <p className="recall__empty">
        {words.length > 0 ? "Flashcards are coming soon." : "This study set has no words yet."}
      </p>
    </main>
  );
};

export default Recall;
