"use client";

import { useState } from "react";
import { CheckCircle2, CircleAlert, Compass, Layers } from "lucide-react";
import { BRANCHES, type Branch } from "@/lib/constants";
import { DOMAIN_ROADMAPS } from "@/data/domain-roadmaps";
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
  const initialBranch: Branch = BRANCHES.includes(defaultBranch as Branch)
    ? (defaultBranch as Branch)
    : BRANCHES[0];

  const [branch, setBranch] = useState<Branch>(initialBranch);
  const domains = DOMAIN_ROADMAPS[branch] ?? [];
  const [selectedDomainId, setSelectedDomainId] = useState<string>(
    domains[0]?.id ?? ""
  );

  const activeDomain =
    domains.find((d) => d.id === selectedDomainId) ?? domains[0];

  const ownedSkills = new Set(
    studentSkills.map((s) => s.trim().toLowerCase())
  );

  const branchMilestones = roadmaps
    .filter((r) => r.branch === branch)
    .sort((a, b) => a.semester - b.semester);

  const handleBranchChange = (b: Branch) => {
    setBranch(b);
    const nextDomains = DOMAIN_ROADMAPS[b] ?? [];
    setSelectedDomainId(nextDomains[0]?.id ?? "");
  };

  const domainAllSkills = activeDomain
    ? Array.from(
        new Set(activeDomain.stages.flatMap((st) => st.skills))
      )
    : [];
  const domainCompletedCount = domainAllSkills.filter((s) =>
    ownedSkills.has(s.toLowerCase())
  ).length;

  return (
    <div className="space-y-8">
      {/* Branch Switcher */}
      <div
        role="group"
        aria-label="Select branch roadmap"
        className="inline-flex flex-wrap rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900"
      >
        {BRANCHES.map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => handleBranchChange(b)}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
              branch === b
                ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
            }`}
          >
            {b}
          </button>
        ))}
      </div>

      {/* Career Domain Tracks */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-sky-600 dark:text-sky-400" />
          <h3 className="text-base font-semibold">
            {branch} Career Domains & Mastery Tracks
          </h3>
        </div>

        <div className="flex flex-wrap gap-2">
          {domains.map((domain) => {
            const isSelected = activeDomain?.id === domain.id;
            return (
              <button
                key={domain.id}
                type="button"
                onClick={() => setSelectedDomainId(domain.id)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-all sm:text-sm ${
                  isSelected
                    ? "border-zinc-900 bg-zinc-900 text-white shadow-xs dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                    : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                }`}
              >
                {domain.name}
              </button>
            );
          })}
        </div>

        {activeDomain ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-col justify-between gap-3 border-b border-zinc-100 pb-4 sm:flex-row sm:items-center dark:border-zinc-800">
              <div>
                <h4 className="text-lg font-semibold">{activeDomain.name}</h4>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {activeDomain.summary}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeDomain.targetRoles.map((role) => (
                    <span
                      key={role}
                      className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>

              <div className="shrink-0 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-center dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-lg font-bold">
                  {domainCompletedCount} / {domainAllSkills.length}
                </p>
                <p className="text-[11px] text-zinc-500">Skills Mastered</p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {activeDomain.stages.map((st, idx) => (
                <div
                  key={st.stage}
                  className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                    Stage {idx + 1}
                  </p>
                  <h5 className="mt-0.5 text-sm font-semibold">{st.stage}</h5>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {st.skills.map((skill) => {
                      const hasSkill = ownedSkills.has(skill.toLowerCase());
                      return (
                        <span
                          key={skill}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            hasSkill
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
                              : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
                          }`}
                        >
                          {hasSkill ? (
                            <CheckCircle2 className="h-3 w-3 shrink-0" />
                          ) : (
                            <CircleAlert className="h-3 w-3 shrink-0" />
                          )}
                          {skill}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* Semester Milestones */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-semibold">
            {branch} Semester-Wise Milestones
          </h3>
        </div>

        {branchMilestones.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950">
            No semester milestones configured for {branch} yet.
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
                      <h4 className="text-base font-semibold">
                        {item.milestone}
                      </h4>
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
      </section>
    </div>
  );
}
