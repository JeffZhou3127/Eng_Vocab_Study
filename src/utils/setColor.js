const SET_COLOR_COUNT = 10;

// Cycles through the --set-color-0 … --set-color-9 theme variables in index.css.
export const getSetColor = (id) => `var(--set-color-${id % SET_COLOR_COUNT})`;
