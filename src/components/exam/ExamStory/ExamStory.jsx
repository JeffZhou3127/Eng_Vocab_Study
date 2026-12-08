import Combobox from "../../common/Combobox/Combobox.jsx";
import "./ExamStory.css";

// Exam section: a story (from buildStory) with a dropdown in place of
// each vocab word, offering the story's word bank (each word in the form the
// story uses it). `answers` maps a blank id to the chosen form;
// `onAnswer(id, form)` updates one.
const ExamStory = ({ story, answers, onAnswer }) => (
  <article className="exam-story">
    <h3 className="exam-story__title">{story.title}</h3>
    {/* Paragraphs are divs, not <p>, because each blank renders a div. */}
    {story.paragraphs.map((parts, paragraphIndex) => (
      <div key={paragraphIndex} className="exam-story__paragraph">
        {parts.map((part, index) =>
          part.kind === "text" ? (
            <span key={index}>{part.text}</span>
          ) : (
            <Combobox
              key={part.id}
              className="exam-story__blank"
              options={story.options}
              value={answers[part.id] ?? ""}
              onChange={(word) => onAnswer(part.id, word)}
              placeholder={`(${part.number})`}
              emptyText="No matching words"
              aria-label={`Blank ${part.number}`}
            />
          ),
        )}
      </div>
    ))}
  </article>
);

export default ExamStory;
