import { useEffect, useRef } from "react";
import "./ResultsAnswers.css";

// The "Show answers" page of a results screen (Recall and Context): a "Back to
// results" button, a heading with a one-line summary, then the list passed as
// children. It scrolls into view and focuses the back button when it opens.
const ResultsAnswers = ({ summary, onBack, children }) => {
  const sectionRef = useRef(null);
  const backRef = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    sectionRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    backRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section ref={sectionRef} className="results-answers" aria-labelledby="results-answers-title">
      <button ref={backRef} type="button" className="results-answers__back" onClick={onBack}>
        <span className="results-answers__arrow" aria-hidden="true">
          ←
        </span>
        Back to results
      </button>
      <header className="results-answers__header">
        <h2 id="results-answers-title" className="results-answers__title">
          Your answers
        </h2>
        <p className="results-answers__summary">{summary}</p>
      </header>
      {children}
    </section>
  );
};

export default ResultsAnswers;
