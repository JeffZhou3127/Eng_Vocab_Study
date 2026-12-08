import StudySetCards from "../components/StudySetCards/StudySetCards.jsx";
import "./Homepage.css";

const Homepage = () => {
  return (
    <main className="homepage">
      <h1 className="homepage__title">
        <span className="homepage__highlight">Select a study set you want to study</span>
      </h1>
      <StudySetCards
        title="Study Set Title"
        description="A short description of this study set."
        author="Author Name"
      />
    </main>
  );
};

export default Homepage;
