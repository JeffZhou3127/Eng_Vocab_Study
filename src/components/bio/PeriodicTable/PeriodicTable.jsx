import { useEffect, useRef, useState } from "react";
import { elementCategories, elements, getElement } from "../../../data/bio/periodicTable.js";
import "./PeriodicTable.css";

const categoryLabel = Object.fromEntries(elementCategories.map((category) => [category.key, category.label]));

// A popup periodic table (native <dialog>). Clicking an element shows its
// name, atomic number and mass in the space above the transition metals.
// `onClose` runs when it closes (×, Escape or a click on the backdrop).
const PeriodicTable = ({ onClose }) => {
  const dialogRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const element = selected ? getElement(selected) : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const close = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      className="periodic-table"
      aria-labelledby="periodic-table-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) close();
      }}
    >
      <div className="periodic-table__panel">
        <button type="button" className="periodic-table__close" aria-label="Close" onClick={close}>
          ×
        </button>
        <h2 id="periodic-table-title" className="periodic-table__title">
          Periodic table
        </h2>
        <div className="periodic-table__scroll">
          <div className="periodic-table__grid">
            <div className="periodic-table__detail" aria-live="polite">
              {element ? (
                <>
                  <span className={`periodic-table__detail-symbol periodic-table__cell--${element.category}`}>
                    {element.symbol}
                  </span>
                  <span className="periodic-table__detail-text">
                    <strong>{element.name}</strong>
                    <span>Atomic number {element.number} (protons)</span>
                    <span>Atomic mass {element.mass}</span>
                    <span>{categoryLabel[element.category]}</span>
                  </span>
                </>
              ) : (
                <span className="periodic-table__detail-hint">
                  Pick an element to see its details. The atomic number is the number of protons.
                </span>
              )}
            </div>
            {elements.map((item) => (
              <button
                key={item.number}
                type="button"
                className={`periodic-table__cell periodic-table__cell--${item.category}${
                  item.number === selected ? " periodic-table__cell--selected" : ""
                }`}
                style={{ gridRow: item.row, gridColumn: item.column }}
                aria-label={`${item.name}, atomic number ${item.number}, atomic mass ${item.mass}`}
                aria-pressed={item.number === selected}
                onClick={() => setSelected(item.number)}
              >
                <span className="periodic-table__number">{item.number}</span>
                <span className="periodic-table__symbol">{item.symbol}</span>
                <span className="periodic-table__mass">{item.mass}</span>
              </button>
            ))}
            <span className="periodic-table__gap periodic-table__cell--ln" style={{ gridRow: 6, gridColumn: 3 }}>
              57–71
            </span>
            <span className="periodic-table__gap periodic-table__cell--an" style={{ gridRow: 7, gridColumn: 3 }}>
              89–103
            </span>
          </div>
        </div>
        <ul className="periodic-table__legend">
          {elementCategories.map((category) => (
            <li key={category.key}>
              <span className={`periodic-table__swatch periodic-table__cell--${category.key}`} />
              {category.label}
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
};

// The button that opens the table, for questions about atoms and ions. It
// looks like a small element tile with a two-line label, tinted in the
// page's method color, and pulses once when the question appears.
export const PeriodicTableButton = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="periodic-table__open" onClick={() => setOpen(true)}>
        <span className="periodic-table__open-tile" aria-hidden="true">
          <span className="periodic-table__open-number">6</span>C
        </span>
        <span className="periodic-table__open-text">
          <span className="periodic-table__open-title">Open the periodic table</span>
          <span className="periodic-table__open-subtitle">Look up atomic numbers and masses</span>
        </span>
      </button>
      {open && <PeriodicTable onClose={() => setOpen(false)} />}
    </>
  );
};

export default PeriodicTable;
