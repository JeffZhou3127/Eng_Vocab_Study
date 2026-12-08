import { useId } from "react";
import "./ExamRoots.css";

const givenLabels = { root: "Root", meaning: "Meaning" };
const askedLabels = { root: "Meaning", meaning: "Root" };

// Exam section: each row gives a root or a meaning, and the user types the
// other. `answers` maps a question id to the typed text; `onAnswer(id, text)`
// updates one.
const ExamRoots = ({ questions, answers, onAnswer }) => {
  const id = useId();

  return (
    <div className="exam-roots">
      <table className="exam-roots__table">
        <thead>
          <tr>
            <th scope="col">Given</th>
            <th scope="col" className="exam-roots__answer-col">Your answer</th>
          </tr>
        </thead>
        <tbody>
          {questions.map((question, index) => {
            const promptId = `${id}-prompt-${index}`;
            const asked = askedLabels[question.given];
            return (
              <tr key={question.id} className="exam-roots__row">
                <td id={promptId} className="exam-roots__prompt">
                  <span className="exam-roots__number">{index + 1}.</span>
                  <span className="exam-roots__label">{givenLabels[question.given]}</span>
                  <span className="exam-roots__text">{question.prompt}</span>
                </td>
                <td className="exam-roots__answer-cell">
                  <input
                    type="text"
                    className="exam-roots__input"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder={`Type the ${asked.toLowerCase()}`}
                    value={answers[question.id] ?? ""}
                    onChange={(event) => onAnswer(question.id, event.target.value)}
                    aria-label={`${asked} for question ${index + 1}`}
                    aria-describedby={promptId}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ExamRoots;
