import "./ReviewMethodCard.css";

const ReviewMethodCard = ({ title, description, icon, color, selected, onSelect }) => {
  const className = selected
    ? "review-method-card review-method-card--selected"
    : "review-method-card";

  return (
    <button
      type="button"
      className={className}
      aria-pressed={selected}
      style={{ "--method-color": color }}
      onClick={onSelect}
    >
      <span
        className="review-method-card__icon"
        style={{ "--icon": `url("${icon}")` }}
        aria-hidden="true"
      />
      <span className="review-method-card__title">{title}</span>
      <span className="review-method-card__description">{description}</span>
    </button>
  );
};

export default ReviewMethodCard;
