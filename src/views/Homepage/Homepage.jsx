import { useNavigate, useSearchParams } from "react-router";
import StudySetCards from "../../components/studySets/StudySetCards/StudySetCards.jsx";
import ReviewMethodModal from "../../components/reviewMethods/ReviewMethodModal/ReviewMethodModal.jsx";
import { studySets, getStudySetBySlug } from "../../data/studySets.js";
import { courses } from "../../data/courses.js";
import { getSetColor } from "../../utils/setColor.js";
import "./Homepage.css";

// The popup is driven by query params: /?set=<slug>&method=<method> opens it
// for that set, with the method preselected.
const Homepage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSet = getStudySetBySlug(searchParams.get("set"));
  const selectedSet = requestedSet?.disabled ? undefined : requestedSet;
  const initialMethod = searchParams.get("method");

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
        <StudySetCards
          title="Bio Midterms"
          description="Coming soon"
          course={courses.coreBiologyAcc}
          color={getSetColor(studySets.length + 1)}
          disabled
        />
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
