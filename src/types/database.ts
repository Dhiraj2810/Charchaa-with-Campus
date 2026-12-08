import type { UserRole } from "./roles";

export interface Profile {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  branch: string | null;
  degree: string | null;
  year: number | null;
  semester: number | null;
  division: string | null;
  roll_no: string | null;
  prn: string | null;
  faculty_id: string | null;
  designation: string | null;
  is_verified: boolean;
  is_event_lead: boolean;
  goals: string[];
  skills: string[];
  profile_complete: boolean;
  created_at: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string | null;
  branch: string;
  year: number;
  semester: number;
  is_lab: boolean;
  hours_per_week: number;
}

export interface Room {
  id: string;
  name: string;
  type: "class" | "lab";
  capacity: number;
}

export interface FacultyWorkload {
  id: string;
  faculty_id: string;
  subject_id: string;
  branch: string;
  year: number;
  semester: number;
  division: string;
  term: string;
}

export interface Timetable {
  id: string;
  branch: string;
  year: number;
  semester: number;
  division: string;
  status: "draft" | "published" | "rejected";
  reject_reason: string | null;
  approved_by: string | null;
  generated_at: string;
}

export interface TimetableSlot {
  id: string;
  timetable_id: string;
  day: number;
  period: number;
  subject_id: string;
  faculty_id: string;
  room_id: string;
}

export interface ClassTeacher {
  id: string;
  faculty_id: string;
  branch: string;
  year: number;
  division: string;
}

export interface Permission {
  id: string;
  faculty_id: string;
  scope: string;
  granted_by: string;
  expires_at: string;
  created_at: string;
}

export interface EventLeadRequest {
  id: string;
  student_id: string;
  club_name: string;
  role: string;
  coordinator: string;
  proof_url: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  description: string;
  type: "on_campus" | "off_campus";
  date: string;
  venue: string;
  link: string | null;
  posted_by: string | null;
  created_at: string;
}

export interface Opportunity {
  id: string;
  title: string;
  company: string;
  type: "internship" | "job" | "startup";
  skills: string[];
  branches: string[];
  min_year: number;
  link: string;
  created_at: string;
}

export interface SavedOpportunity {
  id: string;
  student_id: string;
  opportunity_id: string;
  status: "saved" | "applied";
}

export interface Roadmap {
  id: string;
  branch: string;
  semester: number;
  milestone: string;
  skills: string[];
}

export interface NotificationItem {
  id: string;
  user_id: string;
  message: string;
  read: boolean;
  created_at: string;
}
