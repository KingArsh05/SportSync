/**
 * Academic Programs, Branches & Durations for Guru Nanak Dev Engineering College (GNDEC)
 * Used across backend models, controllers, and validation schemas.
 */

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

// Course options list
export const COURSE_OPTIONS = Object.keys(ACADEMIC_PROGRAMS);

// Map each course to its allowed branches
export const COURSE_BRANCH_MAP = Object.fromEntries(
  Object.entries(ACADEMIC_PROGRAMS).map(([course, config]) => [
    course,
    config.branches,
  ])
);

// All unique valid branch names across all programs
export const ALL_BRANCHES = Array.from(
  new Set(
    Object.values(ACADEMIC_PROGRAMS).flatMap((program) => program.branches)
  )
);

// Maximum year labels available across programs (up to 5th Year for B.Arch)
export const ALL_YEAR_OPTIONS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "5th Year",
];

// Helper to get allowed years for a specific course
export const getYearOptions = (course) => {
  const duration = ACADEMIC_PROGRAMS[course]?.durationYears || 4;
  return ALL_YEAR_OPTIONS.slice(0, duration);
};

// Validator helper function for Mongoose models or request validation
export const isValidAcademicCombination = ({ course, branch, year }) => {
  if (!course || !ACADEMIC_PROGRAMS[course]) {
    return { valid: false, message: `Invalid course: '${course}'` };
  }

  const program = ACADEMIC_PROGRAMS[course];

  // If program specifies branches, branch must be one of them
  if (program.branches.length > 0) {
    if (!branch || !program.branches.includes(branch)) {
      return {
        valid: false,
        message: `'${branch}' is not a valid branch for ${course}. Allowed: ${program.branches.join(", ")}`,
      };
    }
  }

  // Validate year within program duration
  if (year) {
    const validYears = getYearOptions(course);
    if (!validYears.includes(year)) {
      return {
        valid: false,
        message: `'${year}' exceeds program duration of ${program.durationYears} years for ${course}`,
      };
    }
  }

  return { valid: true };
};
