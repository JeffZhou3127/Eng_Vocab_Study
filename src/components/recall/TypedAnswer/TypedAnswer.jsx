import { useEffect, useId, useRef, useState } from "react";
import "./TypedAnswer.css";

// An optional box under a flashcard where the user types their answer before
// flipping. It is never graded: once the card is flipped the box turns
// read-only so the user can compare it with the card's back. Recall keys it
// per card, so every card starts with an empty box. `onChange` gets the text
// as it is typed, so Recall can show it with the session's answers.
const TypedAnswer = ({ flipped, onFlip, onChange }) => {
  const [text, setText] = useState("");
  const inputRef = useRef(null);
  const id = useId();

  // Ready to type as soon as the card shows.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Enter flips the card (Shift+Enter adds a line). Leaving the box lets the
  // page's Space and arrow-key shortcuts work again.
  const handleKeyDown = (event) => {
    if (event.key !== "Enter" || event.shiftKey || flipped) return;
    event.preventDefault();
    inputRef.current?.blur();
    onFlip();
  };

  return (
    <div className={`typed-answer${flipped ? " typed-answer--revealed" : ""}`}>
      <label className="typed-answer__label" htmlFor={id}>
        Your answer
      </label>
      {flipped && text.trim() === "" ? (
        <p className="typed-answer__empty">(nothing typed)</p>
      ) : (
        <textarea
          id={id}
          ref={inputRef}
          className="typed-answer__input"
          rows={2}
          value={text}
          readOnly={flipped}
          placeholder="Type what you remember, then press Enter to flip"
          onChange={(event) => {
            setText(event.target.value);
            onChange?.(event.target.value);
          }}
          onKeyDown={handleKeyDown}
        />
      )}
    </div>
  );
};

export default TypedAnswer;
