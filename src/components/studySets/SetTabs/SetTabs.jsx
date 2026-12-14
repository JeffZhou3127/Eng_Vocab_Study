import { Fragment, useRef } from "react";
import "./SetTabs.css";

// The divider between neighboring tabs (hidden next to the selected or hovered tab).
const Divider = () => <span className="set-tabs__divider" aria-hidden="true" />;

// Browser-style tabs switching the homepage between groups of sets. `tabs` is
// [{ id, label, shortLabel }]; with `compact` each tab shows its shortLabel
// (screen readers still get the full label) and the tabs stretch to fill the
// strip. `flush` ("start", "end" or "both") names the side(s) where the strip
// meets the panel's edge, so the end tab there lines up with it, straight.
// `panelId` is the id of the element they control. Left and right arrows
// move between tabs.
const SetTabs = ({ tabs, value, onChange, panelId, compact = false, flush }) => {
  const tabRefs = useRef({});

  const handleKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = tabs.findIndex((tab) => tab.id === value);
    const next = tabs[(index + step + tabs.length) % tabs.length];
    onChange(next.id);
    tabRefs.current[next.id]?.focus();
  };

  const className = [
    "set-tabs",
    compact && "set-tabs--compact",
    (flush === "start" || flush === "both") && "set-tabs--flush-start",
    (flush === "end" || flush === "both") && "set-tabs--flush-end",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className} role="tablist" aria-label="Study sets" onKeyDown={handleKeyDown}>
      {tabs.map((tab, index) => {
        const selected = tab.id === value;
        return (
          <Fragment key={tab.id}>
            {index > 0 && <Divider />}
            <button
              ref={(node) => {
                tabRefs.current[tab.id] = node;
              }}
              type="button"
              role="tab"
              className={`set-tabs__tab${selected ? " set-tabs__tab--selected" : ""}`}
              aria-selected={selected}
              aria-controls={panelId}
              aria-label={compact ? tab.label : undefined}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab.id)}
            >
              <span className="set-tabs__label">{compact ? tab.shortLabel : tab.label}</span>
            </button>
          </Fragment>
        );
      })}
    </div>
  );
};

export default SetTabs;
