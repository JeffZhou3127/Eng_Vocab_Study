import { useId } from "react";
import BioVisual from "../../bio/BioVisual/BioVisual.jsx";
import { PeriodicTableButton } from "../../bio/PeriodicTable/PeriodicTable.jsx";
import { getContextQuestionType } from "../../../data/contextQuiz.js";
import { formatPoints } from "../../../utils/examGrade.js";
import BioExamBoard from "../BioExamBoard/BioExamBoard.jsx";
import "./BioExamQuestion.css";

const kindLabels = { slots: "Drag and drop", sort: "Categorization", free: "Free response" };

// How to answer each kind that isn't plain multiple choice.
const hints = {
  slots: "Drag each card into a box, or click a card and then a box. Each card in the right place earns part of the point.",
  sort: "Drag each card into its group, or click a card and then a group. Each card sorted right earns part of the point.",
  free: "Answer in a few complete sentences. Free responses get full credit automatically; after you submit, check yours against what a strong answer includes.",
};

const chipFor = (question) => {
  if (question.kind === "choice") return question.label ?? getContextQuestionType(question.type)?.label;
  if (question.kind === "slots") return question.variant === "order" ? "Put in order" : "Match";
  return kindLabels[question.kind];
};

// Multiple choice: one radio per option. Once graded, the right option is
// green, a wrong pick red, and the explanation (`info`) shows below.
const Choice = ({ question, answer, onAnswer, mark, locked }) => {
  const name = useId();
  const optionClass = (option) => {
    if (!mark) return "bio-exam-question__option";
    if (option === question.answer) return "bio-exam-question__option bio-exam-question__option--correct";
    if (option === answer) return "bio-exam-question__option bio-exam-question__option--wrong";
    return "bio-exam-question__option bio-exam-question__option--dimmed";
  };

  return (
    <>
      {question.subject && (
        <div className="bio-exam-question__subject">
          <span className="bio-exam-question__subject-label">{question.subject.label}</span>
          <span className="bio-exam-question__subject-text">{question.subject.text}</span>
        </div>
      )}
      {question.visual && <BioVisual visual={question.visual} />}
      {question.periodicTable && <PeriodicTableButton />}
      <div className="bio-exam-question__options" role="radiogroup" aria-label="Answer choices">
        {question.options.map((option, index) => (
          <label key={option} className={optionClass(option)}>
            <input
              type="radio"
              className="bio-exam-question__radio"
              name={name}
              value={option}
              checked={answer === option}
              disabled={locked}
              onChange={() => onAnswer(option)}
            />
            <span className="bio-exam-question__option-key" aria-hidden="true">
              {String.fromCharCode(65 + index)}
            </span>
            <span className="bio-exam-question__option-text">{option}</span>
          </label>
        ))}
      </div>
      {mark && question.info && (
        <p className={`bio-exam-question__why bio-exam-question__why--${mark.correct ? "correct" : "wrong"}`}>
          {question.info}
        </p>
      )}
    </>
  );
};

// Free response: a text box. Once submitted it gets full credit, and what a
// strong answer includes is listed for the student (or a peer) to check.
const FreeResponse = ({ question, answer, onAnswer, locked }) => {
  const id = useId();

  return (
    <>
      <label className="bio-exam-question__free-label" htmlFor={id}>
        Your response
      </label>
      <textarea
        id={id}
        className="bio-exam-question__free"
        rows={5}
        value={answer ?? ""}
        readOnly={locked}
        placeholder="Write a few complete sentences."
        onChange={(event) => onAnswer(event.target.value)}
      />
      {locked && (
        <div className="bio-exam-question__rubric">
          <p className="bio-exam-question__rubric-title">A strong answer includes</p>
          <ul className="bio-exam-question__rubric-list">
            {question.rubric.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
};

// One Bio exam question, numbered `number`: its kind, the concept it tests
// (never for applied vocab, where that is the answer), the prompt and the
// answer area. `mark` (from gradeBioExam) shows the points after grading.
const BioExamQuestion = ({ number, question, answer, onAnswer, mark }) => {
  const locked = Boolean(mark);
  const heading = question.kind === "choice" ? question.heading : question.concept;
  const statusClass = mark
    ? ` bio-exam-question--${question.kind === "free" ? "free" : mark.correct ? "correct" : mark.earned > 0 ? "partial" : "wrong"}`
    : "";

  return (
    <article className={`bio-exam-question${statusClass}`}>
      <div className="bio-exam-question__top">
        <span className="bio-exam-question__number">{number}</span>
        <span className="bio-exam-question__chip">{chipFor(question)}</span>
        {heading && <span className="bio-exam-question__heading">{heading}</span>}
        {mark && (
          <span className="bio-exam-question__points">
            {question.kind === "free" ? "Full credit · " : ""}
            {formatPoints(mark.earned)} / {formatPoints(mark.possible)}
          </span>
        )}
      </div>
      <h3 className="bio-exam-question__prompt">{question.prompt}</h3>
      {hints[question.kind] && !locked && <p className="bio-exam-question__hint">{hints[question.kind]}</p>}
      {question.kind === "choice" && (
        <Choice question={question} answer={answer} onAnswer={onAnswer} mark={mark} locked={locked} />
      )}
      {(question.kind === "slots" || question.kind === "sort") && (
        <BioExamBoard question={question} answer={answer} onAnswer={onAnswer} mark={mark} locked={locked} />
      )}
      {question.kind === "free" && (
        <FreeResponse question={question} answer={answer} onAnswer={onAnswer} locked={locked} />
      )}
    </article>
  );
};

export default BioExamQuestion;
