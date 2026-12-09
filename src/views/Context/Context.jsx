import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import BackButton from "../../components/common/BackButton/BackButton.jsx";
import ListPicker from "../../components/common/ListPicker/ListPicker.jsx";
import ContextQuestion from "../../components/context/ContextQuestion/ContextQuestion.jsx";
import ContextResults from "../../components/context/ContextResults/ContextResults.jsx";
import { getStudySetBySlug } from "../../data/studySets.js";
import { contextQuestionTypes, questionCounts, DEFAULT_QUESTION_COUNT } from "../../data/contextQuiz.js";
import { selectVocabSet } from "../../store/vocabSlice.js";
import { buildQuestionPools, buildQuiz, countQuestions } from "../../utils/contextQuiz.js";
import { getSetColor } from "../../utils/setColor.js";
import triangleIcon from "../../assets/icons/triangle.svg";
import "./Context.css";

// A count can be picked if the set has enough questions for it. The smallest
// count is always allowed; with too few questions the quiz uses them all.
const isCountAvailable = (count, available) => count <= available || count === questionCounts[0];

// "a, b and c"
const joinPhrases = (phrases) =>
  phrases.length > 1 ? `${phrases.slice(0, -1).join(", ")} and ${phrases[phrases.length - 1]}` : (phrases[0] ?? "");

