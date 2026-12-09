import { useEffect, useRef, useState } from "react";
import "./RecallListPicker.css";

// Popup for choosing which lists of a combined set to study. `lists` are the
// list names in order, `initialSelected` the ones checked when it opens.
// Continue calls onConfirm with the checked names (in list order) and is
// disabled while none are checked. The × button, Escape and a backdrop click
// close it and call onCancel.
const RecallListPicker = ({ lists, counts, initialSelected, onConfirm, onCancel }) => {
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

  const wordCount = lists.reduce((sum, list) => sum + (selected.has(list) ? counts[list] : 0), 0);

  return (
    <dialog
      ref={dialogRef}
      className="recall-list-picker"
      aria-labelledby="recall-list-picker-title"
      onClose={onCancel}
      onClick={handleBackdropClick}
    >
      <div className="recall-list-picker__panel">
        <button type="button" className="recall-list-picker__close" aria-label="Close" onClick={closeDialog}>
          ×
        </button>
        <h2 id="recall-list-picker-title" className="recall-list-picker__title">
          <span className="recall-list-picker__highlight">Choose the lists to study</span>
        </h2>
        <p className="recall-list-picker__subtitle">Click a list to select or unselect it.</p>
        <div className="recall-list-picker__lists">
          {lists.map((list) => (
            <button
              key={list}
              type="button"
              className={`recall-list-picker__list${selected.has(list) ? " recall-list-picker__list--selected" : ""}`}
              aria-pressed={selected.has(list)}
              onClick={() => toggle(list)}
            >
              <span className="recall-list-picker__check" aria-hidden="true" />
              <span className="recall-list-picker__name">{list}</span>
              <span className="recall-list-picker__count">
                {counts[list]} {counts[list] === 1 ? "word" : "words"}
              </span>
            </button>
          ))}
        </div>
        <div className="recall-list-picker__actions">
          <button type="button" className="recall-list-picker__toggle-all" onClick={toggleAll}>
            {allSelected ? "Unselect all" : "Select all"}
          </button>
          <span className="recall-list-picker__total">
            {wordCount} {wordCount === 1 ? "word" : "words"}
          </span>
          <button
            type="button"
            className="recall-list-picker__continue"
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

export default RecallListPicker;
