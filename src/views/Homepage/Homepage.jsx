import { useId, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import StudySetCards from "../../components/studySets/StudySetCards/StudySetCards.jsx";
import StudySetSearch from "../../components/studySets/StudySetSearch/StudySetSearch.jsx";
import CourseFilter from "../../components/studySets/CourseFilter/CourseFilter.jsx";
import SetTabs from "../../components/studySets/SetTabs/SetTabs.jsx";
import ReviewMethodModal from "../../components/reviewMethods/ReviewMethodModal/ReviewMethodModal.jsx";
import { studySets, getStudySetBySlug } from "../../data/studySets.js";
import { courses, courseList } from "../../data/courses.js";
import { getSetColor } from "../../utils/setColor.js";
import { matchesStudySetQuery } from "../../utils/studySetSearch.js";
import "./Homepage.css";

// `noun` names the tab's sets in the empty-state message. All Sets shows every
// set; the others show the sets whose getSetTab is their id.
const TABS = [
  { id: "all", label: "All Sets", noun: "sets" },
  { id: "active", label: "Active Sets", noun: "active sets" },
  { id: "past", label: "Past Sets", noun: "past sets" },
  { id: "comingSoon", label: "Coming Soon", noun: "upcoming sets" },
];

// The tab a set belongs to: disabled sets aren't ready yet, so they're coming soon.
const getSetTab = (set) => {
  if (set.disabled) return "comingSoon";
  return set.past ? "past" : "active";
};

const isInTab = (set, tab) => tab === "all" || getSetTab(set) === tab;

// Every card on the homepage: the study sets, then a disabled placeholder for
// a set that isn't ready yet.
const homepageSets = [
  ...studySets.map((set) => ({ ...set, key: set.slug, color: getSetColor(set.id) })),
  {
    key: "bio-midterms",
    title: "Bio Midterms",
    description: "Coming soon",
    course: courses.coreBiologyAcc,
    color: getSetColor(studySets.length + 1),
    disabled: true,
  },
];

// The popup is driven by query params: /?set=<slug>&method=<method> opens it
// for that set, with the method preselected.
const Homepage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSet = getStudySetBySlug(searchParams.get("set"));
  const selectedSet = requestedSet?.disabled ? undefined : requestedSet;
  const initialMethod = searchParams.get("method");
  const cardsId = useId();

  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [shownCourses, setShownCourses] = useState(() => new Set(courseList.map((course) => course.id)));

  const toggleCourse = (id) => {
    setShownCourses((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const setAllCourses = (on) => {
    setShownCourses(new Set(on ? courseList.map((course) => course.id) : []));
  };

  const visibleSets = homepageSets.filter(
    (set) =>
      isInTab(set, tab) && shownCourses.has(set.course.id) && matchesStudySetQuery(set, query),
  );

  const currentTab = TABS.find((t) => t.id === tab);
  let emptyMessage = `No ${currentTab.noun} yet.`;
  if (shownCourses.size === 0) emptyMessage = "No classes selected. Use + to choose which classes to show.";
  else if (query.trim() !== "") emptyMessage = `No ${currentTab.noun} match “${query.trim()}”.`;
  else if (homepageSets.some((set) => isInTab(set, tab)))
    emptyMessage = `No ${currentTab.noun} for the selected classes.`;

  const openSet = (set) => {
    setSearchParams({ set: set.slug });
  };

  const closeModal = () => {
    setSearchParams({}, { replace: true });
  };

  const handleStudy = (method) => {
    // Each review method's id is also its route.
    navigate(`/${method}?set=${encodeURIComponent(selectedSet.slug)}`);
  };

  return (
    <main className="homepage">
      <h1 className="homepage__title">
        <span className="homepage__highlight">Select a study set you want to study</span>
      </h1>
      <p className="homepage__description">
        No ads. Nothing locked behind a paywall. No login process required. Just an app designed to
        help you study.
      </p>
      <div className="homepage__toolbar">
        <div className="homepage__search">
          <StudySetSearch value={query} onChange={setQuery} />
        </div>
        <div className="homepage__controls">
          <div className="homepage__filter">
            <CourseFilter courses={courseList} shown={shownCourses} onToggle={toggleCourse} onSetAll={setAllCourses} />
          </div>
          <SetTabs tabs={TABS} value={tab} onChange={setTab} panelId={cardsId} />
        </div>
      </div>
      <div id={cardsId} className="homepage__folder" role="tabpanel" aria-label={currentTab.label}>
        <div className="homepage__cards">
          {visibleSets.map((set) => (
            <StudySetCards
              key={set.key}
              title={set.title}
              description={set.description}
              author={set.author}
              course={set.course}
              color={set.color}
              disabled={set.disabled}
              onClick={() => openSet(set)}
            />
          ))}
          {visibleSets.length === 0 && <p className="homepage__empty">{emptyMessage}</p>}
        </div>
      </div>
      <footer className="homepage__footer">
        <p className="homepage__request">
          Have a study set you want here? Ask Jeff for more info. Be prepared to have a Google Sheet
          or CSV file with the study data.
        </p>
        <p className="homepage__note">Note: Implementation is not guaranteed</p>
      </footer>
      {selectedSet && (
        <ReviewMethodModal
          key={selectedSet.slug}
          studySet={selectedSet}
          color={getSetColor(selectedSet.id)}
          initialMethod={initialMethod}
          onClose={closeModal}
          onStudy={handleStudy}
        />
      )}
    </main>
  );
};

export default Homepage;
