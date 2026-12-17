import { useEffect, useRef, useState } from "react";
import Confetti from "../../common/Confetti/Confetti.jsx";
import ResultsAnswers from "../../common/ResultsAnswers/ResultsAnswers.jsx";
import RecallAnswerList from "../RecallAnswerList/RecallAnswerList.jsx";
import { meetsCelebration } from "../../../data/celebration.js";
import { recallRatings, resultsOrder } from "../../../data/recallRatings.js";
import "./RecallResults.css";

const SWEEP_SECONDS = 1.2;
const RADIUS = 50;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Counts from 0 up to `target` over `seconds`, easing out. Jumps straight to
// the target when the user prefers reduced motion.
const useCountUp = (target, seconds) => {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));

  useEffect(() => {
    // With reduced motion the initial state is already the target.
    if (prefersReducedMotion()) return undefined;
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / (seconds * 1000), 1);
      const eased = 1 - (1 - progress) ** 3;
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, seconds]);

  return value;
};

const Stat = ({ rating, percent }) => {
  const value = useCountUp(percent, SWEEP_SECONDS);
  return (
    <li className="recall-results__stat" style={{ "--rate-color": rating.color }}>
      <span className="recall-results__percent">{value}%</span>
      <span className="recall-results__stat-label">{rating.label}</span>
    </li>
  );
};

const percentOf = (count, total) => (total > 0 ? Math.round((count / total) * 100) : 0);

// Weakest first: the lowest share remembered, then the most not remembered.
const byWeakest = (a, b) =>
  a.counts.remembered / a.total - b.counts.remembered / b.total ||
  b.counts.forgot / b.total - a.counts.forgot / a.total;

// One row per studied list: a bar split by rating and the counts. The
// weakest list(s) are marked "Practice next" unless every card was remembered.
const ListResults = ({ results, ratings }) => {
  const sorted = [...results].sort(byWeakest);
  const weakest = sorted[0];
  const needsPractice = (result) =>
    result.counts.remembered < result.total && byWeakest(result, weakest) === 0;

  return (
    <div className="recall-results__lists">
      <h3 className="recall-results__lists-title">By list, weakest first</h3>
      <ol className="recall-results__list-rows">
        {sorted.map((result) => (
          <li
            key={result.list}
            className={`recall-results__list${needsPractice(result) ? " recall-results__list--weak" : ""}`}
          >
            <div className="recall-results__list-head">
              <span className="recall-results__list-name">{result.list}</span>
              {needsPractice(result) && <span className="recall-results__list-badge">Practice next</span>}
              <span className="recall-results__list-score">
                {percentOf(result.counts.remembered, result.total)}%
              </span>
            </div>
            <div className="recall-results__list-bar" aria-hidden="true">
              {ratings.map((rating) =>
                result.counts[rating.key] > 0 ? (
                  <span
                    key={rating.key}
                    className="recall-results__list-segment"
                    style={{
                      width: `${(result.counts[rating.key] / result.total) * 100}%`,
                      background: rating.color,
                    }}
                  />
                ) : null,
              )}
            </div>
            <p className="recall-results__list-detail">
              {ratings.map((rating) => (
                <span key={rating.key} style={{ "--rate-color": rating.color }}>
                  {result.counts[rating.key]} {rating.label.toLowerCase()}
                </span>
              ))}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
};

// End-of-deck summary: a ring split by how the cards were rated, the
// percentages inside it, a per-list breakdown for combined sets and a
// Practice Again button. `counts` is { forgot, close, remembered };
// `listResults` is [{ list, counts, total }]. A high enough share remembered
// showers confetti themed on `course` (celebration.js). "Show answers" swaps
// in every rated card (`items`, see RecallAnswerList); the results stay
// mounted but hidden meanwhile, so going back doesn't replay them.
const RecallResults = ({ counts, total, listResults = [], course, items = [], field, onPracticeAgain }) => {
  const buttonRef = useRef(null);
  const showRef = useRef(null);
  const [showAnswers, setShowAnswers] = useState(false);

  const backToResults = () => {
    setShowAnswers(false);
    requestAnimationFrame(() => showRef.current?.focus());
  };

  useEffect(() => {
    buttonRef.current?.focus();
  }, []);

  const ratings = resultsOrder.map((key) => recallRatings.find((rating) => rating.key === key));

  // Lay the arcs end to end around the ring; each one starts animating when
  // the previous one finishes, so the ring sweeps around once.
  const shares = ratings.map((rating) => (total > 0 ? (counts[rating.key] / total) * 100 : 0));
  const arcs = ratings
    .map((rating, index) => ({
      rating,
      share: shares[index],
      start: shares.slice(0, index).reduce((sum, share) => sum + share, 0),
    }))
    .filter((arc) => arc.share > 0);

  return (
    <>
      <section className="recall-results" aria-label="Results" hidden={showAnswers}>
        {total > 0 && meetsCelebration("recall", (counts.remembered / total) * 100) && <Confetti course={course} />}
        <div className="recall-results__wheel">
          <svg className="recall-results__ring" viewBox="0 0 120 120" aria-hidden="true">
            <circle className="recall-results__track" cx="60" cy="60" r={RADIUS} />
            {arcs.map(({ rating, share, start }) => (
              <circle
                key={rating.key}
                className="recall-results__arc"
                cx="60"
                cy="60"
                r={RADIUS}
                pathLength="100"
                stroke={rating.color}
                strokeDasharray={`${share} 100`}
                strokeDashoffset={-start}
                style={{
                  animationDuration: `${(SWEEP_SECONDS * share) / 100}s`,
                  animationDelay: `${(SWEEP_SECONDS * start) / 100}s`,
                }}
              />
            ))}
          </svg>
          <ul className="recall-results__stats">
            {ratings.map((rating) => (
              <Stat
                key={rating.key}
                rating={rating}
                percent={percentOf(counts[rating.key], total)}
              />
            ))}
          </ul>
        </div>
        <p className="recall-results__summary">
          {counts.remembered} of {total} remembered
        </p>
        {listResults.length > 0 && <ListResults results={listResults} ratings={ratings} />}
        <div className="recall-results__actions">
          {items.length > 0 && (
            <button ref={showRef} type="button" className="recall-results__show" onClick={() => setShowAnswers(true)}>
              Show answers
            </button>
          )}
          <button ref={buttonRef} type="button" className="recall-results__again" onClick={onPracticeAgain}>
            Practice Again
          </button>
        </div>
      </section>
      {showAnswers && (
        <ResultsAnswers summary={`${items.length} ${items.length === 1 ? "card" : "cards"}`} onBack={backToResults}>
          <RecallAnswerList items={items} field={field} />
        </ResultsAnswers>
      )}
    </>
  );
};

export default RecallResults;
