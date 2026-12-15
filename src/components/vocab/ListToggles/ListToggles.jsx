import { useId } from "react";
import "./ListToggles.css";

// A side panel of buttons that show or hide each list of a combined set on the
// Learn page. `lists` are the list names in order, `counts` the words in each
// and `selected` the shown ones (a Set). Unlike ListPicker it isn't a popup:
// each click takes effect right away. `title` heads the panel (default "Lists").
const ListToggles = ({ lists, counts, selected, onToggle, onToggleAll, title = "Lists" }) => {
  const titleId = useId();
  const allSelected = selected.size === lists.length;

  return (
    <nav className="list-toggles" aria-labelledby={titleId}>
      <div className="list-toggles__header">
        <h2 id={titleId} className="list-toggles__title">
          {title}
        </h2>
        <button type="button" className="list-toggles__all" onClick={onToggleAll}>
          {allSelected ? "Hide all" : "Show all"}
        </button>
      </div>
      <div className="list-toggles__lists">
        {lists.map((list) => {
          const isSelected = selected.has(list);
          return (
            <button
              key={list}
              type="button"
              className={`list-toggles__list${isSelected ? " list-toggles__list--selected" : ""}`}
              aria-pressed={isSelected}
              onClick={() => onToggle(list)}
            >
              <span className="list-toggles__check" aria-hidden="true" />
              <span className="list-toggles__name">{list}</span>
              <span className="list-toggles__count">{counts[list]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default ListToggles;
