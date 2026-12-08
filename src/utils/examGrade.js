import { gradeScale, POINTS } from "../data/exam.js";
import { isRootAnswerCorrect } from "./examRoots.js";

const isSame = (answer, response) => Boolean(response) && answer.trim().toLowerCase() === response.trim().toLowerCase();

const sum = (values) => values.reduce((total, value) => total + value, 0);

// Grades the whole exam. Each section has `marks` (by row/question id: true
// when correct; matching rows have { word, partOfSpeech }), plus `earned` and
// `possible` points. Blank answers are wrong. Sections that aren't on the
// exam are left out. `percent` is out of 100, unrounded.
export const gradeExam = ({ matching, roots, related, story }) => {
  const sections = {};

  const matchingMarks = Object.fromEntries(
    matching.rows.map((row) => {
      const answer = matching.answers[row.id] ?? {};
      return [row.id, { word: isSame(row.word, answer.word), partOfSpeech: isSame(row.partOfSpeech, answer.partOfSpeech) }];
    }),
  );
  sections.matching = {
    marks: matchingMarks,
    earned: sum(
      Object.values(matchingMarks).map(
        (mark) => (mark.word ? POINTS.word : 0) + (mark.partOfSpeech ? POINTS.partOfSpeech : 0),
      ),
    ),
    possible: matching.rows.length * (POINTS.word + POINTS.partOfSpeech),
  };

  const gradeQuestions = (questions, isCorrect) => {
    const marks = Object.fromEntries(questions.map((question) => [question.id, isCorrect(question)]));
    return {
      marks,
      earned: Object.values(marks).filter(Boolean).length * POINTS.question,
      possible: questions.length * POINTS.question,
    };
  };

  if (roots.questions.length > 0) {
    sections.roots = gradeQuestions(roots.questions, (question) =>
      isRootAnswerCorrect(question, roots.answers[question.id] ?? ""),
    );
  }
  if (related.questions.length > 0) {
    sections.related = gradeQuestions(related.questions, (question) =>
      isSame(question.answer, related.answers[question.id]),
    );
  }
  if (story.story) {
    sections.story = gradeQuestions(story.story.blanks, (blank) => isSame(blank.answer, story.answers[blank.id]));
  }

  const earned = sum(Object.values(sections).map((section) => section.earned));
  const possible = sum(Object.values(sections).map((section) => section.possible));
  const percent = possible > 0 ? (earned / possible) * 100 : 0;
  // Rounded first so float error (e.g. 96.99999) never drops a grade.
  return { sections, earned, possible, percent, grade: letterGrade(Math.round(percent * 100) / 100) };
};

// The letter grade (with + or -) for a percentage out of 100.
export const letterGrade = (percent) => gradeScale.find((step) => percent >= step.min).grade;

// Points without a trailing ".0" (e.g. 12 or 12.5).
export const formatPoints = (points) => String(Math.round(points * 10) / 10);

// `base` plus the graded-field class for `correct` (none before grading,
// while `correct` is undefined).
export const markClass = (base, correct) =>
  correct === undefined ? base : `${base} exam-mark-field--${correct ? "correct" : "wrong"}`;
