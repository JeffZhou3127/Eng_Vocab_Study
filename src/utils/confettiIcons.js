// Confetti icons live in src/assets/icons/confetti/<course id>/, one folder per
// course (its `id` in courses.js). A course without a folder uses `default/`,
// so a new course only needs a folder of single-color SVGs.
const iconFiles = import.meta.glob("../assets/icons/confetti/*/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});

const iconsByCourse = Object.entries(iconFiles).reduce((groups, [path, url]) => {
  const folder = path.split("/").at(-2);
  (groups[folder] ??= []).push(url);
  return groups;
}, {});

export const getConfettiIcons = (courseId) => iconsByCourse[courseId] ?? iconsByCourse.default ?? [];
