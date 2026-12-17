import { Answer } from "../Flashcard/Flashcard.jsx";
import { recallRatings } from "../../../data/recallRatings.js";
import "./RecallAnswerList.css";

// What the card asked: a concept card's question, the answer for a reversed
// card, or the term. The wording matches the Flashcard's front.
const Prompt = ({ card, field }) => {
  if (card.prompt) {
    return (
      <>
        <p className="recall-answer-list__question">{card.term}</p>
        <p className="recall-answer-list__term recall-answer-list__term--text">{card.prompt}</p>
      </>
    );
  }
  if (card.reversed) {
    return (
      <>
        <p className="recall-answer-list__question">{card.reverseQuestion ?? field.reverseQuestion}</p>
        <div className="recall-answer-list__term recall-answer-list__term--text">
          <Answer card={card} />
        </div>
      </>
    );
  }
  return (
    <>
      <p className="recall-answer-list__question">{card.question ?? field.question}</p>
      <p className="recall-answer-list__term">{card.term}</p>
    </>
  );
};

// Every card rated in a Recall session, top to bottom: what it asked, how the
// user rated it (and what they typed, if anything) and the answer.
// `items` is [{ card, rating, typed }] in the order the cards were first rated;
// `field` is the recallFields item being tested.
const RecallAnswerList = ({ items, field }) => (
  <ol className="recall-answer-list">
    {items.map(({ card, rating: ratingKey, typed }, index) => {
      const rating = recallRatings.find((item) => item.key === ratingKey);
      return (
        <li key={card.id} className="recall-answer-list__item" style={{ "--rate-color": rating?.color }}>
          <span className="recall-answer-list__number" aria-hidden="true">
            {index + 1}
          </span>
          <div className="recall-answer-list__body">
            <Prompt card={card} field={field} />
            <div className="recall-answer-list__row">
              <span className="recall-answer-list__label">Your answer</span>
              <div className="recall-answer-list__yours">
                <span className="recall-answer-list__rating">{rating?.label}</span>
                {typed && <p className="recall-answer-list__typed">{typed}</p>}
              </div>
            </div>
            <div className="recall-answer-list__row">
              <span className="recall-answer-list__label">Answer</span>
              <div className="recall-answer-list__answer">
                {card.reversed ? <p className="recall-answer-list__answer-term">{card.term}</p> : <Answer card={card} />}
              </div>
            </div>
          </div>
        </li>
      );
    })}
  </ol>
);

export default RecallAnswerList;
