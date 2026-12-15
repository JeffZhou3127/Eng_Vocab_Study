import { useEffect, useId, useRef, useState } from "react";
import "./SetNote.css";

// A blue "Note ?" button on a study set card. Hovering or focusing it shows
// `text` in a popover; clicking pins it open until another click, Escape or a
// click elsewhere. Its clicks and keys stop at the button so they don't open
// the card.
const SetNote = ({ text }) => {
  const [pinned, setPinned] = useState(false);
  const rootRef = useRef(null);
  const popoverId = useId();

  useEffect(() => {
    if (!pinned) return undefined;
    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setPinned(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setPinned(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [pinned]);

  const stop = (event) => event.stopPropagation();

  return (
    <span ref={rootRef} className={`set-note${pinned ? " set-note--open" : ""}`} onClick={stop}>
      <button
        type="button"
        className="set-note__button"
        aria-expanded={pinned}
        aria-describedby={popoverId}
        onClick={() => setPinned((value) => !value)}
        onKeyDown={stop}
      >
        Note
        <span className="set-note__icon" aria-hidden="true">
          ?
        </span>
      </button>
      <span id={popoverId} role="tooltip" className="set-note__popover">
        {text}
      </span>
    </span>
  );
};

export default SetNote;
