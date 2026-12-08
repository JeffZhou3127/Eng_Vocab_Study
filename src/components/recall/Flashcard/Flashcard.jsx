import WordChips from "../../vocab/WordChips/WordChips.jsx";
import "./Flashcard.css";

const NoneListed = () => <span className="flashcard__none">None listed</span>;

// The answer side of the card for the field being tested.
const Answer = ({ entry, fieldKey }) => {
  const value = entry[fieldKey];

  if (fieldKey === "synonyms" || fieldKey === "antonyms") {
    return value.length > 0 ? (
      <WordChips words={value} variant={fieldKey === "synonyms" ? "synonym" : "antonym"} />
    ) : (
      <NoneListed />
    );
  }

  if (fieldKey === "roots") {
    return value.length > 0 ? (
      <ul className="flashcard__roots">
        {value.map((root) => (
          <li key={root}>{root}</li>
        ))}
      </ul>
    ) : (
      <NoneListed />
    );
  }

  return value ? <p className="flashcard__text">{value}</p> : <NoneListed />;
};

// A flashcard: the word and a question on the front, the answer on the back.
// `field` is an item of recallFields. It is a div with role="button" because
// the answer can hold lists, which a <button> may not contain. Space is handled
// by the Recall view for the whole page; Enter is handled here.
const Flashcard = ({ entry, field, flipped, onFlip }) => {
  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      onFlip();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className={`flashcard${flipped ? " flashcard--flipped" : ""}`}
      aria-pressed={flipped}
      onClick={onFlip}
      onKeyDown={handleKeyDown}
    >
      <div className="flashcard__inner">
        <div className="flashcard__face flashcard__face--front" aria-hidden={flipped}>
          <span className="flashcard__word">{entry.word}</span>
          <span className="flashcard__question">{field.question}</span>
        </div>
        <div className="flashcard__face flashcard__face--back" aria-hidden={!flipped}>
          <div className="flashcard__back-header">
            <span className="flashcard__back-word">{entry.word}</span>
            <span className="flashcard__label">{field.label}</span>
          </div>
          <div className="flashcard__answer">
            <Answer entry={entry} fieldKey={field.key} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Flashcard;
