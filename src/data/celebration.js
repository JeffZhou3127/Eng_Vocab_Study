// The score (in percent, inclusive) a results screen needs to shower confetti.
// Recall counts cards rated Remembered, Context counts correct answers (close
// ones don't count) and Exam uses the exam's percentage.
export const celebrationThresholds = {
  recall: 100,
  context: 95,
  exam: 90,
};

// How many confetti pieces fall, and the range of their fall and start delay
// in seconds.
export const CONFETTI_PIECES = 70;
export const CONFETTI_FALL_SECONDS = { min: 2.5, max: 4.5 };
export const CONFETTI_DELAY_SECONDS = 1.2;

export const meetsCelebration = (method, percent) => percent >= celebrationThresholds[method];
