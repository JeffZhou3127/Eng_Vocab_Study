import { Fragment, useRef } from "react";
import "./SetTabs.css";

// Browser-style tabs switching the homepage between groups of sets, with a
// divider between neighbors (hidden next to the selected or hovered tab). `tabs` is
// [{ id, label }]; `panelId` is the id of the element they control. Left and
// right arrows move between tabs.
const SetTabs = ({ tabs, value, onChange, panelId }) => {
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

  return (
    <div className="set-tabs" role="tablist" aria-label="Study sets" onKeyDown={handleKeyDown}>
      {tabs.map((tab, index) => {
        const selected = tab.id === value;
        return (
          <Fragment key={tab.id}>
            {index > 0 && <span className="set-tabs__divider" aria-hidden="true" />}
            <button
              ref={(node) => {
                tabRefs.current[tab.id] = node;
              }}
              type="button"
              role="tab"
              className={`set-tabs__tab${selected ? " set-tabs__tab--selected" : ""}`}
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab.id)}
            >
              <span className="set-tabs__label">{tab.label}</span>
            </button>
          </Fragment>
        );
      })}
    </div>
  );
};

export default SetTabs;
