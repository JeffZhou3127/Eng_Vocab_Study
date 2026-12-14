import { useEffect, useId, useRef, useState } from "react";
import { matchesCourseQuery } from "../../../utils/studySetSearch.js";
import "./CourseFilter.css";

// The homepage's class filter: a pill per shown course, each with an × that
// hides it, then a + button opening a panel with a search box and a checkbox
// per course. `courses` is every course, `shown` a Set of the shown ids;
// `onToggle(id)` flips one, `onSetAll(on)` shows or hides them all. Clicking
// outside the panel or pressing Escape closes it.
const CourseFilter = ({ courses, shown, onToggle, onSetAll }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const panelId = useId();
  const searchId = useId();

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

  const toggleOpen = () => {
    setOpen((value) => !value);
    setQuery("");
  };

  const shownCourses = courses.filter((course) => shown.has(course.id));
  const matchingCourses = courses.filter((course) => matchesCourseQuery(course, query));
  const allShown = shownCourses.length === courses.length;

  return (
    <div className="course-filter" ref={rootRef}>
      <ul className="course-filter__pills" aria-label="Classes shown">
        {shownCourses.map((course) => (
          <li key={course.id} className="course-filter__pill" style={{ "--course-color": course.color }}>
            <span className="course-filter__pill-name">{course.name}</span>
            <button
              type="button"
              className="course-filter__remove"
              aria-label={`Hide ${course.name} sets`}
              onClick={() => onToggle(course.id)}
            >
              ×
            </button>
          </li>
        ))}
        {shownCourses.length === 0 && <li className="course-filter__none">No classes selected</li>}
      </ul>
      <button
        ref={buttonRef}
        type="button"
        className={`course-filter__add${open ? " course-filter__add--open" : ""}`}
        aria-label="Choose classes"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggleOpen}
      >
        +
      </button>
      {open && (
        <div id={panelId} className="course-filter__panel" role="group" aria-label="Classes">
          <div className="course-filter__header">
            <p className="course-filter__title">Classes</p>
            <button type="button" className="course-filter__all" onClick={() => onSetAll(!allShown)}>
              {allShown ? "Hide all" : "Show all"}
            </button>
          </div>
          <label htmlFor={searchId} className="course-filter__search-label">
            Search classes
          </label>
          <input
            id={searchId}
            type="search"
            className="course-filter__search"
            placeholder="Search classes…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
            spellCheck="false"
            autoFocus
          />
          <ul className="course-filter__list">
            {matchingCourses.map((course) => (
              <li key={course.id}>
                <label className="course-filter__option" style={{ "--course-color": course.color }}>
                  <input
                    type="checkbox"
                    className="course-filter__checkbox"
                    checked={shown.has(course.id)}
                    onChange={() => onToggle(course.id)}
                  />
                  <span className="course-filter__swatch" aria-hidden="true" />
                  {course.name}
                </label>
              </li>
            ))}
          </ul>
          {matchingCourses.length === 0 && <p className="course-filter__empty">No classes found</p>}
        </div>
      )}
    </div>
  );
};

export default CourseFilter;