// Contextual practice quiz for a study set. The set comes from ?set=<slug>.
// The user picks how many questions to answer, takes the quiz, then sees results.
const Context = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const slug = searchParams.get("set");
  const studySet = getStudySetBySlug(slug);
  const vocabSet = useSelector(selectVocabSet(slug));
  const allWords = useMemo(() => vocabSet?.words ?? [], [vocabSet]);
  const title = studySet?.title ?? vocabSet?.title ?? "Study set";
  const color = studySet ? getSetColor(studySet.id) : undefined;
  const backTo = studySet ? `/?set=${encodeURIComponent(studySet.slug)}&method=context` : "/";

  // Combined sets split their words into lists (`list`). Their lists are
  // chosen in a popup before the quiz is set up, and can be changed later.
  const listCounts = {};
  allWords.forEach((entry) => {
    if (entry.list) listCounts[entry.list] = (listCounts[entry.list] ?? 0) + 1;
  });
  const lists = Object.keys(listCounts);
  const hasLists = lists.length > 1;

  // null until the lists are picked (always null for sets without lists).
  const [selectedLists, setSelectedLists] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(hasLists);
  const words = useMemo(
    () => (selectedLists ? allWords.filter((entry) => selectedLists.includes(entry.list)) : allWords),
    [allWords, selectedLists],
  );
  // Nothing to quiz on until a combined set's lists are picked.
  const ready = !hasLists || selectedLists !== null;

  const pools = useMemo(() => buildQuestionPools(words, slug), [words, slug]);
  const available = countQuestions(pools);
  // Only the question types this set has, e.g. no roots for a definitions-only set.
  const mix = joinPhrases(contextQuestionTypes.filter((_, index) => pools[index].length > 0).map((type) => type.phrase));
  const [count, setCount] = useState(DEFAULT_QUESTION_COUNT);
  const pickedCount = isCountAvailable(count, available)
    ? count
    : [...questionCounts].reverse().find((option) => isCountAvailable(option, available));

  // The arrows step through the counts the set can fill (5 at a time).
  const countOptions = questionCounts.filter((option) => isCountAvailable(option, available));
  const countIndex = countOptions.indexOf(pickedCount);
  const fewer = countOptions[countIndex - 1];
  const more = countOptions[countIndex + 1];

  // "setup" (pick a length), "quiz" or "results".
  const [phase, setPhase] = useState("setup");
  const [questions, setQuestions] = useState([]);
  const [position, setPosition] = useState(0);
  const [results, setResults] = useState([]);

  // Picking lists goes back to setup, since the quiz's words changed.
  const confirmLists = (picked) => {
    setSelectedLists(picked);
    setPickerOpen(false);
    setPhase("setup");
  };

  const start = () => {
    setQuestions(buildQuiz(buildQuestionPools(words, slug), pickedCount));
    setPosition(0);
    setResults([]);
    setPhase("quiz");
  };

  const recordAnswer = (result) => {
    setResults((current) => {
      const next = [...current];
      next[position] = result;
      return next;
    });
  };

  const next = () => {
    if (position + 1 >= questions.length) setPhase("results");
    else setPosition(position + 1);
  };

  const correctCount = results.filter((result) => result?.status === "correct").length;
  const closeCount = results.filter((result) => result?.status === "close").length;
  const question = questions[position];

  return (
    <main className="context" style={{ "--set-color": color, "--method-color": "var(--method-context)" }}>
      <BackButton to={backTo}>Back to study sets</BackButton>
      <header className="context__header">
        <h1 className="context__title">
          <span className="context__highlight">{title}</span>
        </h1>
        <p className="context__subtitle">
          <span className="context__method">Context</span>
          {words.length} {words.length === 1 ? "word" : "words"}
        </p>
      </header>
      {pickerOpen && (
        <ListPicker
          lists={lists}
          counts={listCounts}
          initialSelected={selectedLists ?? lists}
          onConfirm={confirmLists}
          onCancel={() => (selectedLists ? setPickerOpen(false) : navigate(backTo))}
        />
      )}

      {!ready ? null : available === 0 ? (
        <p className="context__empty">
          {words.length > 0 ? "This study set has nothing to quiz on yet." : "This study set has no words yet."}
        </p>
      ) : phase === "setup" ? (
        <section className="context__setup" aria-labelledby="context-setup-title">
          <h2 id="context-setup-title" className="context__setup-title">
            How many questions?
          </h2>
          {hasLists && (
            <button type="button" className="context__lists" onClick={() => setPickerOpen(true)}>
              {selectedLists.length === lists.length ? "All lists" : `${selectedLists.length} of ${lists.length} lists`}
              <span className="context__lists-action">Change</span>
            </button>
          )}
          <div className="context__stepper" style={{ "--icon": `url("${triangleIcon}")` }}>
            <button
              type="button"
              className="context__step context__step--fewer"
              aria-label="5 fewer questions"
              disabled={fewer === undefined}
              onClick={() => setCount(fewer)}
            />
            <output className="context__count" aria-live="polite">
              {pickedCount}
            </output>
            <button
              type="button"
              className="context__step context__step--more"
              aria-label="5 more questions"
              disabled={more === undefined}
              onClick={() => setCount(more)}
            />
          </div>
          <p className="context__setup-note">
            Questions mix {mix}.
            {available < questionCounts[questionCounts.length - 1] &&
              ` This set has ${available} ${available === 1 ? "question" : "questions"}.`}
          </p>
          <button type="button" className="context__start" onClick={start}>
            Start quiz
          </button>
        </section>
      ) : phase === "results" ? (
        <ContextResults
          questions={questions}
          results={results}
          onRetry={start}
          onChangeLength={() => setPhase("setup")}
        />
      ) : (
        question && (
          <>
            <div className="context__progress">
              <span>
                Question {position + 1} / {questions.length}
              </span>
              <span className="context__score">
                {correctCount} correct
                {closeCount > 0 && <span className="context__score-close"> · {closeCount} close</span>}
              </span>
            </div>
            <div
              className="context__progress-bar"
              role="progressbar"
              aria-label="Quiz progress"
              aria-valuemin={0}
              aria-valuemax={questions.length}
              aria-valuenow={results.filter(Boolean).length}
            >
              <span
                className="context__progress-fill"
                style={{ width: `${(results.filter(Boolean).length / questions.length) * 100}%` }}
              />
            </div>
            <ContextQuestion
              key={`${question.id}:${position}`}
              question={question}
              isLast={position + 1 >= questions.length}
              onAnswer={recordAnswer}
              onNext={next}
            />
          </>
        )
      )}
    </main>
  );
};

export default Context;
