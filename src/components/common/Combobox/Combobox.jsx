import { useEffect, useId, useRef, useState } from "react";
import "./Combobox.css";

// Options that start with the query come first, then ones that contain it.
const filterOptions = (options, query) => {
  const needle = query.trim().toLowerCase();
  if (!needle) return options;
  const starts = options.filter((option) => option.toLowerCase().startsWith(needle));
  const contains = options.filter(
    (option) => !option.toLowerCase().startsWith(needle) && option.toLowerCase().includes(needle),
  );
  return [...starts, ...contains];
};

// A dropdown you can type into to search its options. `value` is the chosen
// option ("" for none). Typed text that doesn't match an option is dropped
// when the field loses focus, so `onChange` only ever receives an option or "".
// `className` goes on the wrapper; other props go on the input.
const Combobox = ({ options, value, onChange, placeholder, emptyText = "No matches", className, ...inputProps }) => {
  const id = useId();
  const listId = `${id}-list`;
  const optionId = (index) => `${id}-option-${index}`;
  const inputRef = useRef(null);
  // The text being typed, or null while the field shows `value`.
  const [query, setQuery] = useState(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const matches = filterOptions(options, query ?? "");

  useEffect(() => {
    if (open && active >= 0) {
      document.getElementById(`${id}-option-${active}`)?.scrollIntoView({ block: "nearest" });
    }
  }, [open, active, id]);

  const openList = () => {
    setOpen(true);
    setActive(options.indexOf(value));
  };

  const closeList = () => {
    setOpen(false);
    setQuery(null);
  };

  const choose = (option) => {
    onChange(option);
    closeList();
  };

  const handleInput = (event) => {
    const text = event.target.value;
    setQuery(text);
    setOpen(true);
    setActive(text.trim() ? 0 : -1);
  };

  // Keeps typed text only if it names an option exactly (ignoring case).
  const handleBlur = () => {
    if (query !== null) {
      const typed = query.trim().toLowerCase();
      if (!typed) onChange("");
      else {
        const match = options.find((option) => option.toLowerCase() === typed);
        if (match) onChange(match);
      }
    }
    closeList();
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        openList();
        return;
      }
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((current) => Math.min(Math.max(current + step, 0), matches.length - 1));
    } else if (event.key === "Enter" && open) {
      event.preventDefault();
      if (matches[active] !== undefined) choose(matches[active]);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      closeList();
    }
  };

  const toggle = () => {
    if (open) closeList();
    else {
      inputRef.current?.focus();
      openList();
    }
  };

  return (
    <div className={["combobox", open && "combobox--open", className].filter(Boolean).join(" ")}>
      <input
        {...inputProps}
        ref={inputRef}
        type="text"
        className="combobox__input"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        value={query ?? value}
        onChange={handleInput}
        onFocus={(event) => event.target.select()}
        onClick={() => !open && openList()}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
      />
      <button
        type="button"
        className="combobox__toggle"
        tabIndex={-1}
        aria-hidden="true"
        // Keeps focus in the input so it doesn't blur and close the list.
        onMouseDown={(event) => event.preventDefault()}
        onClick={toggle}
      />
      {open && (
        <ul id={listId} className="combobox__list" role="listbox">
          {matches.length === 0 ? (
            <li className="combobox__empty">{emptyText}</li>
          ) : (
            matches.map((option, index) => (
              <li
                key={option}
                id={optionId(index)}
                className={`combobox__option${index === active ? " combobox__option--active" : ""}`}
                role="option"
                aria-selected={option === value}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(option)}
              >
                {option}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};

export default Combobox;
