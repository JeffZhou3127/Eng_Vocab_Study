import "./StudySetCards.css";

const StudySetCards = ({ title, description, author, color, onClick }) => {
  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick?.();
    }
  };

  return (
    <div
      className="study-set-card"
      role="button"
      tabIndex={0}
      style={{ "--set-color": color }}
      onClick={onClick}
      onKeyDown={handleKeyDown}
    >
      <h3 className="study-set-card__title">{title}</h3>
      <p className="study-set-card__description">{description}</p>
      <p className="study-set-card__author">✏️ {author}</p>
    </div>
  );
};

export default StudySetCards;
