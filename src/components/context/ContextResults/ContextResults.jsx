import { useEffect, useRef } from "react";
import Confetti from "../../common/Confetti/Confetti.jsx";
import { meetsCelebration } from "../../../data/celebration.js";
import { plainSentence } from "../../../utils/contextQuiz.js";
import "./ContextResults.css";

const RADIUS = 50;

// Result statuses in ring order (starting at the top), with their colors.
const statuses = [
  { key: "correct", label: "Correct", color: "var(--rating-remembered)" },
  { key: "close", label: "Close", color: "var(--rating-close)" },
  { key: "wrong", label: "Wrong", color: "var(--rating-forgot)" },
];

// The question's sentence or term, or for a Bio question without one, a
// short summary of its model (if any).
const subjectText = (question) => {
  if (!question.subject) return question.summary ?? "";
  return question.subject.kind === "blank"
    ? plainSentence(question.subject.text.replace(/\[(.+?)\]/, "_____"))
    : plainSentence(question.subject.text);
};

// End-of-quiz summary: a ring split into correct, close (typed with a
// misspelling) and wrong answers, the questions to review, and buttons to take
// another quiz of the same length or pick a new length.
// `results[i]` is { response, status } for `questions[i]`. A high enough share
// correct showers confetti themed on `course` (celebration.js).
const ContextResults = ({ questions, results, course, onRetry, onChangeLength }) => {
  const buttonRef = useRef(null);

  useEffect(() => {
    buttonRef.current?.focus();
  }, []);

  const total = questions.length;
  const counts = Object.fromEntries(statuses.map((status) => [status.key, 0]));
  questions.forEach((_, index) => {
    counts[results[index]?.status ?? "wrong"] += 1;
  });
  const percent = (key) => (total > 0 ? Math.round((counts[key] / total) * 100) : 0);

  const arcs = statuses
    .map((status, index) => ({
      status,
      share: total > 0 ? (counts[status.key] / total) * 100 : 0,
      start: statuses.slice(0, index).reduce((sum, item) => sum + (total > 0 ? (counts[item.key] / total) * 100 : 0), 0),
    }))
    .filter((arc) => arc.share > 0);

  const review = questions
    .map((question, index) => ({ question, result: results[index] }))
    .filter(({ result }) => result?.status !== "correct");

  return (
    <section className="context-results" aria-label="Results">
      {total > 0 && meetsCelebration("context", (counts.correct / total) * 100) && <Confetti course={course} />}
      <div className="context-results__score">
        <svg className="context-results__ring" viewBox="0 0 120 120" aria-hidden="true">
          <circle className="context-results__track" cx="60" cy="60" r={RADIUS} />
          {arcs.map(({ status, share, start }) => (
            <circle
              key={status.key}
              className="context-results__arc"
              cx="60"
              cy="60"
              r={RADIUS}
              pathLength="100"
              stroke={status.color}
              strokeDasharray={`${share} 100`}
              strokeDashoffset={-start}
            />
          ))}
        </svg>
        <ul className="context-results__stats">
          {statuses.map((status) => (
            <li key={status.key} className="context-results__stat" style={{ "--status-color": status.color }}>
              <span className="context-results__stat-percent">{percent(status.key)}%</span>
              <span className="context-results__stat-label">{status.label}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="context-results__summary">
        {counts.correct} correct, {counts.close} close, {counts.wrong} wrong out of {total}
      </p>

      {review.length > 0 && (
        <div className="context-results__missed">
          <h2 className="context-results__missed-title">Review</h2>
          <ul className="context-results__list">
            {review.map(({ question, result }) => (
              <li
                key={question.id}
                className={`context-results__item context-results__item--${result?.status ?? "wrong"}`}
              >
                <p className="context-results__prompt">{question.prompt}</p>
                {subjectText(question) && <p className="context-results__subject">{subjectText(question)}</p>}
                <p className="context-results__answers">
                  <span className="context-results__yours">
                    Your answer: {result?.response ?? "none"}
                    {result?.status === "close" && " (check the spelling)"}
                  </span>
                  <span className="context-results__correct">Answer: {question.answer}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="context-results__actions">
        <button ref={buttonRef} type="button" className="context-results__again" onClick={onRetry}>
          Practice Again
        </button>
        <button type="button" className="context-results__length" onClick={onChangeLength}>
          Change length
        </button>
      </div>
    </section>
  );
};

export default ContextResults;
