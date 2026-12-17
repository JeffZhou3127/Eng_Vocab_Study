import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import BackButton from "../../components/common/BackButton/BackButton.jsx";
import Flashcard from "../../components/recall/Flashcard/Flashcard.jsx";
import ListPicker from "../../components/common/ListPicker/ListPicker.jsx";
import RecallResults from "../../components/recall/RecallResults/RecallResults.jsx";
import TypedAnswer from "../../components/recall/TypedAnswer/TypedAnswer.jsx";
import { getStudySetBySlug } from "../../data/studySets.js";
import { getRecallField, DEFAULT_RECALL_FIELD, DEFAULT_TYPED_RECALL_FIELD } from "../../data/recallFields.js";
import { recallRatings } from "../../data/recallRatings.js";
import { selectVocabSet } from "../../store/vocabSlice.js";
import { availableRecallFields, buildDeck, countTypedKinds, isTypedSet, requeueCard } from "../../utils/recallDeck.js";
import { getSetColor } from "../../utils/setColor.js";
import "./Recall.css";

const isTypingTarget = (target) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

// Counts each list's first ratings: [{ list, counts, total }] in list order,
// leaving out lists with no rated cards.
const tallyByList = (lists, deck, ratings) => {
  const listOf = Object.fromEntries(deck.map((item) => [item.id, item.list]));
  const results = lists.map((list) => ({
    list,
    counts: Object.fromEntries(recallRatings.map((item) => [item.key, 0])),
    total: 0,
  }));
  Object.entries(ratings).forEach(([id, key]) => {
    const result = results.find((item) => item.list === listOf[id]);
    if (!result) return;
    result.counts[key] += 1;
    result.total += 1;
  });
  return results.filter((result) => result.total > 0);
};

// How long the card flashes the rating's color before the next card shows.
const FLASH_MS = 450;

// Where the "Type answers" choice is remembered between visits.
const TYPE_ANSWERS_KEY = "recall.typeAnswers";

const readTypeAnswers = () => {
  try {
    return localStorage.getItem(TYPE_ANSWERS_KEY) === "true";
  } catch {
    return false;
  }
};

