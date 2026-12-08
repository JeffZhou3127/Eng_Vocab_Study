import { useState } from "react";
import StudySetCards from "../components/StudySetCards/StudySetCards.jsx";
import ReviewMethodModal from "../components/ReviewMethodModal/ReviewMethodModal.jsx";
import { getSetColor } from "../utils/setColor.js";
import "./Homepage.css";

const studySets = [
  {
    id: 1,
    title: "Vocab List 5",
    description: "Words starting from F-G, includes definitions, roots, and synonyms/antonyms.",
    author: "Jeff Zhou",
  },
  {
    id: 2,
    title: "Vocab List 6",
    description: "Words starting from H-I, includes definitions, roots, and synonyms/antonyms.",
    author: "Jeff Zhou",
  },
];

const Homepage = () => {
  const [selectedSet, setSelectedSet] = useState(null);

  const handleStudy = (method) => {
    // Placeholder until study routes exist.
    console.log("Study", selectedSet, method);
    setSelectedSet(null);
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
            onClick={() => setSelectedSet(set)}
          />
        ))}
      </div>
      {selectedSet && (
        <ReviewMethodModal
          studySet={selectedSet}
          color={getSetColor(selectedSet.id)}
          onClose={() => setSelectedSet(null)}
          onStudy={handleStudy}
        />
      )}
    </main>
  );
};

export default Homepage;
