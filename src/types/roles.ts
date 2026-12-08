import type { LucideIcon } from "lucide-react";

export type UserRole = "student" | "faculty" | "hod";

export interface SidebarNavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export interface RoleMeta {
  id: UserRole;
  label: string;
  shortLabel: string;
  description: string;
  accentClass: string;
}

export const ROLE_META: Record<UserRole, RoleMeta> = {
  student: {
    id: "student",
    label: "Student",
    shortLabel: "Student",
    description: "Campus discussions, peer Q&A, and academic updates",
    accentClass: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
  },
  faculty: {
    id: "faculty",
    label: "Faculty",
    shortLabel: "Faculty",
    description: "Course threads, student queries, and class notices",
    accentClass: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  },
  hod: {
    id: "hod",
    label: "Head of Department",
    shortLabel: "HOD",
    description: "Department oversight, escalations, and circulars",
    accentClass: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  },
};

export const ROLES_ORDER: UserRole[] = ["student", "faculty", "hod"];
