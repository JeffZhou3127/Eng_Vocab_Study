import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import BackButton from "../../components/common/BackButton/BackButton.jsx";
import Flashcard from "../../components/recall/Flashcard/Flashcard.jsx";
import RecallResults from "../../components/recall/RecallResults/RecallResults.jsx";
import { getStudySetBySlug } from "../../data/studySets.js";
import { recallFields, getRecallField, DEFAULT_RECALL_FIELD } from "../../data/recallFields.js";
import { recallRatings } from "../../data/recallRatings.js";
import { selectVocabSet } from "../../store/vocabSlice.js";
import { buildDeck, requeueCard } from "../../utils/recallDeck.js";
import { getSetColor } from "../../utils/setColor.js";
import "./Recall.css";

const isTypingTarget = (target) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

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
  const [deck, setDeck] = useState(() => buildDeck(words, DEFAULT_RECALL_FIELD));
  const [position, setPosition] = useState(0);
  const [flipped, setFlipped] = useState(false);
  // How each card of the current deck was rated, keyed by card id.
  const [ratings, setRatings] = useState({});

  const field = getRecallField(fieldKey);
  const card = deck[position];
  const finished = deck.length > 0 && position >= deck.length;

  // Starts over on a freshly shuffled deck.
  const restart = (key) => {
    setDeck(buildDeck(words, key));
    setPosition(0);
    setRatings({});
    setFlipped(false);
  };

  // Records the rating and moves on; past the last card the results show.
  // A card can only be rated once it has been flipped. Cards rated Don't
  // remember or Close go back into the deck to be tested again later. The
  // results count each card's first rating only.
  const rate = useCallback(
    (key) => {
      if (!card || !flipped) return;
      setRatings((current) => (card.id in current ? current : { ...current, [card.id]: key }));
      if (recallRatings.find((item) => item.key === key)?.requeue) {
        setDeck((current) => requeueCard(current, position));
      }
      setPosition(position + 1);
      setFlipped(false);
    },
    [card, flipped, position],
  );

  // While a card is showing, Space flips it anywhere on the page and the arrow
  // keys rate it. preventDefault stops the page from scrolling and a focused
  // button from being pressed.
  useEffect(() => {
    if (!card) return undefined;

    const handleKeyDown = (event) => {
      if (isTypingTarget(event.target)) return;
      if (event.code === "Space") {
        event.preventDefault();
        if (!event.repeat) setFlipped((value) => !value);
        return;
      }
      const rating = recallRatings.find((item) => item.shortcut === event.key);
      if (rating) {
        event.preventDefault();
        if (!event.repeat) rate(rating.key);
      }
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
  }, [card, rate]);

  const selectField = (key) => {
    setFieldKey(key);
    restart(key);
  };

  const counts = Object.fromEntries(recallRatings.map((item) => [item.key, 0]));
  Object.values(ratings).forEach((key) => {
    counts[key] += 1;
  });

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
          </div>
          {finished ? (
            <RecallResults
              counts={counts}
              total={Object.keys(ratings).length}
              onPracticeAgain={() => restart(fieldKey)}
            />
          ) : card ? (
            <>
              <p className="recall__progress">
                {position + 1} / {deck.length}
              </p>
              <Flashcard
                key={`${card.id}:${position}`}
                card={card}
                field={field}
                flipped={flipped}
                onFlip={() => setFlipped(!flipped)}
              />
              <div className="recall__footer">
                <div className="recall__ratings">
                  {recallRatings.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      className="recall__rate"
                      style={{ "--rate-color": item.color }}
                      disabled={!flipped}
                      onClick={() => rate(item.key)}
                    >
                      {item.shortcut === "ArrowLeft" && (
                        <span className="recall__rate-key" aria-hidden="true">
                          {item.shortcutLabel}
                        </span>
                      )}
                      {item.label}
                      {item.shortcut === "ArrowRight" && (
                        <span className="recall__rate-key" aria-hidden="true">
                          {item.shortcutLabel}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <p className="recall__hint">
                  Click the card or press Space to flip. Press ← for Don&apos;t remember, → for Remembered.
                </p>
              </div>
            </>
          ) : (
            <p className="recall__empty">No words in this set have {field.label.toLowerCase()} to test.</p>
          )}
        </>
      ) : (
        <p className="recall__empty">This study set has no words yet.</p>
      )}
    </main>
  );
};

export default Recall;
