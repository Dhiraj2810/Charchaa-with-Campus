"use client";

import { useState, useTransition } from "react";
import {
  Bookmark,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import {
  refreshOpportunitiesAction,
  toggleSavedOpportunityAction,
} from "@/lib/actions/opportunities";
import type { MatchedOpportunity } from "@/lib/matching";
import type { Opportunity } from "@/types/database";

interface OpportunitiesClientProps {
  matches: MatchedOpportunity<Opportunity>[];
  savedStatusMap: Record<string, "saved" | "applied">;
  hasStartupGoal: boolean;
}

export function OpportunitiesClient({
  matches,
  savedStatusMap,
  hasStartupGoal,
}: OpportunitiesClientProps) {
  const [isPending, startTransition] = useTransition();
  const [filter, setFilter] = useState<"all" | "internship" | "job" | "startup">(
    "all"
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered =
    filter === "all"
      ? matches
      : matches.filter((m) => m.opportunity.type === filter);

  const handleSave = (id: string, status: "saved" | "applied") => {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleSavedOpportunityAction(id, status);
      setFeedback(res.error ?? res.success ?? null);
    });
  };

  const handleRefresh = () => {
    setFeedback(null);
    startTransition(async () => {
      const res = await refreshOpportunitiesAction();
      setFeedback(res.error ?? res.success ?? null);
    });
  };

  const filterTypes: Array<{ id: "all" | "internship" | "job" | "startup"; label: string }> = [
    { id: "all", label: "All Matches" },
    { id: "internship", label: "Internships" },
    { id: "job", label: "Jobs" },
    ...(hasStartupGoal ? [{ id: "startup" as const, label: "Startups" }] : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter opportunities by type"
          className="inline-flex flex-wrap rounded-lg border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900"
        >
          {filterTypes.map((ft) => (
            <button
              key={ft.id}
              type="button"
              onClick={() => setFilter(ft.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                filter === ft.id
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
              }`}
            >
              {ft.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={isPending}
          onClick={handleRefresh}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isPending ? "animate-spin" : ""}`} />
          Refresh Opportunities
        </button>
      </div>

      {feedback ? (
        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
          {feedback}
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950">
          No matching opportunities found above the threshold. Update your skills
          in My Profile & Skills or refresh the feed.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map(({ opportunity, score, reasons }) => {
            const savedStatus = savedStatusMap[opportunity.id];
            return (
              <article
                key={opportunity.id}
                className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium uppercase text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {opportunity.type}
                      </span>
                      <h3 className="mt-2 text-base font-semibold">
                        {opportunity.title}
                      </h3>
                      <p className="text-xs text-zinc-500">
                        {opportunity.company} · Min Year {opportunity.min_year}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      {score}% match
                    </div>
                  </div>

                  <ul className="mt-3 space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                    {reasons.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {opportunity.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleSave(opportunity.id, "saved")}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                        savedStatus === "saved"
                          ? "border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300"
                          : "border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      {savedStatus === "saved" ? "Saved" : "Save"}
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleSave(opportunity.id, "applied")}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                        savedStatus === "applied"
                          ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {savedStatus === "applied" ? "Applied" : "Mark Applied"}
                    </button>
                  </div>

                  <a
                    href={opportunity.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-900 underline underline-offset-4 dark:text-zinc-100"
                  >
                    Apply Link
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
