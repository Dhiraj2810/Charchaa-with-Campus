import { z } from "zod";
import {
  BRANCHES,
  DIVISIONS,
  STAFF_DESIGNATIONS,
  STUDENT_GOALS,
} from "./constants";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const studentSignupSchema = z.object({
  email: z.string().trim().email("Enter a valid college email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const staffSignupSchema = z.object({
  email: z.string().trim().email("Enter a valid staff email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().trim().min(2, "Full name is required").max(100),
  faculty_id: z.string().trim().min(2, "Faculty ID is required").max(32),
  branch: z.enum(BRANCHES, { message: "Select a valid department" }),
  designation: z.enum(STAFF_DESIGNATIONS, {
    message: "Select Subject Faculty or Class Teacher",
  }),
});

export const studentOnboardingSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(100),
  roll_no: z.string().trim().min(2, "Roll number is required").max(30),
  prn: z.string().trim().min(3, "PRN is required").max(30),
  degree: z.string().trim().min(2, "Select your degree/program").max(40),
  branch: z.enum(BRANCHES, { message: "Select a valid branch" }),
  year: z.coerce.number().int().min(1).max(4),
  semester: z.coerce.number().int().min(1).max(8),
  division: z.enum(DIVISIONS, { message: "Select a valid division" }),
  goals: z
    .array(z.enum(STUDENT_GOALS))
    .min(1, "Select at least one goal"),
  skills: z
    .array(z.string().trim().min(1).max(40))
    .min(1, "Add at least one skill")
    .max(30),
});

export const staffApprovalSchema = z.object({
  staffId: z.string().uuid(),
  decision: z.enum(["approve", "reject"]),
});

export const workloadSchema = z.object({
  subject_id: z.string().uuid("Select a valid subject"),
  branch: z.enum(BRANCHES),
  year: z.coerce.number().int().min(1).max(4),
  semester: z.coerce.number().int().min(1).max(8),
  division: z.enum(DIVISIONS),
  term: z.string().trim().min(2).max(40),
});

export const timetableScopeSchema = z.object({
  branch: z.enum(BRANCHES),
  year: z.coerce.number().int().min(1).max(4),
  semester: z.coerce.number().int().min(1).max(8),
  division: z.enum(DIVISIONS),
});

export const eventLeadRequestSchema = z.object({
  club_name: z.string().trim().min(2, "Club name is required").max(100),
  role: z.string().trim().min(2, "Role is required").max(80),
  coordinator: z.string().trim().min(2, "Faculty coordinator is required").max(100),
  proof_url: z.string().trim().url("Enter a valid proof URL (https://...)"),
});

export const createEventSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(120),
  description: z.string().trim().min(5, "Description is required").max(1000),
  type: z.enum(["on_campus", "off_campus"]),
  date: z.string().trim().min(1, "Date is required"),
  venue: z.string().trim().min(2, "Venue is required").max(120),
  link: z
    .string()
    .trim()
    .url("Enter a valid URL")
    .optional()
    .or(z.literal("")),
});
