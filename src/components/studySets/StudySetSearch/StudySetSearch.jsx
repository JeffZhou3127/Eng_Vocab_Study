import { useId } from "react";
import "./StudySetSearch.css";

// A search box that filters the homepage's study sets as the user types.
// Escape or the clear button empties it.
const StudySetSearch = ({ value, onChange }) => {
  const inputId = useId();

  const handleKeyDown = (event) => {
    if (event.key === "Escape" && value !== "") {
      event.preventDefault();
      onChange("");
    }
  };

  return (
    <div className="study-set-search" role="search">
      <label htmlFor={inputId} className="study-set-search__label">
        Search study sets
      </label>
      <span className="study-set-search__icon" aria-hidden="true" />
      <input
        id={inputId}
        type="search"
        className="study-set-search__input"
        placeholder="Search sets…"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        spellCheck="false"
      />
      {value !== "" && (
        <button type="button" className="study-set-search__clear" onClick={() => onChange("")} aria-label="Clear search">
          ×
        </button>
      )}
    </div>
  );
};

export default StudySetSearch;
