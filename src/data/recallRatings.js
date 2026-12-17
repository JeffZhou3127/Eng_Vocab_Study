// How the user can rate a Recall flashcard, in button order. `shortcut` is the
// KeyboardEvent.key that picks the rating. `requeue` puts the card back in the
// deck to be tested again later.
export const recallRatings = [
  {
    key: "forgot",
    label: "Don't remember",
    color: "var(--rating-forgot)",
    shortcut: "ArrowLeft",
    shortcutLabel: "←",
    requeue: true,
  },
  {
    key: "close",
    label: "Close",
    color: "var(--rating-close)",
    shortcut: "ArrowDown",
    shortcutLabel: "↓",
    requeue: true,
  },
  { key: "remembered", label: "Remembered", color: "var(--rating-remembered)", shortcut: "ArrowRight", shortcutLabel: "→" },
];

// Order of the arcs on the results ring, starting at the top.
export const resultsOrder = ["remembered", "close", "forgot"];
