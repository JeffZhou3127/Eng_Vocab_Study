import { useId } from "react";
import "./VocabSearch.css";

// A search box that filters the vocab table as the user types. Escape or the
// clear button empties it.
const VocabSearch = ({ value, onChange, matchCount, totalCount }) => {
  const inputId = useId();
  const hasQuery = value.trim() !== "";

  const handleKeyDown = (event) => {
    if (event.key === "Escape" && value !== "") {
      event.preventDefault();
      onChange("");
    }
  };

  return (
    <div className="vocab-search" role="search">
      <label htmlFor={inputId} className="vocab-search__label">
        Search words
      </label>
      <div className="vocab-search__field">
        <span className="vocab-search__icon" aria-hidden="true" />
        <input
          id={inputId}
          type="search"
          className="vocab-search__input"
          placeholder="Search by word, part of speech, definition…"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          spellCheck="false"
        />
        {value !== "" && (
          <button type="button" className="vocab-search__clear" onClick={() => onChange("")} aria-label="Clear search">
            ×
          </button>
        )}
      </div>
      <p className="vocab-search__count" aria-live="polite">
        {hasQuery ? `${matchCount} of ${totalCount} ${totalCount === 1 ? "word" : "words"}` : ""}
      </p>
    </div>
  );
};

export default VocabSearch;
