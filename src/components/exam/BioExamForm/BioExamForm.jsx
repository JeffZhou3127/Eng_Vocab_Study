import { useEffect, useMemo, useRef, useState } from "react";
import { bioExamGroups, buildBioExam, gradeBioExam, isAnswered } from "../../../utils/bioExam.js";
import { formatPoints } from "../../../utils/examGrade.js";
import BioExamQuestion from "../BioExamQuestion/BioExamQuestion.jsx";
import ExamResults from "../ExamResults/ExamResults.jsx";
import "../ExamForm/ExamForm.css";
import "./BioExamForm.css";

const PEER_NOTE = "For free response questions, try getting a peer to review your response.";

// The Bio Midterms exam (src/utils/bioExam.js): one list of questions of
// every kind, shuffled together, then a submit button. Submitting grades it,
// locks the answers and shows ExamResults, with points by kind of question
// and the share of the score that came from the automatically credited free
// responses. `onRetake` is called by "Take a new exam"; the parent remounts
// this with a new `key`.
const BioExamForm = ({ words, course, onRetake }) => {
  const questions = useMemo(() => buildBioExam(words), [words]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const resultsRef = useRef(null);
  const graded = result !== null;

  const answer = (questionId, value) => setAnswers((current) => ({ ...current, [questionId]: value }));

  const answered = questions.filter((question) => isAnswered(question, answers[question.id])).length;
  // Free responses get full credit even when blank, so they aren't counted.
  const unanswered = questions.filter(
    (question) => question.kind !== "free" && !isAnswered(question, answers[question.id]),
  ).length;
  const hasFree = questions.some((question) => question.kind === "free");

  const submit = (event) => {
    event.preventDefault();
    setResult(gradeBioExam(questions, answers));
  };

  // Enter in a text field would submit the whole exam, so only the button does.
  const blockEnterSubmit = (event) => {
    if (event.key === "Enter" && event.target.tagName === "INPUT") event.preventDefault();
  };

  useEffect(() => {
    if (graded) {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      resultsRef.current?.focus({ preventScroll: true });
    }
  }, [graded]);

  return (
    <form className="exam-form bio-exam-form" onSubmit={submit} onKeyDown={blockEnterSubmit}>
      <div className="bio-exam-form__bar">
        <p className="bio-exam-form__instructions">
          Answer every question. Multiple choice, drag and drop, sorting and free response are mixed together.
        </p>
        <p className="bio-exam-form__progress">
          {graded
            ? `${formatPoints(result.earned)} / ${formatPoints(result.possible)} points`
            : `${answered} / ${questions.length} answered`}
        </p>
      </div>
      {hasFree && <p className="bio-exam-form__note">{PEER_NOTE}</p>}
      <div className="bio-exam-form__questions">
        {questions.map((question, index) => (
          <BioExamQuestion
            key={question.id}
            number={index + 1}
            question={question}
            answer={answers[question.id]}
            onAnswer={(value) => answer(question.id, value)}
            mark={result?.marks[question.id]}
          />
        ))}
      </div>
      {graded ? (
        <ExamResults
          ref={resultsRef}
          result={result}
          sections={bioExamGroups
            .filter((group) => result.groups[group.key])
            .map((group) => ({ key: group.key, title: group.title, ...result.groups[group.key] }))}
          freeResponse={result.freeResponse}
          note={result.freeResponse && PEER_NOTE}
          course={course}
          onRetake={onRetake}
        />
      ) : (
        <div className="exam-form__submit">
          {unanswered > 0 && (
            <p className="exam-form__unanswered">
              {unanswered} {unanswered === 1 ? "question is" : "questions are"} not fully answered. Anything left
              blank will be marked wrong.
            </p>
          )}
          <button type="submit" className="exam-form__submit-button">
            Submit exam
          </button>
        </div>
      )}
    </form>
  );
};

export default BioExamForm;
