import "./StudySetCards.css";

const StudySetCards = ({ title, description, author }) => {
  return (
    <div className="study-set-card" tabIndex={0}>
      <h3 className="study-set-card__title">{title}</h3>
      <p className="study-set-card__description">{description}</p>
      <p className="study-set-card__author">✏️ {author}</p>
    </div>
  );
};

export default StudySetCards;
