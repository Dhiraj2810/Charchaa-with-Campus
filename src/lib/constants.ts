export const APP_NAME = "Charchaa with Campus";
export const COLLEGE_NAME = "NMIET Pune";

export const BRANCHES = ["CSE", "IT", "AI&DS", "E&TC"] as const;
export type Branch = (typeof BRANCHES)[number];

export const DEGREES = ["B.E.", "B.Tech", "M.E.", "M.Tech", "MCA"] as const;
export type Degree = (typeof DEGREES)[number];

export const YEARS = [1, 2, 3, 4] as const;
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export const DIVISIONS = ["A", "B", "C"] as const;

export const STUDENT_GOALS = ["Internship", "Job", "Startup"] as const;
export type StudentGoal = (typeof STUDENT_GOALS)[number];

// HOD option is intentionally excluded from staff self-signup
export const STAFF_DESIGNATIONS = ["Subject Faculty", "Class Teacher"] as const;
export type StaffDesignation = (typeof STAFF_DESIGNATIONS)[number];

export const CURRENT_TERM = "Odd 2026-27";

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;
export const PERIODS = [1, 2, 3, 4, 5, 6] as const;
export const LUNCH_AFTER_PERIOD = 3;
