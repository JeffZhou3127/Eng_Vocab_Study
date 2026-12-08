import { ROOTS_QUESTION_COUNT } from "../data/exam.js";
import { answerSimilarity, CLOSE_SIMILARITY, collectRoots } from "./contextQuiz.js";
import { shuffle } from "./shuffle.js";

// Up to ROOTS_QUESTION_COUNT questions, one per root that has a meaning, in
// random order. Each randomly gives the root and asks for its meaning, or
// gives the meaning and asks for the root.
export const buildRootQuestions = (words) =>
  shuffle(collectRoots(words).filter((root) => root.meaning !== null))
    .slice(0, ROOTS_QUESTION_COUNT)
    .map((root) => {
      const askMeaning = Math.random() < 0.5;
      return {
        id: root.name,
        given: askMeaning ? "root" : "meaning",
        prompt: askMeaning ? root.name : root.meaning,
        answer: askMeaning ? root.meaning : root.name,
      };
    });

// Close counts as correct here, as on the real test: a typed answer passes if
// it is at least CLOSE_SIMILARITY alike to the answer (case, hyphens and
// quotes ignored).
export const isRootAnswerCorrect = (question, response) =>
  Boolean(response.trim()) && answerSimilarity(question.answer, response) >= CLOSE_SIMILARITY;
