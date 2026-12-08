import { useId } from "react";
import Combobox from "../../common/Combobox/Combobox.jsx";
import { markClass } from "../../../utils/examGrade.js";
import ExamMark from "../ExamMark/ExamMark.jsx";
import "./ExamRelated.css";

// Exam section: each row shows a synonym or antonym of a word, and the user
// picks that word. `answers` maps a question id to the chosen word;
// `onAnswer(id, word)` updates one. After grading, `marks` maps a question id
// to true when correct.
const ExamRelated = ({ questions, wordOptions, answers, onAnswer, marks }) => {
  const id = useId();

  return (
    <div className="exam-related">
      <table className="exam-related__table">
        <thead>
          <tr>
            <th scope="col">Synonym / antonym</th>
            <th scope="col" className="exam-related__word-col">Word</th>
          </tr>
        </thead>
        <tbody>
          {questions.map((question, index) => {
            const givenId = `${id}-given-${index}`;
            return (
              <tr key={question.id} className="exam-related__row">
                <td id={givenId} className="exam-related__given-cell">
                  <div className="exam-related__given">
                    <span className="exam-related__number">{index + 1}.</span>
                    <span className="exam-related__term">{question.given}</span>
                    <span className={`exam-related__kind exam-related__kind--${question.kind}`}>
                      {question.kind} of
                    </span>
                  </div>
                </td>
                <td className={markClass("exam-related__word-cell", marks?.[question.id])}>
                  <Combobox
                    options={wordOptions}
                    value={answers[question.id] ?? ""}
                    onChange={(word) => onAnswer(question.id, word)}
                    placeholder="Type or pick a word"
                    emptyText="No matching words"
                    aria-label={`Word for question ${index + 1}`}
                    aria-describedby={givenId}
                  />
                  {marks && <ExamMark correct={marks[question.id]} answer={question.answer} />}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ExamRelated;
