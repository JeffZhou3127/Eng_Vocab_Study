import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import BackButton from "../../components/common/BackButton/BackButton.jsx";
import ExamMatching from "../../components/exam/ExamMatching/ExamMatching.jsx";
import ExamRelated from "../../components/exam/ExamRelated/ExamRelated.jsx";
import ExamRoots from "../../components/exam/ExamRoots/ExamRoots.jsx";
import ExamSection from "../../components/exam/ExamSection/ExamSection.jsx";
import ExamStory from "../../components/exam/ExamStory/ExamStory.jsx";
import { getStudySetBySlug } from "../../data/studySets.js";
import { selectVocabSet } from "../../store/vocabSlice.js";
import { buildMatchingRows, getPartOfSpeechOptions, getWordOptions } from "../../utils/examMatching.js";
import { buildRelatedQuestions } from "../../utils/examRelated.js";
import { buildRootQuestions } from "../../utils/examRoots.js";
import { buildStory } from "../../utils/examStory.js";
import { getSetColor } from "../../utils/setColor.js";
import "./Exam.css";

// Practice exam for a study set, filled out as one long form split into
// sections. The set comes from ?set=<slug>.
const Exam = () => {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get("set");
  const studySet = getStudySetBySlug(slug);
  const vocabSet = useSelector(selectVocabSet(slug));
  const words = useMemo(() => vocabSet?.words ?? [], [vocabSet]);
  const title = studySet?.title ?? vocabSet?.title ?? "Study set";
  const color = studySet ? getSetColor(studySet.id) : undefined;
  const backTo = studySet ? `/?set=${encodeURIComponent(studySet.slug)}&method=exam` : "/";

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

  // Section 4: a story with a blank for every word. Answers by blank id: the chosen word.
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

  return (
    <main className="exam" style={{ "--set-color": color, "--method-color": "var(--method-exam)" }}>
      <BackButton to={backTo}>Back to study sets</BackButton>
      <header className="exam__header">
        <h1 className="exam__title">
          <span className="exam__highlight">{title}</span>
        </h1>
        <p className="exam__subtitle">
          <span className="exam__method">Exam</span>
          {words.length} {words.length === 1 ? "word" : "words"}
        </p>
      </header>

      {matchingRows.length === 0 ? (
        <p className="exam__empty">This study set has no words yet.</p>
      ) : (
        <form className="exam__form" onSubmit={(event) => event.preventDefault()}>
          <ExamSection
            number={sectionNumber("matching")}
            title="Matching definitions"
            instructions="For each definition, choose the word it describes and that word's part of speech."
            answered={matchingAnswered}
            total={matchingRows.length}
          >
            <ExamMatching
              rows={matchingRows}
              wordOptions={wordOptions}
              partOfSpeechOptions={partOfSpeechOptions}
              answers={matchingAnswers}
              onAnswer={answerMatching}
            />
          </ExamSection>
          {rootQuestions.length > 0 && (
            <ExamSection
              number={sectionNumber("roots")}
              title="Roots"
              instructions="Type the meaning of each root, or the root that has each meaning."
              answered={rootsAnswered}
              total={rootQuestions.length}
            >
              <ExamRoots questions={rootQuestions} answers={rootAnswers} onAnswer={answerRoot} />
            </ExamSection>
          )}
          {relatedQuestions.length > 0 && (
            <ExamSection
              number={sectionNumber("related")}
              title="Synonyms and antonyms"
              instructions="Choose the word that each synonym or antonym belongs to."
              answered={relatedAnswered}
              total={relatedQuestions.length}
            >
              <ExamRelated
                questions={relatedQuestions}
                wordOptions={wordOptions}
                answers={relatedAnswers}
                onAnswer={answerRelated}
              />
            </ExamSection>
          )}
          {story && (
            <ExamSection
              number={sectionNumber("story")}
              title="Fill in the blanks"
              instructions="Choose the word that best completes each blank in the story."
              answered={storyAnswered}
              total={story.blanks.length}
            >
              <ExamStory story={story} answers={storyAnswers} onAnswer={answerStory} />
            </ExamSection>
          )}
        </form>
      )}
    </main>
  );
};

export default Exam;
