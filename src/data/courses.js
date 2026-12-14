// The classes study sets are for. Each course's pill on a study set card is
// tinted with its own color (a --course-* theme variable in index.css). `id`
// matches the course's key and is what the homepage's class filter tracks.
export const courses = {
  english9Acc: {
    id: "english9Acc",
    name: "English 9 Acc",
    color: "var(--course-english-9-acc)",
  },
  coreBiologyAcc: {
    id: "coreBiologyAcc",
    name: "CORE Biology Acc",
    color: "var(--course-core-biology-acc)",
  },
};

// Every course, in the order the homepage's class filter lists them.
export const courseList = Object.values(courses);
