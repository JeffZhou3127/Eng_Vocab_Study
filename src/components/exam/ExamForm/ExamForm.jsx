import { useEffect, useMemo, useRef, useState } from "react";
import { buildMatchingRows, countUsedWords, getPartOfSpeechOptions, getWordOptions } from "../../../utils/examMatching.js";
import { gradeExam } from "../../../utils/examGrade.js";
import { buildRelatedQuestions } from "../../../utils/examRelated.js";
import { buildRootQuestions } from "../../../utils/examRoots.js";
import { buildStory } from "../../../utils/examStory.js";
import ExamMatching from "../ExamMatching/ExamMatching.jsx";
import ExamRelated from "../ExamRelated/ExamRelated.jsx";
import ExamResults from "../ExamResults/ExamResults.jsx";
import ExamRoots from "../ExamRoots/ExamRoots.jsx";
import ExamSection from "../ExamSection/ExamSection.jsx";
import ExamStory from "../ExamStory/ExamStory.jsx";
import ExamWordBank from "../ExamWordBank/ExamWordBank.jsx";
import "./ExamForm.css";

// One practice exam for a set's `words`: every section, built (shuffled and
// picked) when it mounts, then a submit button. Submitting grades the answers,
// marks each one, locks the form and shows ExamResults. `onRetake` is called by
// the results' "Take a new exam"; the parent remounts this with a new `key`.
const ExamForm = ({ words, slug, course, onRetake }) => {
  // The graded exam (from gradeExam) once submitted, or null.
  const [result, setResult] = useState(null);
  const resultsRef = useRef(null);
  const graded = result !== null;

  // Section 1: matching definitions. Answers by row id: { word, partOfSpeech }.
  const matchingRows = useMemo(() => buildMatchingRows(words), [words]);
  const wordOptions = useMemo(() => getWordOptions(words), [words]);
  const partOfSpeechOptions = useMemo(() => getPartOfSpeechOptions(words), [words]);
  const [matchingAnswers, setMatchingAnswers] = useState({});
  const answerMatching = (rowId, field, value) => {
    setMatchingAnswers((current) => ({
      ...current,
      [rowId]: { ...current[rowId], [field]: value },
    }));
  };
  const matchingAnswered = matchingRows.filter(
    (row) => matchingAnswers[row.id]?.word && matchingAnswers[row.id]?.partOfSpeech,
  ).length;
  // The word bank beside the table crosses out words already picked.
  const usedWords = useMemo(() => countUsedWords(wordOptions, matchingAnswers), [wordOptions, matchingAnswers]);

  // Section 2: roots. Answers by question id: the typed text.
  const rootQuestions = useMemo(() => buildRootQuestions(words), [words]);
  const [rootAnswers, setRootAnswers] = useState({});
  const answerRoot = (questionId, text) => {
    setRootAnswers((current) => ({ ...current, [questionId]: text }));
  };
  const rootsAnswered = rootQuestions.filter((question) => rootAnswers[question.id]?.trim()).length;

  // Section 3: synonyms and antonyms. Answers by question id: the chosen word.
  const relatedQuestions = useMemo(() => buildRelatedQuestions(words), [words]);
  const [relatedAnswers, setRelatedAnswers] = useState({});
  const answerRelated = (questionId, word) => {
    setRelatedAnswers((current) => ({ ...current, [questionId]: word }));
  };
  const relatedAnswered = relatedQuestions.filter((question) => relatedAnswers[question.id]).length;

  // Section 4: a story with a blank for every word. Answers by blank id: the chosen form.
  const story = useMemo(() => buildStory(words, slug), [words, slug]);
  const [storyAnswers, setStoryAnswers] = useState({});
  const answerStory = (blankId, word) => {
    setStoryAnswers((current) => ({ ...current, [blankId]: word }));
  };
  const storyAnswered = story ? story.blanks.filter((blank) => storyAnswers[blank.id]).length : 0;

  // Sections a set cannot fill are left out, and the rest are numbered in order.
  const shownSections = [
    "matching",
    rootQuestions.length > 0 && "roots",
    relatedQuestions.length > 0 && "related",
    story && "story",
  ].filter(Boolean);
  const sectionNumber = (key) => shownSections.indexOf(key) + 1;
  const sectionTitles = {
    matching: "Matching definitions",
    roots: "Roots",
    related: "Synonyms and antonyms",
    story: "Fill in the blanks",
  };
  const totalQuestions =
    matchingRows.length + rootQuestions.length + relatedQuestions.length + (story?.blanks.length ?? 0);
  const unanswered = totalQuestions - (matchingAnswered + rootsAnswered + relatedAnswered + storyAnswered);

  // Blank answers are graded as wrong.
  const submit = (event) => {
    event.preventDefault();
    setResult(
      gradeExam({
        matching: { rows: matchingRows, answers: matchingAnswers },
        roots: { questions: rootQuestions, answers: rootAnswers },
        related: { questions: relatedQuestions, answers: relatedAnswers },
        story: { story, answers: storyAnswers },
      }),
    );
  };

  // Enter in a text field would submit the whole exam, so only the button does.
  const blockEnterSubmit = (event) => {
    if (event.key === "Enter" && event.target.tagName === "INPUT") event.preventDefault();
  };

  // Brings the results into view once graded.
  useEffect(() => {
    if (graded) {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      resultsRef.current?.focus({ preventScroll: true });
    }
  }, [graded]);

  const sectionProps = (key) => ({
    number: sectionNumber(key),
    title: sectionTitles[key],
    score: result?.sections[key],
  });

  return (
  <form className="exam-form" onSubmit={submit} onKeyDown={blockEnterSubmit}>
    {/* Disabled once graded, so the answers can be reviewed but not changed. */}
    <fieldset className="exam-form__fields" disabled={graded}>
      <ExamSection
        {...sectionProps("matching")}
        instructions="For each definition, choose the word it describes and that word's part of speech."
        answered={matchingAnswered}
        total={matchingRows.length}
      >
        <div className="exam-form__matching">
          <div className="exam-form__matching-main">
            <ExamMatching
              rows={matchingRows}
              wordOptions={wordOptions}
              partOfSpeechOptions={partOfSpeechOptions}
              answers={matchingAnswers}
              onAnswer={answerMatching}
              marks={result?.sections.matching.marks}
            />
          </div>
          <ExamWordBank words={wordOptions} counts={usedWords} />
        </div>
      </ExamSection>
      {rootQuestions.length > 0 && (
        <ExamSection
          {...sectionProps("roots")}
          instructions="Type the meaning of each root, or the root that has each meaning."
          answered={rootsAnswered}
          total={rootQuestions.length}
        >
          <ExamRoots
            questions={rootQuestions}
            answers={rootAnswers}
            onAnswer={answerRoot}
            marks={result?.sections.roots?.marks}
          />
        </ExamSection>
      )}
      {relatedQuestions.length > 0 && (
        <ExamSection
          {...sectionProps("related")}
          instructions="Choose the word that each synonym or antonym belongs to."
          answered={relatedAnswered}
          total={relatedQuestions.length}
        >
          <ExamRelated
            questions={relatedQuestions}
            wordOptions={wordOptions}
            answers={relatedAnswers}
            onAnswer={answerRelated}
            marks={result?.sections.related?.marks}
          />
        </ExamSection>
      )}
      {story && (
        <ExamSection
          {...sectionProps("story")}
          instructions="Choose the word that best completes each blank in the story."
          answered={storyAnswered}
          total={story.blanks.length}
        >
          <ExamStory
            story={story}
            answers={storyAnswers}
            onAnswer={answerStory}
            marks={result?.sections.story?.marks}
          />
        </ExamSection>
      )}
    </fieldset>
    {graded ? (
      <ExamResults
        ref={resultsRef}
        result={result}
        sections={shownSections.map((key) => ({
          key,
          number: sectionNumber(key),
          title: sectionTitles[key],
          ...result.sections[key],
        }))}
        course={course}
        onRetake={onRetake}
      />
    ) : (
      <div className="exam-form__submit">
        {unanswered > 0 && (
          <p className="exam-form__unanswered">
            {unanswered} {unanswered === 1 ? "question is" : "questions are"} unanswered and will be marked
            wrong.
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

export default ExamForm;
