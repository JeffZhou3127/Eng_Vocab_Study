import { getCardContributors, joinNames } from "../../../utils/credits.js";
import "./StudySetCards.css";

// The "By …" line names the set's `credits` (all but previewExclusive ones),
// cut short with an ellipsis if it doesn't fit: the Credits dropdown in the
// review-method popup lists everyone in full.
const StudySetCards = ({ title, description, credits, course, color, disabled = false, onClick }) => {
  const contributors = getCardContributors(credits);

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick?.();
    }
  };

  return (
    <div
      className={`study-set-card${disabled ? " study-set-card--disabled" : ""}`}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      style={{ "--set-color": color, "--course-color": course.color }}
      onClick={disabled ? undefined : onClick}
      onKeyDown={disabled ? undefined : handleKeyDown}
    >
      <h3 className="study-set-card__title">{title}</h3>
      <p className="study-set-card__course">📚 {course.name}</p>
      <p className="study-set-card__description">{description}</p>
      {contributors.length > 0 && (
        <p className="study-set-card__author" title={`By ${joinNames(contributors)}`}>
          ✏️ By {joinNames(contributors)}
        </p>
      )}
    </div>
  );
};

export default StudySetCards;
