"use client";

import { useState } from "react";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { BRANCHES } from "@/lib/constants";
import type { Roadmap } from "@/types/database";

interface RoadmapsClientProps {
  roadmaps: Roadmap[];
  defaultBranch: string;
  studentSkills: string[];
}

export function RoadmapsClient({
  roadmaps,
  defaultBranch,
  studentSkills,
}: RoadmapsClientProps) {
  const [branch, setBranch] = useState<string>(defaultBranch || BRANCHES[0]);
  const ownedSkills = new Set(
    studentSkills.map((s) => s.trim().toLowerCase())
  );

  const branchMilestones = roadmaps
    .filter((r) => r.branch === branch)
    .sort((a, b) => a.semester - b.semester);

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label="Select branch roadmap"
        className="inline-flex flex-wrap rounded-lg border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900"
      >
        {BRANCHES.map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => setBranch(b)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              branch === b
                ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
            }`}
          >
            {b}
          </button>
        ))}
      </div>

      {branchMilestones.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950">
          No roadmap milestones configured for {branch} yet.
        </div>
      ) : (
        <div className="space-y-4">
          {branchMilestones.map((item) => {
            const completed = item.skills.filter((s) =>
              ownedSkills.has(s.toLowerCase())
            );
            const missing = item.skills.filter(
              (s) => !ownedSkills.has(s.toLowerCase())
            );

            return (
              <div
                key={item.id}
                className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                      Semester {item.semester}
                    </span>
                    <h3 className="text-base font-semibold">{item.milestone}</h3>
                  </div>
                  <span className="text-xs font-medium text-zinc-500">
                    {completed.length} / {item.skills.length} skills completed
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {completed.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {skill}
                    </span>
                  ))}
                  {missing.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
                    >
                      <CircleAlert className="h-3.5 w-3.5" />
                      {skill} (Missing)
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
