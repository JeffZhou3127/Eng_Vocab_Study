import Confetti from "../../common/Confetti/Confetti.jsx";
import { meetsCelebration } from "../../../data/celebration.js";
import { formatPoints, letterGrade } from "../../../utils/examGrade.js";
import "./ExamResults.css";

// Grade colors: A and B green, C and D yellow, F red.
const gradeTones = { A: "good", B: "good", C: "fair", D: "fair", F: "poor" };

// The graded exam: letter grade, total points and percentage, points per
// section (`sections` is [{ key, number, title, earned, possible }]; Bio
// leaves out `number`, listing kinds of question instead), and a
// button to take a new exam. `freeResponse` ({ earned, share, percentWithout },
// Bio only) says how much of the score came from automatically credited free
// responses and what it would be without them; `note` is shown under that.
// A high enough score showers confetti themed on `course` (celebration.js).
const ExamResults = ({ result, sections, freeResponse, note, course, onRetake, ref }) => (
  <section ref={ref} className="exam-results" tabIndex={-1} aria-label="Exam results">
    {meetsCelebration("exam", result.percent) && <Confetti course={course} />}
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
            {section.number && <span className="exam-results__section-number">Section {section.number}</span>}
            {section.title}
          </span>
          <span className="exam-results__section-points">
            {formatPoints(section.earned)} / {formatPoints(section.possible)}
          </span>
        </li>
      ))}
    </ul>
    {freeResponse && (
      <div className="exam-results__free">
        <p>
          <strong>{formatPoints(freeResponse.earned)}</strong> of your {formatPoints(result.earned)} points (
          {Math.round(freeResponse.share)}%) are from free response, which gets full credit automatically.
        </p>
        <p>
          Without free response, your score is <strong>{Math.round(freeResponse.percentWithout)}%</strong> (
          {letterGrade(Math.round(freeResponse.percentWithout * 100) / 100)}).
        </p>
        {note && <p className="exam-results__note">{note}</p>}
      </div>
    )}
    <button type="button" className="exam-results__retake" onClick={onRetake}>
      Take a new exam
    </button>
  </section>
);

export default ExamResults;
