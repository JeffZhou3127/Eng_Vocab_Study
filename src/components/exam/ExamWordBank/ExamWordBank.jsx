import { useId } from "react";
import "./ExamWordBank.css";

// A sticky side panel beside the matching table listing every word option.
// Words already picked are crossed out, and ones picked more than once are
// flagged, so a word isn't reused by accident. It is only a guide: nothing
// stops a word from being picked twice. `counts` maps a word to its uses.
const ExamWordBank = ({ words, counts }) => {
  const titleId = useId();
  const usedTotal = words.filter((word) => counts[word]).length;

  return (
    <aside className="exam-word-bank" aria-labelledby={titleId}>
      <div className="exam-word-bank__header">
        <h3 id={titleId} className="exam-word-bank__title">
          Word bank
        </h3>
        <span className="exam-word-bank__count">
          {usedTotal} / {words.length} used
        </span>
      </div>
      <ul className="exam-word-bank__words">
        {words.map((word) => {
          const uses = counts[word] ?? 0;
          const modifier =
            uses > 1 ? " exam-word-bank__word--repeated" : uses === 1 ? " exam-word-bank__word--used" : "";
          return (
            <li key={word} className={`exam-word-bank__word${modifier}`}>
              <span className="exam-word-bank__text">{word}</span>
              {uses > 1 && <span className="exam-word-bank__uses">×{uses}</span>}
              {uses > 0 && (
                <span className="exam-word-bank__sr">{uses > 1 ? `, used ${uses} times` : ", used"}</span>
              )}
            </li>
          );
        })}
      </ul>
    </aside>
  );
};

export default ExamWordBank;
