import "./ExamMark.css";

// After grading, shows whether an answer was right, and the correct answer
// when it wasn't. `inline` fits it into running text (the story blanks).
const ExamMark = ({ correct, answer, inline = false }) => (
  <span
    className={[
      "exam-mark",
      correct ? "exam-mark--correct" : "exam-mark--wrong",
      inline && "exam-mark--inline",
    ]
      .filter(Boolean)
      .join(" ")}
  >
    <span className="exam-mark__icon" role="img" aria-label={correct ? "Correct" : "Incorrect. Answer:"}>
      {correct ? "✓" : "✗"}
    </span>
    {!correct && <span className="exam-mark__answer">{answer}</span>}
  </span>
);

export default ExamMark;
