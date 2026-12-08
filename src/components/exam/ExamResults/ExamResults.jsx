import { formatPoints } from "../../../utils/examGrade.js";
import "./ExamResults.css";

// Grade colors: A and B green, C and D yellow, F red.
const gradeTones = { A: "good", B: "good", C: "fair", D: "fair", F: "poor" };

// The graded exam: letter grade, total points and percentage, points per
// section (`sections` is [{ key, number, title, earned, possible }]), and a
// button to take a new exam.
const ExamResults = ({ result, sections, onRetake, ref }) => (
  <section ref={ref} className="exam-results" tabIndex={-1} aria-label="Exam results">
    <p className="exam-results__label">Your grade</p>
    <p className={`exam-results__grade exam-results__grade--${gradeTones[result.grade[0]]}`}>{result.grade}</p>
    <p className="exam-results__score">
      {formatPoints(result.earned)} / {formatPoints(result.possible)} points
      <span className="exam-results__percent">{Math.round(result.percent)}%</span>
    </p>
    <ul className="exam-results__sections">
      {sections.map((section) => (
        <li key={section.key} className="exam-results__section">
          <span className="exam-results__section-name">
            <span className="exam-results__section-number">Section {section.number}</span>
            {section.title}
          </span>
          <span className="exam-results__section-points">
            {formatPoints(section.earned)} / {formatPoints(section.possible)}
          </span>
        </li>
      ))}
    </ul>
    <button type="button" className="exam-results__retake" onClick={onRetake}>
      Take a new exam
    </button>
  </section>
);

export default ExamResults;
