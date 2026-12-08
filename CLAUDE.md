# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project state

`eng-vocab-study` is a freshly scaffolded React 19 + Vite 8 app (from the `create-vite` React JS template). [src/App.jsx](src/App.jsx) sets up React Router with `Homepage` at `/`. The template's images have been removed, but its stylesheets ([src/App.css](src/App.css), [src/index.css](src/index.css)) remain; treat them as disposable when building features.

## Commands

- `npm run dev`: start the Vite dev server with HMR
- `npm run build`: production build to `dist/`
- `npm run preview`: serve the built `dist/`
- `npm run lint`: run oxlint (config in [.oxlintrc.json](.oxlintrc.json))

No test runner is configured. If tests are needed, Vitest is the natural fit with Vite (it would need to be installed).

## Project structure

- `src/views/`: page-level components, one per route. Routes are defined in [src/App.jsx](src/App.jsx) with React Router (the `react-router` package).
- `src/components/`: reusable components. Each lives in its own PascalCase folder named after the component, holding `ComponentName.jsx` and `ComponentName.css`; the `.jsx` imports its own `.css`. Example: [src/components/StudySetCards/StudySetCards.jsx](src/components/StudySetCards/StudySetCards.jsx).

## Stack notes

- Plain JavaScript/JSX (no TypeScript), ES modules (`"type": "module"`).
- Entry: [index.html](index.html) loads [src/index.jsx](src/index.jsx), which mounts `<App />` inside `StrictMode` (effects run twice in dev).
- Linting uses **oxlint**, not ESLint. Enabled plugins: `react`, `oxc`. Notable rules: `react/rules-of-hooks` (error) and `react/only-export-components` (warn; keeps component files Fast Refresh–compatible, so put non-component exports in separate modules).
- The React Compiler is not enabled.

## Code style

- Use double quotes for strings and always end statements with semicolons. No formatter or lint rule enforces this, so follow it by hand.
- Write every function as an arrow function (e.g. `const App = () => { ... };`), including components; don't use function declarations.
