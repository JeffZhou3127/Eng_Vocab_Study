import WordChips from "../../vocab/WordChips/WordChips.jsx";
import "./Flashcard.css";

// The word or root being studied.
const Term = ({ card, small = false }) => (
  <span className={small ? "flashcard__back-word" : "flashcard__word"}>{card.term}</span>
);

// The answer for the field being tested: chips for synonyms/antonyms, a
// numbered list for a word with several senses, text otherwise. Also used by
// RecallAnswerList.
export const Answer = ({ card }) => {
  if (Array.isArray(card.value)) {
    return <WordChips words={card.value} variant={card.fieldKey === "antonyms" ? "antonym" : "synonym"} />;
  }
  if (card.parts) {
    return (
      <ol className="flashcard__parts">
        {card.parts.map((part, index) => (
          <li key={index} className="flashcard__text">
            {part}
          </li>
        ))}
      </ol>
    );
  }
  return <p className="flashcard__text">{card.value}</p>;
};

// A flashcard built by buildDeck. A normal card shows the term on the front and
// the answer on the back; a reversed card swaps them. `field` is an item of
// recallFields. It is a div with role="button" because the answer can hold
// lists, which a <button> may not contain. Space is handled by the Recall view
// for the whole page; Enter is handled here. When `flashColor` is set the card
// flashes that color (the rating just picked). A concept card (with `prompt`)
// shows its question on the front under the concept's name, and repeats the
// question above the answer on the back.
const Flashcard = ({ card, field, flipped, flashColor = null, onFlip }) => {
  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      onFlip();
    }
  };

  // A card can override the field's wording (e.g. "from <word>" root cards).
  const question = card.question ?? field.question;
  const reverseQuestion = card.reverseQuestion ?? field.reverseQuestion;
  const revealedLabel = card.reversed ? (card.termKind === "root" ? "Root" : "Word") : (card.answerLabel ?? field.answerLabel);

  return (
    <div
      role="button"
      tabIndex={0}
      className={`flashcard${flipped ? " flashcard--flipped" : ""}${flashColor ? " flashcard--flash" : ""}`}
      style={flashColor ? { "--flash-color": flashColor } : undefined}
      aria-pressed={flipped}
      onClick={onFlip}
      onKeyDown={handleKeyDown}
    >
      <div className="flashcard__inner">
        <div className="flashcard__face flashcard__face--front" aria-hidden={flipped}>
          {card.prompt ? (
            <>
              <span className="flashcard__question">{card.term}</span>
              <p className="flashcard__prompt-text">{card.prompt}</p>
            </>
          ) : card.reversed ? (
            <div className="flashcard__prompt">
              <Answer card={card} />
            </div>
          ) : (
            <Term card={card} />
          )}
          {!card.prompt && (
            <span className="flashcard__question">{card.reversed ? reverseQuestion : question}</span>
          )}
        </div>
        <div className="flashcard__face flashcard__face--back" aria-hidden={!flipped}>
          <div className="flashcard__back-header">
            {card.reversed ? <span /> : <Term card={card} small />}
            <span className="flashcard__label">{revealedLabel}</span>
          </div>
          {card.prompt && <p className="flashcard__asked">{card.prompt}</p>}
          <div className="flashcard__answer">
            {card.reversed ? <Term card={card} /> : <Answer card={card} />}
          </div>
          {card.sources && (
            <p className="flashcard__sources">Seen in: {card.sources.join(", ")}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Flashcard;