// Flashcard review of a study set. The set comes from ?set=<slug>.
const Recall = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const slug = searchParams.get("set");
  const studySet = getStudySetBySlug(slug);
  const vocabSet = useSelector(selectVocabSet(slug));
  const words = vocabSet?.words ?? [];
  const title = studySet?.title ?? vocabSet?.title ?? "Study set";
  const color = studySet ? getSetColor(studySet.id) : undefined;
  const backTo = studySet ? `/?set=${encodeURIComponent(studySet.slug)}&method=recall` : "/";

  // Combined sets split their words into lists (`list`). Their lists are
  // chosen in a popup before the first card, and can be changed later.
  const listCounts = {};
  words.forEach((entry) => {
    if (entry.list) listCounts[entry.list] = (listCounts[entry.list] ?? 0) + 1;
  });
  const lists = Object.keys(listCounts);
  const hasLists = lists.length > 1;

  // null until the lists are picked (always null for sets without lists).
  const [selectedLists, setSelectedLists] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(hasLists);
  const studyWords = selectedLists ? words.filter((entry) => selectedLists.includes(entry.list)) : words;

  // Only the fields the set has answers for, e.g. no Roots for a set without roots.
  // Typed sets (Bio Midterms) test Concepts or Vocab instead, Concepts first.
  const typed = isTypedSet(words);
  const fields = availableRecallFields(words, slug);
  const preferredField = typed ? DEFAULT_TYPED_RECALL_FIELD : DEFAULT_RECALL_FIELD;
  const defaultField = fields.some((item) => item.key === preferredField) ? preferredField : fields[0]?.key;
  const listNoun = typed ? "unit" : "list";
  // What the unit picker counts per unit for typed sets.
  const typedKinds = typed ? countTypedKinds(words) : undefined;

  // A fresh session for a field: a shuffled deck, the current position in it,
  // how each card was rated and what was typed for it (both keyed by card id).
  const newSession = (key, from = studyWords) => ({
    deck: buildDeck(from, key, slug),
    position: 0,
    ratings: {},
    typed: {},
  });

  const [fieldKey, setFieldKey] = useState(defaultField);
  // One session per "Test on" field, so switching fields keeps each one's
  // progress. Empty until the lists are picked.
  const [sessions, setSessions] = useState(() => (hasLists ? {} : { [defaultField]: newSession(defaultField) }));
  const [flipped, setFlipped] = useState(false);
  // Key of the rating whose color the card is flashing before it advances.
  const [flash, setFlash] = useState(null);
  // Off by default: an ungraded box to type each answer before flipping.
  const [typeAnswers, setTypeAnswers] = useState(readTypeAnswers);
  // What was typed in the answer box, and for which card (its render key), so
  // a stale text is never saved for another card.
  const typedRef = useRef({ key: null, text: "" });

  const toggleTypeAnswers = () => {
    const next = !typeAnswers;
    setTypeAnswers(next);
    try {
      localStorage.setItem(TYPE_ANSWERS_KEY, String(next));
    } catch {
      // Storage can be unavailable (e.g. private mode); the choice just isn't kept.
    }
  };

  const field = getRecallField(fieldKey);
  const {
    deck,
    position,
    ratings,
    typed: typedAnswers = {},
    ended = false,
  } = sessions[fieldKey] ?? { deck: [], position: 0, ratings: {} };
  const card = deck[position];
  const cardKey = card ? `${fieldKey}:${card.id}:${position}` : null;
  // Nothing to study until a combined set's lists are picked.
  const ready = !hasLists || selectedLists !== null;
  // Done past the last card, or when a typed set's session is ended early.
  const finished = deck.length > 0 && (ended || position >= deck.length);

  // Updates the current field's session only.
  const updateSession = useCallback(
    (update) => setSessions((current) => ({ ...current, [fieldKey]: update(current[fieldKey]) })),
    [fieldKey],
  );

  // Starts the current field over on a freshly shuffled deck.
  const practiceAgain = () => {
    updateSession(() => newSession(fieldKey));
    setFlipped(false);
    setFlash(null);
  };

  // Shows the results now, counting only the cards rated so far.
  const endSession = () => {
    updateSession((session) => ({ ...session, ended: true }));
    setFlipped(false);
    setFlash(null);
  };

  // Records the rating and moves on; past the last card the results show.
  // Cards rated Don't remember or Close go back into the deck to be tested
  // again later. The results count each card's first rating only.
  const advance = useCallback(
    (key) => {
      if (!card) return;
      const requeue = recallRatings.find((item) => item.key === key)?.requeue;
      const text = typeAnswers && typedRef.current.key === cardKey ? typedRef.current.text.trim() : "";
      updateSession((session) => {
        const first = !(card.id in session.ratings);
        const typed = session.typed ?? {};
        return {
          deck: requeue ? requeueCard(session.deck, session.position) : session.deck,
          position: session.position + 1,
          ratings: first ? { ...session.ratings, [card.id]: key } : session.ratings,
          typed: first && text ? { ...typed, [card.id]: text } : typed,
        };
      });
      setFlipped(false);
    },
    [card, cardKey, typeAnswers, updateSession],
  );

  // Rating flashes the card in the rating's color, then advances. A card can
  // only be rated once it has been flipped, and only once per flash.
  const rate = useCallback(
    (key) => {
      if (!card || !flipped || flash) return;
      setFlash(key);
    },
    [card, flipped, flash],
  );

  useEffect(() => {
    if (!flash) return undefined;
    const timer = setTimeout(() => {
      advance(flash);
      setFlash(null);
    }, FLASH_MS);
    return () => clearTimeout(timer);
  }, [flash, advance]);

  // While a card is showing, Space flips it anywhere on the page and the arrow
  // keys rate it. preventDefault stops the page from scrolling and a focused
  // button from being pressed.
  useEffect(() => {
    if (!card || pickerOpen) return undefined;

    const handleKeyDown = (event) => {
      if (isTypingTarget(event.target)) return;
      if (event.code === "Space") {
        event.preventDefault();
        if (!event.repeat && !flash) setFlipped((value) => !value);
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
  }, [card, flash, rate, pickerOpen]);

  // Starts over on the picked lists. Every field's progress is dropped,
  // since its deck was built from the old lists.
  const confirmLists = (picked) => {
    const picks = words.filter((entry) => picked.includes(entry.list));
    setSelectedLists(picked);
    setSessions({ [fieldKey]: newSession(fieldKey, picks) });
    setPickerOpen(false);
    setFlipped(false);
    setFlash(null);
  };

  // Switches fields, resuming where that field was left (or starting it).
  const selectField = (key) => {
    if (key === fieldKey) return;
    setSessions((current) => (key in current ? current : { ...current, [key]: newSession(key) }));
    setFieldKey(key);
    setFlipped(false);
    setFlash(null);
  };

  const counts = Object.fromEntries(recallRatings.map((item) => [item.key, 0]));
  Object.values(ratings).forEach((key) => {
    counts[key] += 1;
  });

  // The same tally per studied list, for combined sets' results.
  const listResults = hasLists && selectedLists ? tallyByList(selectedLists, deck, ratings) : [];

  // Every rated card once, in the order it was first rated, for "Show answers".
  const answeredItems = finished
    ? Object.keys(ratings)
        .map((id) => ({ card: deck.find((item) => item.id === id), rating: ratings[id], typed: typedAnswers[id] }))
        .filter((item) => item.card)
    : [];

  return (
    <main className="recall" style={{ "--set-color": color, "--method-color": "var(--method-recall)" }}>
      <BackButton to={backTo}>Back to study sets</BackButton>
      <header className="recall__header">
        <h1 className="recall__title">
          <span className="recall__highlight">{title}</span>
        </h1>
        <p className="recall__subtitle">
          <span className="recall__method">Recall</span>
          {typed
            ? `${deck.length} ${deck.length === 1 ? "card" : "cards"}`
            : `${studyWords.length} ${studyWords.length === 1 ? "word" : "words"}`}
        </p>
      </header>
      {pickerOpen && (
        <ListPicker
          lists={lists}
          counts={listCounts}
          {...(typed && { kinds: typedKinds, listNoun })}
          initialSelected={selectedLists ?? lists}
          onConfirm={confirmLists}
          onCancel={() => (selectedLists ? setPickerOpen(false) : navigate(backTo))}
        />
      )}
      {!ready ? null : words.length > 0 ? (
        <>
          <div className="recall__toolbar">
            <div className="recall__fields" role="radiogroup" aria-label="Test on">
              <span className="recall__fields-label" aria-hidden="true">
                Test on
              </span>
              {fields.map((item) => (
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
            <div className="recall__toolbar-end">
              <button
                type="button"
                role="switch"
                aria-checked={typeAnswers}
                className={`recall__type-toggle${typeAnswers ? " recall__type-toggle--on" : ""}`}
                onClick={toggleTypeAnswers}
              >
                <span className="recall__type-toggle-track" aria-hidden="true" />
                Type answers
              </button>
              {hasLists && (
                <button type="button" className="recall__lists" onClick={() => setPickerOpen(true)}>
                  {selectedLists.length === lists.length
                    ? `All ${listNoun}s`
                    : `${selectedLists.length} of ${lists.length} ${listNoun}s`}
                  <span className="recall__lists-action">Change</span>
                </button>
              )}
            </div>
          </div>
          {finished ? (
            <RecallResults
              key={fieldKey}
              counts={counts}
              total={Object.keys(ratings).length}
              listResults={listResults}
              listNoun={listNoun}
              course={studySet?.course}
              items={answeredItems}
              field={field}
              onPracticeAgain={practiceAgain}
            />
          ) : card ? (
            <>
              <p className="recall__progress">
                {position + 1} / {deck.length}
              </p>
              <Flashcard
                key={cardKey}
                card={card}
                field={field}
                flipped={flipped}
                flashColor={flash ? recallRatings.find((item) => item.key === flash).color : null}
                onFlip={() => {
                  if (!flash) setFlipped(!flipped);
                }}
              />
              {typeAnswers && (
                <TypedAnswer
                  key={`typed:${cardKey}`}
                  flipped={flipped}
                  onChange={(text) => {
                    typedRef.current = { key: cardKey, text };
                  }}
                  onFlip={() => {
                    if (!flash) setFlipped(true);
                  }}
                />
              )}
              <div className="recall__footer">
                <div className="recall__ratings">
                  {recallRatings.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      className="recall__rate"
                      style={{ "--rate-color": item.color }}
                      disabled={!flipped || flash !== null}
                      onClick={() => rate(item.key)}
                    >
                      {item.shortcut === "ArrowLeft" && (
                        <span className="recall__rate-key" aria-hidden="true">
                          {item.shortcutLabel}
                        </span>
                      )}
                      {item.label}
                      {item.shortcut && item.shortcut !== "ArrowLeft" && (
                        <span className="recall__rate-key" aria-hidden="true">
                          {item.shortcutLabel}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <p className="recall__hint">
                  {typeAnswers
                    ? "Type your answer, then press Enter or click the card to flip. "
                    : "Click the card or press Space to flip. "}
                  Press ← for Don&apos;t remember, ↓ for Close, → for Remembered.
                </p>
                {typed && (
                  <div className="recall__end">
                    <button
                      type="button"
                      className="recall__end-button"
                      disabled={Object.keys(ratings).length === 0}
                      onClick={endSession}
                    >
                      End Flashcard Session
                    </button>
                    <p className="recall__end-note">Only end if you&apos;re out of time to maximize study</p>
                  </div>
                )}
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
