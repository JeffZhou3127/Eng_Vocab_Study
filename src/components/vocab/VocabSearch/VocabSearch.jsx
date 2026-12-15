import { useId } from "react";
import "./VocabSearch.css";

// A search box that filters the vocab table as the user types. Escape or the
// clear button empties it. `placeholder` and `label` (the hidden label) can be
// changed, and `noun` names what is counted ("word" by default). `children`
// sit right after the box, before the match count.
const VocabSearch = ({
  value,
  onChange,
  matchCount,
  totalCount,
  placeholder = "Search by word, part of speech, definition…",
  label = "Search words",
  noun = "word",
  children,
}) => {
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
        {label}
      </label>
      <div className="vocab-search__field">
        <span className="vocab-search__icon" aria-hidden="true" />
        <input
          id={inputId}
          type="search"
          className="vocab-search__input"
          placeholder={placeholder}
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
      {children}
      <p className="vocab-search__count" aria-live="polite">
        {hasQuery ? `${matchCount} of ${totalCount} ${noun}${totalCount === 1 ? "" : "s"}` : ""}
      </p>
    </div>
  );
};

export default VocabSearch;
