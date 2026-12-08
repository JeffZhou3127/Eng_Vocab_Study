import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import BackButton from "../../components/common/BackButton/BackButton.jsx";
import Flashcard from "../../components/recall/Flashcard/Flashcard.jsx";
import { getStudySetBySlug } from "../../data/studySets.js";
import { recallFields, getRecallField, DEFAULT_RECALL_FIELD } from "../../data/recallFields.js";
import { selectVocabSet } from "../../store/vocabSlice.js";
import { getSetColor } from "../../utils/setColor.js";
import { shuffle } from "../../utils/shuffle.js";
import "./Recall.css";

const isTypingTarget = (target) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

const inOrder = (words) => words.map((_, index) => index);

// Flashcard review of a study set. The set comes from ?set=<slug>.
const Recall = () => {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get("set");
  const studySet = getStudySetBySlug(slug);
  const vocabSet = useSelector(selectVocabSet(slug));
  const words = vocabSet?.words ?? [];
  const title = studySet?.title ?? vocabSet?.title ?? "Study set";
  const color = studySet ? getSetColor(studySet.id) : undefined;
  const backTo = studySet ? `/?set=${encodeURIComponent(studySet.slug)}&method=recall` : "/";

  const [fieldKey, setFieldKey] = useState(DEFAULT_RECALL_FIELD);
  const [shuffled, setShuffled] = useState(false);
  const [order, setOrder] = useState(() => inOrder(words));
  const [position, setPosition] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Fall back to the natural order if the words changed under the saved order.
  const deck = order.length === words.length ? order : inOrder(words);
  const current = words[deck[position]] ?? words[0];
  const field = getRecallField(fieldKey);

  // Space flips the card anywhere on the page. preventDefault stops the page
  // from scrolling and a focused button from being pressed.
  useEffect(() => {
    if (words.length === 0) return undefined;

    const handleKeyDown = (event) => {
      if (event.code !== "Space" || isTypingTarget(event.target)) return;
      event.preventDefault();
      if (!event.repeat) setFlipped((value) => !value);
    };
    const handleKeyUp = (event) => {
      if (event.code === "Space" && !isTypingTarget(event.target)) event.preventDefault();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [words.length]);

  const selectField = (key) => {
    setFieldKey(key);
    setFlipped(false);
  };

  const toggleShuffle = () => {
    const next = !shuffled;
    setShuffled(next);
    setOrder(next ? shuffle(inOrder(words)) : inOrder(words));
    setPosition(0);
    setFlipped(false);
  };

  const goNext = () => {
    if (position + 1 < deck.length) {
      setPosition(position + 1);
    } else {
      if (shuffled) setOrder(shuffle(inOrder(words)));
      setPosition(0);
    }
    setFlipped(false);
  };

  return (
    <main className="recall" style={{ "--set-color": color, "--method-color": "var(--method-recall)" }}>
      <BackButton to={backTo}>Back to study sets</BackButton>
      <header className="recall__header">
        <h1 className="recall__title">
          <span className="recall__highlight">{title}</span>
        </h1>
        <p className="recall__subtitle">
          <span className="recall__method">Recall</span>
          {words.length} {words.length === 1 ? "word" : "words"}
        </p>
      </header>
      {words.length > 0 ? (
        <>
          <div className="recall__toolbar">
            <div className="recall__fields" role="radiogroup" aria-label="Test on">
              <span className="recall__fields-label" aria-hidden="true">
                Test on
              </span>
              {recallFields.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="radio"
                  aria-checked={item.key === fieldKey}
                  className={`recall__field${item.key === fieldKey ? " recall__field--active" : ""}`}
                  onClick={() => selectField(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-pressed={shuffled}
              className={`recall__shuffle${shuffled ? " recall__shuffle--on" : ""}`}
              onClick={toggleShuffle}
            >
              Shuffle
            </button>
          </div>
          <Flashcard entry={current} field={field} flipped={flipped} onFlip={() => setFlipped(!flipped)} />
          <p className="recall__hint">Click the card or press Space to flip.</p>
          <div className="recall__footer">
            <span className="recall__progress">
              {position + 1} / {deck.length}
            </span>
            <button type="button" className="recall__next" onClick={goNext}>
              Next
            </button>
          </div>
        </>
      ) : (
        <p className="recall__empty">This study set has no words yet.</p>
      )}
    </main>
  );
};

export default Recall;
