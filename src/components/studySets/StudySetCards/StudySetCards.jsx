import "./StudySetCards.css";

const StudySetCards = ({ title, description, author, course, color, disabled = false, onClick }) => {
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
      {author && <p className="study-set-card__author">✏️ Created by {author}</p>}
    </div>
  );
};

export default StudySetCards;
