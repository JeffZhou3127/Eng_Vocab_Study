import { useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import BackButton from "../../components/common/BackButton/BackButton.jsx";
import { getStudySetBySlug } from "../../data/studySets.js";
import { selectVocabSet } from "../../store/vocabSlice.js";
import { getSetColor } from "../../utils/setColor.js";
import "./Exam.css";

// Practice exam for a study set. The set comes from ?set=<slug>.
const Exam = () => {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get("set");
  const studySet = getStudySetBySlug(slug);
  const vocabSet = useSelector(selectVocabSet(slug));
  const words = vocabSet?.words ?? [];
  const title = studySet?.title ?? vocabSet?.title ?? "Study set";
  const color = studySet ? getSetColor(studySet.id) : undefined;
  const backTo = studySet ? `/?set=${encodeURIComponent(studySet.slug)}&method=exam` : "/";

  return (
    <main className="exam" style={{ "--set-color": color, "--method-color": "var(--method-exam)" }}>
      <BackButton to={backTo}>Back to study sets</BackButton>
      <header className="exam__header">
        <h1 className="exam__title">
          <span className="exam__highlight">{title}</span>
        </h1>
        <p className="exam__subtitle">
          <span className="exam__method">Exam</span>
          {words.length} {words.length === 1 ? "word" : "words"}
        </p>
      </header>
      <p className="exam__empty">The practice exam is coming soon.</p>
    </main>
  );
};

export default Exam;
