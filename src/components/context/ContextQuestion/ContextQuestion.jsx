import { useEffect, useRef, useState } from "react";
import BioVisual from "../../bio/BioVisual/BioVisual.jsx";
import { PeriodicTableButton } from "../../bio/PeriodicTable/PeriodicTable.jsx";
import { getContextQuestionType } from "../../../data/contextQuiz.js";
import { gradeResponse, isCorrectOption, splitSentence } from "../../../utils/contextQuiz.js";
import "./ContextQuestion.css";

const isTypingTarget = (target) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || Boolean(target.closest("dialog")));

// What the question is about: a sentence (with the vocab word marked or
// blanked out) or a single term with a small label above it. Some questions
// (Bio concepts) have none: the prompt says it all.
const Subject = ({ question, revealed }) => {
  const { subject } = question;
  if (!subject) return null;

  if (subject.kind === "sentence" || subject.kind === "blank") {
    const { before, target, after } = splitSentence(subject.text);
    return (
      <p className="context-question__sentence">
        {before}
        {subject.kind === "sentence" ? (
          <mark className="context-question__target">{target}</mark>
        ) : revealed ? (
          <span className="context-question__blank context-question__blank--filled">{target}</span>
        ) : (
          <span className="context-question__blank" aria-label="blank" />
        )}
        {after}
      </p>
    );
  }

  return (
    <div className="context-question__term">
      <span className="context-question__term-label">{subject.label}</span>
      <span className={`context-question__term-text${subject.text.length > 40 ? " context-question__term-text--long" : ""}`}>
        {subject.text}
      </span>
    </div>
  );
};

// One quiz question. The user picks an option (or types the answer), sees
// whether it was right, then moves on with the Next button. `onAnswer` gets
// { response, status } once, where status is "correct", "close" (a typed
// answer that is only misspelled) or "wrong"; `onNext` moves to the next question.
const ContextQuestion = ({ question, isLast, onAnswer, onNext }) => {
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);
  const nextRef = useRef(null);
  const type = getContextQuestionType(question.type);
  const isYesNo = question.type === "usage";

  const submit = (response) => {
    if (result || !response.trim()) return;
    const answered = { response: response.trim(), status: gradeResponse(question, response) };
    setResult(answered);
    onAnswer(answered);
  };

  useEffect(() => {
    if (result) nextRef.current?.focus();
    else if (question.input === "typing") inputRef.current?.focus();
  }, [result, question.input]);

  // Number keys pick the matching option.
  useEffect(() => {
    if (result || question.input === "typing") return undefined;
    const handleKeyDown = (event) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target)) return;
      const option = question.options[Number(event.key) - 1];
      if (option) {
        event.preventDefault();
        submit(option);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const optionState = (option) => {
    if (!result) return "";
    if (isCorrectOption(question, option)) return " context-question__option--correct";
    if (option === result.response) return " context-question__option--wrong";
    return " context-question__option--dimmed";
  };

  return (
    <section className="context-question" aria-live="polite">
      <p className="context-question__type">
        <span className="context-question__type-chip">{question.label ?? type?.label}</span>
        {question.heading && <span className="context-question__heading">{question.heading}</span>}
      </p>
      <h2 className="context-question__prompt">{question.prompt}</h2>
      <Subject question={question} revealed={result !== null} />
      {question.visual && <BioVisual visual={question.visual} />}
      {question.periodicTable && <PeriodicTableButton />}

      {question.input === "typing" ? (
        <form
          className="context-question__typing"
          onSubmit={(event) => {
            event.preventDefault();
            submit(typed);
          }}
        >
          <input
            ref={inputRef}
            className={`context-question__input${result ? ` context-question__input--${result.status}` : ""}`}
            type="text"
            value={typed}
            placeholder="Type your answer"
            aria-label="Your answer"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            readOnly={result !== null}
            onChange={(event) => setTyped(event.target.value)}
          />
          {!result && (
            <button type="submit" className="context-question__check" disabled={!typed.trim()}>
              Check
            </button>
          )}
        </form>
      ) : (
        <div className={`context-question__options${isYesNo ? " context-question__options--yes-no" : ""}`}>
          {question.options.map((option, index) => (
            <button
              key={option}
              type="button"
              className={`context-question__option${optionState(option)}`}
              disabled={result !== null}
              onClick={() => submit(option)}
            >
              <span className="context-question__option-key" aria-hidden="true">
                {index + 1}
              </span>
              <span className="context-question__option-text">{option}</span>
            </button>
          ))}
        </div>
      )}

      {result && (
        <div className={`context-question__feedback context-question__feedback--${result.status}`}>
          <p className="context-question__verdict">
            {result.status === "correct" && "Correct!"}
            {result.status === "close" && (
              <>
                Close! Watch the spelling: <strong>{question.answer}</strong>.
              </>
            )}
            {result.status === "wrong" && (
              <>
                Not quite. The answer is <strong>{question.answer}</strong>.
              </>
            )}
          </p>
          {question.info && <p className="context-question__info">{question.info}</p>}
        </div>
      )}

      {result && (
        <button ref={nextRef} type="button" className="context-question__next" onClick={onNext}>
          {isLast ? "See results" : "Next question"}
        </button>
      )}
      {!result && question.input === "choice" && (
        <p className="context-question__hint">Press 1–{question.options.length} to pick an answer.</p>
      )}
    </section>
  );
};

export default ContextQuestion;
