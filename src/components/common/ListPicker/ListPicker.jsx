import { useEffect, useRef, useState } from "react";
import "./ListPicker.css";

// Popup for choosing which lists of a combined set to study. `lists` are the
// list names in order, `initialSelected` the ones checked when it opens.
// Continue calls onConfirm with the checked names (in list order) and is
// disabled while none are checked. The × button, Escape and a backdrop click
// close it and call onCancel. `counts` maps each list to its number of words;
// a set with several kinds of rows passes `kinds` instead, as
// [{ noun, counts }], each kind's count on its own line in a list's row. `listNoun`
// names the lists ("unit" for Bio Midterms).
const ListPicker = ({ lists, counts, kinds, listNoun = "list", initialSelected, onConfirm, onCancel }) => {
  const dialogRef = useRef(null);
  const [selected, setSelected] = useState(() => new Set(initialSelected));
  const allSelected = selected.size === lists.length;

  useEffect(() => {
    const dialog = dialogRef.current;
    // Guarded because StrictMode runs effects twice in dev.
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  const toggle = (list) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(list)) next.delete(list);
      else next.add(list);
      return next;
    });
  };

  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(lists));

  const closeDialog = () => {
    // Fires the dialog's close event, which calls onCancel.
    dialogRef.current?.close();
  };

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) closeDialog();
  };

  const countKinds = kinds ?? [{ noun: "word", counts }];
  const describe = (total) => (kind) => `${total(kind)} ${kind.noun}${total(kind) === 1 ? "" : "s"}`;
  const describeList = (list) => countKinds.map(describe((kind) => kind.counts[list] ?? 0));
  const describeTotal = countKinds
    .map(describe((kind) => lists.reduce((sum, list) => sum + (selected.has(list) ? (kind.counts[list] ?? 0) : 0), 0)))
    .join(" · ");

  return (
    <dialog
      ref={dialogRef}
      className="list-picker"
      aria-labelledby="list-picker-title"
      onClose={onCancel}
      onClick={handleBackdropClick}
    >
      <div className="list-picker__panel">
        <button type="button" className="list-picker__close" aria-label="Close" onClick={closeDialog}>
          ×
        </button>
        <h2 id="list-picker-title" className="list-picker__title">
          <span className="list-picker__highlight">Choose the {listNoun}s to study</span>
        </h2>
        <p className="list-picker__subtitle">Click a {listNoun} to select or unselect it.</p>
        <div className="list-picker__lists">
          {lists.map((list) => (
            <button
              key={list}
              type="button"
              className={`list-picker__list${selected.has(list) ? " list-picker__list--selected" : ""}`}
              aria-pressed={selected.has(list)}
              onClick={() => toggle(list)}
            >
              <span className="list-picker__check" aria-hidden="true" />
              <span className="list-picker__name">{list}</span>
              <span className="list-picker__count">
                {describeList(list).map((text) => (
                  <span key={text} className="list-picker__count-line">
                    {text}
                  </span>
                ))}
              </span>
            </button>
          ))}
        </div>
        <div className="list-picker__actions">
          <button type="button" className="list-picker__toggle-all" onClick={toggleAll}>
            {allSelected ? "Unselect all" : "Select all"}
          </button>
          <span className="list-picker__total">
            {describeTotal}
          </span>
          <button
            type="button"
            className="list-picker__continue"
            disabled={selected.size === 0}
            onClick={() => onConfirm(lists.filter((list) => selected.has(list)))}
          >
            Continue
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default ListPicker;
