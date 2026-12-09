import { useEffect, useId, useRef, useState } from "react";
import "./ColumnMenu.css";

// A ⋮ button that opens a panel of checkboxes, one per column, to show or
// hide it. `columns` is [{ key, label, locked }]: a locked column is always
// shown. `hidden` is a Set of the hidden keys; `onToggle(key)` flips one.
// Clicking outside the panel or pressing Escape closes it.
const ColumnMenu = ({ columns, hidden, onToggle }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className="column-menu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className={`column-menu__button${open ? " column-menu__button--open" : ""}`}
        aria-label="Table settings"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="column-menu__icon" aria-hidden="true" />
      </button>
      {open && (
        <div id={panelId} className="column-menu__panel" role="group" aria-label="Columns">
          <p className="column-menu__title">Columns</p>
          <ul className="column-menu__list">
            {columns.map(({ key, label, locked }) => (
              <li key={key}>
                <label className={`column-menu__option${locked ? " column-menu__option--locked" : ""}`}>
                  <input
                    type="checkbox"
                    className="column-menu__checkbox"
                    checked={locked || !hidden.has(key)}
                    disabled={locked}
                    onChange={() => onToggle(key)}
                  />
                  {label}
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ColumnMenu;
