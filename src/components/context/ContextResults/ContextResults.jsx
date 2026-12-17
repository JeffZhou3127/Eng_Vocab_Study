import { useEffect, useRef, useState } from "react";
import Confetti from "../../common/Confetti/Confetti.jsx";
import ListBreakdown from "../../common/ListBreakdown/ListBreakdown.jsx";
import ResultsAnswers from "../../common/ResultsAnswers/ResultsAnswers.jsx";
import ContextAnswerList from "../ContextAnswerList/ContextAnswerList.jsx";
import { meetsCelebration } from "../../../data/celebration.js";
import "./ContextResults.css";

const RADIUS = 50;

// Result statuses in ring order (starting at the top), with their colors.
const statuses = [
  { key: "correct", label: "Correct", color: "var(--rating-remembered)" },
  { key: "close", label: "Close", color: "var(--rating-close)" },
  { key: "wrong", label: "Wrong", color: "var(--rating-forgot)" },
];

// End-of-quiz summary: a ring split into correct, close (typed with a
// misspelling) and wrong answers, a per-list breakdown for combined sets
// (`listResults`, [{ list, counts, total }], named by `listNoun`) and buttons to take
// another quiz of the same length or pick a new length. "Show answers" swaps
// in every question with both answers; the results stay mounted but hidden
// meanwhile, so going back doesn't replay them.
// `results[i]` is { response, status } for `questions[i]`. A high enough share
// correct showers confetti themed on `course` (celebration.js).
const ContextResults = ({ questions, results, listResults = [], listNoun, course, onRetry, onChangeLength }) => {
  const buttonRef = useRef(null);
  const showRef = useRef(null);
  const [showAnswers, setShowAnswers] = useState(false);

  useEffect(() => {
    buttonRef.current?.focus();
  }, []);

  const backToResults = () => {
    setShowAnswers(false);
    requestAnimationFrame(() => showRef.current?.focus());
  };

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

  const items = questions.map((question, index) => ({ question, result: results[index], number: index + 1 }));

  return (
    <>
      <section className="context-results" aria-label="Results" hidden={showAnswers}>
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
        {listResults.length > 0 && (
          <ListBreakdown results={listResults} outcomes={statuses} goodKey="correct" badKey="wrong" noun={listNoun} />
        )}

        <div className="context-results__actions">
          {total > 0 && (
            <button ref={showRef} type="button" className="context-results__length" onClick={() => setShowAnswers(true)}>
              Show answers
            </button>
          )}
          <button type="button" className="context-results__length" onClick={onChangeLength}>
            Change length
          </button>
          <button ref={buttonRef} type="button" className="context-results__again" onClick={onRetry}>
            Practice Again
          </button>
        </div>
      </section>
      {showAnswers && (
        <ResultsAnswers summary={`${total} ${total === 1 ? "question" : "questions"}`} onBack={backToResults}>
          <ContextAnswerList items={items} />
        </ResultsAnswers>
      )}
    </>
  );
};

export default ContextResults;
