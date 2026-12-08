import { useNavigate, useSearchParams } from "react-router";
import StudySetCards from "../../components/studySets/StudySetCards/StudySetCards.jsx";
import ReviewMethodModal from "../../components/reviewMethods/ReviewMethodModal/ReviewMethodModal.jsx";
import { studySets, getStudySetBySlug } from "../../data/studySets.js";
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
      <div className="homepage__cards">
        {studySets.map((set) => (
          <StudySetCards
            key={set.id}
            title={set.title}
            description={set.description}
            author={set.author}
            color={getSetColor(set.id)}
            disabled={set.disabled}
            onClick={() => openSet(set)}
          />
        ))}
      </div>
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
