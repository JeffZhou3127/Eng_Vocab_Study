import { useEffect, useRef, useState } from "react";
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

// End-of-deck summary: a ring split by how the cards were rated, the
// percentages inside it, and a Practice Again button.
// `counts` is { forgot, close, remembered }.
const RecallResults = ({ counts, total, onPracticeAgain }) => {
  const buttonRef = useRef(null);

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
    <section className="recall-results" aria-label="Results">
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
              percent={total > 0 ? Math.round((counts[rating.key] / total) * 100) : 0}
            />
          ))}
        </ul>
      </div>
      <p className="recall-results__summary">
        {counts.remembered} of {total} remembered
      </p>
      <button ref={buttonRef} type="button" className="recall-results__again" onClick={onPracticeAgain}>
        Practice Again
      </button>
    </section>
  );
};

export default RecallResults;
