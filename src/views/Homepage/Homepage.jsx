import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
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

// `shortLabel` replaces `label` on small screens (COMPACT_TABS_QUERY). `noun`
// names the tab's sets in the empty-state message. All Sets shows every set;
// the others show the sets whose getSetTab is their id.
const TABS = [
  { id: "all", label: "All Sets", shortLabel: "All", noun: "sets" },
  { id: "active", label: "Active Sets", shortLabel: "Active", noun: "active sets" },
  { id: "past", label: "Past Sets", shortLabel: "Past", noun: "past sets" },
  { id: "comingSoon", label: "Coming Soon", shortLabel: "Upcoming", noun: "upcoming sets" },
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

// At this screen width and below, the tabs show their short labels,
// stretched across their own row (so the toolbar uses its narrow layout).
const COMPACT_TABS_QUERY = "(max-width: 510px)";

// How many class pills fit by screen width: 2 below 1600px, 3 below 2000px,
// 4 below 2560px, and no limit from 2560px (4K) up. Extra classes show as "…".
const MAX_PILLS_3_QUERY = "(min-width: 1600px)";
const MAX_PILLS_4_QUERY = "(min-width: 2000px)";
const NO_PILL_LIMIT_QUERY = "(min-width: 2560px)";

// True while the media query matches; follows it as the window resizes.
const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener("change", update);
    return () => list.removeEventListener("change", update);
  }, [query]);

  return matches;
};

// Picks the toolbar's layout from what fits in its width:
// - "wide": search | class filter | tabs, on one row;
// - "medium": search across the top, then tabs with the filter right-aligned;
// - "narrow": search, filter, tabs, each on its own row.
// It measures each part at its natural width (pills unwrapped, search at its
// minimum) by briefly switching the bar to its --measure layout, so the result
// doesn't depend on the current layout. Runs again whenever the toolbar
// resizes, the fonts load, or the pills (`shownCourses`, `maxPills`) or `compact`
// changes; while `compact`, the layout is always narrow.
const useToolbarLayout = (shownCourses, maxPills, compact) => {
  const barRef = useRef(null);
  const [measured, setMeasured] = useState("wide");

  useLayoutEffect(() => {
    const bar = barRef.current;
    const toolbar = bar.parentElement;
    let active = true;

    const measure = () => {
      if (!active) return;
      const className = bar.className;
      bar.className = "homepage__bar homepage__bar--measure";
      const [search, filter, tabs] = Array.from(bar.children, (child) => child.getBoundingClientRect().width);
      const gap = parseFloat(getComputedStyle(bar).columnGap) || 0;
      bar.className = className;

      const available = toolbar.clientWidth;
      if (search + filter + tabs + 2 * gap <= available) setMeasured("wide");
      else if (tabs + filter + gap <= available) setMeasured("medium");
      else setMeasured("narrow");
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(toolbar);
    // Web fonts change the text's width without resizing the toolbar.
    document.fonts?.ready.then(measure);
    document.fonts?.addEventListener("loadingdone", measure);
    return () => {
      active = false;
      observer.disconnect();
      document.fonts?.removeEventListener("loadingdone", measure);
    };
  }, [shownCourses, maxPills, compact]);

  return { barRef, layout: compact ? "narrow" : measured };
};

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
  const compactTabs = useMediaQuery(COMPACT_TABS_QUERY);
  const fitsThreePills = useMediaQuery(MAX_PILLS_3_QUERY);
  const fitsFourPills = useMediaQuery(MAX_PILLS_4_QUERY);
  const fitsAllPills = useMediaQuery(NO_PILL_LIMIT_QUERY);
  let maxPills = 2;
  if (fitsAllPills) maxPills = Infinity;
  else if (fitsFourPills) maxPills = 4;
  else if (fitsThreePills) maxPills = 3;
  const { barRef, layout } = useToolbarLayout(shownCourses, maxPills, compactTabs);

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
  // Which edge(s) of the folder the tabs meet: the right on the one-row
  // layout, the left once they move under the search, both when stretched.
  let tabsEdge = layout === "wide" ? "end" : "start";
  if (compactTabs) tabsEdge = "both";
  // A folder corner goes square only under a selected edge tab, whose side
  // runs straight down the folder's edge; otherwise it stays rounded.
  const squareStart = tabsEdge !== "end" && tab === TABS[0].id;
  const squareEnd = tabsEdge !== "start" && tab === TABS.at(-1).id;
  const folderClassName = [
    "homepage__folder",
    squareStart && "homepage__folder--square-start",
    squareEnd && "homepage__folder--square-end",
  ]
    .filter(Boolean)
    .join(" ");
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
<<<<<<< HEAD
      <div className="homepage__cards">
        {studySets.map((set) => (
          <StudySetCards
            key={set.id}
            title={set.title}
            description={set.description}
            author={set.author}
            course={set.course}
            color={getSetColor(set.id)}
            disabled={set.disabled}
            onClick={() => openSet(set)}
          />
        ))}
=======
      <div className="homepage__toolbar">
        <div ref={barRef} className={`homepage__bar homepage__bar--${layout}`}>
          <div className="homepage__search">
            <StudySetSearch value={query} onChange={setQuery} />
          </div>
          <div className="homepage__filter">
            <CourseFilter
              courses={courseList}
              shown={shownCourses}
              onToggle={toggleCourse}
              onSetAll={setAllCourses}
              addFirst={layout === "narrow"}
              maxPills={maxPills}
            />
          </div>
          <div className="homepage__tabs">
            <SetTabs
              tabs={TABS}
              value={tab}
              onChange={setTab}
              panelId={cardsId}
              compact={compactTabs}
              flush={tabsEdge}
            />
          </div>
        </div>
      </div>
      <div
        id={cardsId}
        className={folderClassName}
        role="tabpanel"
        aria-label={currentTab.label}
      >
        <div className="homepage__cards">
          {visibleSets.map((set) => (
            <StudySetCards
              key={set.key}
              title={set.title}
              description={set.description}
              credits={set.credits}
              course={set.course}
              color={set.color}
              disabled={set.disabled}
              onClick={() => openSet(set)}
            />
          ))}
          {visibleSets.length === 0 && <p className="homepage__empty">{emptyMessage}</p>}
        </div>
>>>>>>> 08d4c15155db06d3de869e47c46413b6c9606228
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
