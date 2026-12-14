import { normalize } from "./vocabSearch.js";

// True if every space-separated term of the query appears in the set's title,
// description, author or course name (case- and accent-insensitive). An empty
// query matches everything.
export const matchesStudySetQuery = (set, query) => {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const text = normalize([set.title, set.description, set.author, set.course?.name].join("\n"));
  return terms.every((term) => text.includes(term));
};

// True if the query appears in the course's name.
export const matchesCourseQuery = (course, query) => normalize(course.name).includes(normalize(query).trim());
