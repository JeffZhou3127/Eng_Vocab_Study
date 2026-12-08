import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import BackButton from "../../components/common/BackButton/BackButton.jsx";
import ExamForm from "../../components/exam/ExamForm/ExamForm.jsx";
import { getStudySetBySlug } from "../../data/studySets.js";
import { selectVocabSet } from "../../store/vocabSlice.js";
import { getSetColor } from "../../utils/setColor.js";
import "./Exam.css";

// Practice exam for a study set, filled out as one long form split into
// sections, then submitted for a letter grade. The set comes from ?set=<slug>.
const Exam = () => {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get("set");
  const studySet = getStudySetBySlug(slug);
  const vocabSet = useSelector(selectVocabSet(slug));
  const words = useMemo(() => vocabSet?.words ?? [], [vocabSet]);
  const title = studySet?.title ?? vocabSet?.title ?? "Study set";
  const color = studySet ? getSetColor(studySet.id) : undefined;
  const backTo = studySet ? `/?set=${encodeURIComponent(studySet.slug)}&method=exam` : "/";
  // Bumped by "Take a new exam": ExamForm is keyed on it, so a fresh exam
  // with no answers is built.
  const [attempt, setAttempt] = useState(0);

  const retake = () => {
    setAttempt((current) => current + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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

      {!words.some((entry) => entry.definition) ? (
        <p className="exam__empty">This study set has no words yet.</p>
      ) : (
        <ExamForm key={`${slug}-${attempt}`} words={words} slug={slug} onRetake={retake} />
      )}
    </main>
  );
};

export default Exam;
