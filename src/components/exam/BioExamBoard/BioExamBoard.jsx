import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./BioExamBoard.css";

// How far (px) a card moves before a press becomes a drag.
const DRAG_THRESHOLD = 6;

// The drop target under a point: its `data-drop` id, "" for the card bank,
// or undefined when there is none.
const dropTargetAt = (x, y) => document.elementFromPoint(x, y)?.closest("[data-drop]")?.dataset.drop;

// Drags cards with pointer events, so it works with a mouse, a pen or touch.
// `onDrop(cardId, targetId)` runs when a card is let go over a target ("" is
// the bank). Returns the card being dragged (with where to draw it), the
// target under it, the handler to put on each card, and whether the click
// that ends a drag should be ignored.
const usePointerDrag = (onDrop, locked) => {
  const [drag, setDrag] = useState(null);
  const draggedRef = useRef(false);
  const cleanupRef = useRef(null);

  useEffect(() => () => cleanupRef.current?.(), []);

  const startDrag = (event, card) => {
    if (locked || event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const start = { x: event.clientX, y: event.clientY };
    const offset = { x: start.x - rect.left, y: start.y - rect.top };
    let moving = false;

    const move = (moveEvent) => {
      if (moveEvent.pointerId !== event.pointerId) return;
      if (!moving && Math.hypot(moveEvent.clientX - start.x, moveEvent.clientY - start.y) < DRAG_THRESHOLD) return;
      moving = true;
      moveEvent.preventDefault();
      setDrag({
        card,
        left: moveEvent.clientX - offset.x,
        top: moveEvent.clientY - offset.y,
        width: rect.width,
        over: dropTargetAt(moveEvent.clientX, moveEvent.clientY),
      });
    };
    const end = (endEvent) => {
      if (endEvent.pointerId !== event.pointerId) return;
      cleanup();
      if (!moving) return;
      draggedRef.current = true;
      setTimeout(() => {
        draggedRef.current = false;
      }, 0);
      const target = endEvent.type === "pointerup" ? dropTargetAt(endEvent.clientX, endEvent.clientY) : undefined;
      setDrag(null);
      if (target !== undefined) onDrop(card.id, target);
    };
    const cleanup = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      cleanupRef.current = null;
    };

    cleanupRef.current?.();
    cleanupRef.current = cleanup;
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  return { drag, startDrag, wasDragged: () => draggedRef.current };
};

// Where every card goes after `cardId` is put in `targetId` ("" sends it
// back to the bank). A slot holds one card, so its old card swaps places
// with the new one; a bucket holds any number.
const placeCard = (question, placement, cardId, targetId) => {
  const next = { ...placement };
  if (!targetId) {
    delete next[cardId];
    return next;
  }
  if (question.kind === "slots") {
    const occupant = Object.keys(next).find((id) => next[id] === targetId && id !== cardId);
    if (occupant) {
      if (next[cardId]) next[occupant] = next[cardId];
      else delete next[occupant];
    }
  }
  next[cardId] = targetId;
  return next;
};

// A drag-and-drop or sorting question (`question.kind` "slots" or "sort",
// from src/utils/bioExam.js). `answer` maps a card id to its slot or bucket
// id; `onAnswer` gets the new map. Cards can be dragged, or clicked and then
// placed with a click (or Enter) on a box. Once graded, `mark` ({ items })
// colors each card and shows where the wrong ones belong.
const BioExamBoard = ({ question, answer = {}, onAnswer, mark, locked }) => {
  const [selected, setSelected] = useState(null);
  const place = (cardId, targetId) => {
    setSelected(null);
    if (!locked) onAnswer(placeCard(question, answer, cardId, targetId));
  };
  const { drag, startDrag, wasDragged } = usePointerDrag(place, locked);
  const cardsIn = (targetId) => question.items.filter((card) => (answer[card.id] ?? "") === targetId);
  const isSlots = question.kind === "slots";
  const targets = isSlots ? question.slots : question.buckets;
  const targetLabel = (targetId) => targets.find((target) => target.id === targetId)?.label;
  const cardText = (cardId) => question.items.find((card) => card.id === cardId)?.text;

  // Where a card should have gone, for the graded view.
  const answerFor = (card) => (isSlots ? question.slots.find((slot) => slot.answer === card.id)?.label : targetLabel(card.answer));

  const clickCard = (card) => {
    if (locked || wasDragged()) return;
    // With another card picked, clicking a placed card puts the picked one there.
    if (selected && selected !== card.id && answer[card.id]) {
      place(selected, answer[card.id]);
      return;
    }
    setSelected((current) => (current === card.id ? null : card.id));
  };

  const cardClass = (card) =>
    [
      "bio-exam-board__card",
      selected === card.id && "bio-exam-board__card--selected",
      drag?.card.id === card.id && "bio-exam-board__card--lifted",
      mark && `bio-exam-board__card--${mark.items[card.id] ? "correct" : "wrong"}`,
    ]
      .filter(Boolean)
      .join(" ");

  const renderCard = (card) => (
    <button
      key={card.id}
      type="button"
      className={cardClass(card)}
      aria-pressed={locked ? undefined : selected === card.id}
      disabled={locked}
      onPointerDown={(event) => startDrag(event, card)}
      onClick={() => clickCard(card)}
    >
      {card.text}
    </button>
  );

  const targetClass = (base, targetId) =>
    [base, drag && drag.over === targetId && `${base}--over`, selected && `${base}--ready`].filter(Boolean).join(" ");

  // A button to put the picked card here, shown while one is picked.
  const placeButton = (targetId, label) =>
    selected &&
    (answer[selected] ?? "") !== targetId &&
    !locked && (
      <button type="button" className="bio-exam-board__place" onClick={() => place(selected, targetId)}>
        {label}
      </button>
    );

  const bankCards = cardsIn("");

  return (
    <div className={`bio-exam-board bio-exam-board--${question.kind}`}>
      <div className={targetClass("bio-exam-board__bank", "")} data-drop="">
        {bankCards.length > 0 ? (
          bankCards.map((card) => (
            <span key={card.id} className="bio-exam-board__bank-item">
              {renderCard(card)}
              {mark && <span className="bio-exam-board__answer">→ {answerFor(card)}</span>}
            </span>
          ))
        ) : (
          <span className="bio-exam-board__bank-empty">{locked ? "No cards left over" : "All cards placed"}</span>
        )}
        {placeButton("", "Put back here")}
      </div>

      {isSlots ? (
        <div className={`bio-exam-board__slots bio-exam-board__slots--${question.variant}`}>
          {question.first && <p className="bio-exam-board__end">{question.first}</p>}
          <ol className="bio-exam-board__slot-list">
            {question.slots.map((slot) => {
              const card = cardsIn(slot.id)[0];
              return (
                <li key={slot.id} className="bio-exam-board__slot-row">
                  <span className="bio-exam-board__slot-label">{slot.label}</span>
                  <div className={targetClass("bio-exam-board__slot", slot.id)} data-drop={slot.id}>
                    {card
                      ? renderCard(card)
                      : !selected && (
                          <span className="bio-exam-board__hint">{locked ? "Left blank" : "Drop a card here"}</span>
                        )}
                    {!card && placeButton(slot.id, "Put here")}
                  </div>
                  {mark && (!card || !mark.items[card.id]) && (
                    <span className="bio-exam-board__answer bio-exam-board__answer--slot">
                      Answer: {cardText(slot.answer)}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          {question.last && <p className="bio-exam-board__end">{question.last}</p>}
        </div>
      ) : (
        <div className="bio-exam-board__buckets">
          {question.buckets.map((bucket) => (
            <div key={bucket.id} className={targetClass("bio-exam-board__bucket", bucket.id)} data-drop={bucket.id}>
              <p className="bio-exam-board__bucket-title">{bucket.label}</p>
              <div className="bio-exam-board__bucket-cards">
                {cardsIn(bucket.id).map((card) => (
                  <span key={card.id} className="bio-exam-board__bank-item">
                    {renderCard(card)}
                    {mark && !mark.items[card.id] && (
                      <span className="bio-exam-board__answer">→ {answerFor(card)}</span>
                    )}
                  </span>
                ))}
                {placeButton(bucket.id, "Put here")}
              </div>
            </div>
          ))}
        </div>
      )}

      {drag &&
        createPortal(
          <div
            className="bio-exam-board__ghost"
            style={{ left: drag.left, top: drag.top, width: drag.width }}
            aria-hidden="true"
          >
            {drag.card.text}
          </div>,
          document.body,
        )}
    </div>
  );
};

export default BioExamBoard;
