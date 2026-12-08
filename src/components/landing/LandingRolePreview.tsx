"use client";

import { useState } from "react";
import {
  Award,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Compass,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";

type PreviewRole = "student" | "faculty" | "hod";

const PREVIEW_DATA: Record<
  PreviewRole,
  {
    badge: string;
    title: string;
    subtitle: string;
    accent: string;
    items: Array<{ label: string; detail: string; status: string }>;
  }
> = {
  student: {
    badge: "CSE · Sem 5 · Div A",
    title: "Student Workspace",
    subtitle: "Personalized timetable, AI-matched internships, and skill-gap roadmaps.",
    accent: "text-sky-600 bg-sky-50 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
    items: [
      {
        label: "Full-Stack Next.js Intern · ZestPay",
        detail: "Matches 4 of 4 skills · Fits Internship goal",
        status: "94% Match",
      },
      {
        label: "CSE Sem 5 Div A Timetable",
        detail: "5 days × 6 periods · Lunch after P3 · Labs in LAB-CS1",
        status: "Published",
      },
      {
        label: "Semester 5 Career Roadmap",
        detail: "React, Next.js, PostgreSQL completed · Docker next",
        status: "3/4 Skills",
      },
    ],
  },
  faculty: {
    badge: "Verified Faculty · CSE",
    title: "Faculty Workspace",
    subtitle: "Term subject preferences, teaching schedule, and distraction-free campus events.",
    accent: "text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    items: [
      {
        label: "Semester Subject Form (Odd 2026-27)",
        detail: "DBMS (CS501) & DBMS Lab (CS505L) · CSE Sem 5 Div A",
        status: "Submitted",
      },
      {
        label: "My Teaching Schedule",
        detail: "Zero double-booking across divisions & labs",
        status: "Synced",
      },
      {
        label: "Events Hub (On-Campus Only)",
        detail: "Off-campus feeds hidden at query & RLS level",
        status: "Scoped",
      },
    ],
  },
  hod: {
    badge: "Head of Department",
    title: "HOD Governance Console",
    subtitle: "Timetable generation, staff verification, and 2-HOD event-lead quorum.",
    accent: "text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    items: [
      {
        label: "Backtracking Timetable Solver",
        detail: "Hard & soft constraints checked · Instant clash report",
        status: "Ready",
      },
      {
        label: "Event Lead Quorum Queue",
        detail: "Transactional 2-of-3 HOD approval via cast_hod_vote()",
        status: "2/3 Quorum",
      },
      {
        label: "Staff Verification & Permissions",
        detail: "Approve new faculty & grant time-limited edit scopes",
        status: "Audited",
      },
    ],
  },
};

export function LandingRolePreview() {
  const [role, setRole] = useState<PreviewRole>("student");
  const current = PREVIEW_DATA[role];

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white/90 p-5 shadow-xl shadow-zinc-950/5 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/90 dark:shadow-black/30">
      {/* Window chrome + role tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </div>

        <div
          role="tablist"
          aria-label="Preview role workspace"
          className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 dark:border-zinc-800 dark:bg-zinc-950"
        >
          {(["student", "faculty", "hod"] as const).map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={role === r}
              onClick={() => setRole(r)}
              className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${
                role === r
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {r === "hod" ? "HOD" : r}
            </button>
          ))}
        </div>
      </div>

      {/* Preview body */}
      <div className="mt-4 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${current.accent}`}
            >
              {current.badge}
            </span>
            <h3 className="mt-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {current.title}
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {current.subtitle}
            </p>
          </div>
          {role === "student" ? (
            <Briefcase className="h-5 w-5 shrink-0 text-sky-500" />
          ) : role === "faculty" ? (
            <CalendarDays className="h-5 w-5 shrink-0 text-emerald-500" />
          ) : (
            <ShieldCheck className="h-5 w-5 shrink-0 text-amber-500" />
          )}
        </div>

        <div className="space-y-2.5">
          {current.items.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-3 dark:border-zinc-800 dark:bg-zinc-950/70"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {item.label}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                  {item.detail}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-zinc-900 px-2.5 py-0.5 text-[10px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                {item.status}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-zinc-100 pt-3 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            Protected by Supabase RLS
          </span>
          <span className="inline-flex items-center gap-1">
            {role === "student" ? (
              <Compass className="h-3.5 w-3.5 text-sky-500" />
            ) : role === "faculty" ? (
              <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <>
                <UserCheck className="h-3.5 w-3.5 text-amber-500" />
                <Award className="h-3.5 w-3.5 text-amber-500" />
              </>
            )}
            NMIET Pune
          </span>
        </div>
      </div>
    </div>
  );
}
