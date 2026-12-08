import { useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import BackButton from "../../components/common/BackButton/BackButton.jsx";
import { getStudySetBySlug } from "../../data/studySets.js";
import { selectVocabSet } from "../../store/vocabSlice.js";
import { getSetColor } from "../../utils/setColor.js";
import "./Context.css";

// Contextual practice for a study set. The set comes from ?set=<slug>.
const Context = () => {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get("set");
  const studySet = getStudySetBySlug(slug);
  const vocabSet = useSelector(selectVocabSet(slug));
  const words = vocabSet?.words ?? [];
  const title = studySet?.title ?? vocabSet?.title ?? "Study set";
  const color = studySet ? getSetColor(studySet.id) : undefined;
  const backTo = studySet ? `/?set=${encodeURIComponent(studySet.slug)}&method=context` : "/";

  return (
    <main className="context" style={{ "--set-color": color, "--method-color": "var(--method-context)" }}>
      <BackButton to={backTo}>Back to study sets</BackButton>
      <header className="context__header">
        <h1 className="context__title">
          <span className="context__highlight">{title}</span>
        </h1>
        <p className="context__subtitle">
          <span className="context__method">Context</span>
          {words.length} {words.length === 1 ? "word" : "words"}
        </p>
      </header>
      <p className="context__placeholder">
        {words.length > 0 ? "Context practice is coming soon." : "This study set has no words yet."}
      </p>
    </main>
  );
};

export default Context;
