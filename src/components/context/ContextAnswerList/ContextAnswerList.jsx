import { plainSentence } from "../../../utils/contextQuiz.js";
import "./ContextAnswerList.css";

// The question's sentence or term, or for a Bio question without one, a
// short summary of its model (if any).
const subjectText = (question) => {
  if (!question.subject) return question.summary ?? "";
  return question.subject.kind === "blank"
    ? plainSentence(question.subject.text.replace(/\[(.+?)\]/, "_____"))
    : plainSentence(question.subject.text);
};

// Context quiz questions with the user's answer and the right one, colored by
// how the answer was graded. `items` is [{ question, result, number }], where
// `result` is { response, status } (missing if unanswered) and `number` is the
// question's place in the quiz.
const ContextAnswerList = ({ items }) => (
  <ul className="context-answer-list">
    {items.map(({ question, result, number }) => {
      const status = result?.status ?? "wrong";
      return (
        <li key={`${question.id}:${number}`} className={`context-answer-list__item context-answer-list__item--${status}`}>
          <span className="context-answer-list__number" aria-label={`Question ${number}`}>
            {number}
          </span>
          <div className="context-answer-list__body">
            <p className="context-answer-list__prompt">{question.prompt}</p>
            {subjectText(question) && <p className="context-answer-list__subject">{subjectText(question)}</p>}
            <p className="context-answer-list__answers">
              <span className="context-answer-list__yours">
                Your answer: {result?.response ?? "none"}
                {status === "close" && " (check the spelling)"}
              </span>
              <span className="context-answer-list__correct">Answer: {question.answer}</span>
            </p>
          </div>
        </li>
      );
    })}
  </ul>
);

export default ContextAnswerList;
