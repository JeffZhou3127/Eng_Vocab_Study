import { useId } from "react";
import { formatPoints } from "../../../utils/examGrade.js";
import "./ExamSection.css";

// One section of the exam form: numbered title, answered count, instructions,
// then the section's questions as children. After grading, `score`
// ({ earned, possible } points) replaces the answered count.
const ExamSection = ({ number, title, instructions, answered, total, score, children }) => {
  const titleId = useId();

  return (
    <section className="exam-section" aria-labelledby={titleId}>
      <div className="exam-section__header">
        <h2 id={titleId} className="exam-section__title">
          <span className="exam-section__number">Section {number}</span>
          {title}
        </h2>
        {score ? (
          <p className="exam-section__progress exam-section__progress--score">
            {formatPoints(score.earned)} / {formatPoints(score.possible)} points
          </p>
        ) : (
          <p className="exam-section__progress">
            {answered} / {total} answered
          </p>
        )}
      </div>
      <p className="exam-section__instructions">{instructions}</p>
      {children}
    </section>
  );
};

export default ExamSection;
