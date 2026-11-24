// Academic Programs, Branches & Durations for GNDEC
export const ACADEMIC_PROGRAMS = {
  "B.Tech": {
    durationYears: 4,
    branches: [
      "Computer Science & Engineering",
      "Information Technology",
      "Electrical Engineering",
      "Mechanical Engineering",
      "Civil Engineering",
      "Electronics & Communication Engineering",
      "Robotics & AI",
    ],
  },
  "M.Tech": {
    durationYears: 2,
    branches: [
      "Computer Science & Engineering",
      "Electronics Engineering",
      "Mechanical Engineering",
      "Production Engineering",
      "Geo Technical Engineering",
      "Structural Engineering",
      "Power Engineering",
      "Environmental Science & Engineering",
    ],
  },
  MBA: {
    durationYears: 2,
    branches: ["Finance", "Marketing", "Human Resource"],
  },
  MCA: {
    durationYears: 2,
    branches: ["Computer Applications"],
  },
  "B.Voc.": {
    durationYears: 3,
    branches: ["Interior Design"],
  },
  "B.Com": {
    durationYears: 3,
    branches: ["Entrepreneurship"],
  },
  BBA: {
    durationYears: 3,
    branches: [],
  },
  BCA: {
    durationYears: 3,
    branches: [],
  },
  "B.Arch": {
    durationYears: 5,
    branches: [],
  },
};

export const COURSE_BRANCH_MAP = Object.fromEntries(
  Object.entries(ACADEMIC_PROGRAMS).map(([course, config]) => [
    course,
    config.branches,
  ]),
);

export const COURSE_OPTIONS = Object.keys(ACADEMIC_PROGRAMS);

export const getYearOptions = (course) => {
  const duration = ACADEMIC_PROGRAMS[course]?.durationYears || 4;
  const labels = ["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year"];
  return labels.slice(0, duration);
};
