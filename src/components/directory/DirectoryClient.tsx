"use client";

import { useState } from "react";
import { Mail, Search } from "lucide-react";
import { BRANCHES } from "@/lib/constants";

export interface DirectoryEntry {
  id: string;
  name: string;
  email: string;
  role: string;
  branch: string | null;
  designation: string | null;
  subjects: string[];
}

export function DirectoryClient({ entries }: { entries: DirectoryEntry[] }) {
  const [query, setQuery] = useState("");
  const [branchFilter, setBranchFilter] = useState<string>("all");

  const q = query.trim().toLowerCase();
  const filtered = entries.filter((entry) => {
    if (branchFilter !== "all" && entry.branch !== branchFilter) return false;
    if (!q) return true;
    return (
      entry.name.toLowerCase().includes(q) ||
      (entry.branch ?? "").toLowerCase().includes(q) ||
      (entry.designation ?? "").toLowerCase().includes(q) ||
      entry.subjects.some((s) => s.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, department, or subject..."
            aria-label="Search faculty directory"
            className="w-full rounded-lg border border-zinc-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <select
          aria-label="Filter by department"
          value={branchFilter}
          onChange={(e) => setBranchFilter(e.target.value)}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        >
          <option value="all">All Departments</option>
          {BRANCHES.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950">
          No matching faculty members found.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold">{entry.name}</h3>
                  <p className="text-xs text-zinc-500">
                    {entry.designation ?? entry.role.toUpperCase()} ·{" "}
                    {entry.branch ?? "NMIET"}
                  </p>
                </div>
                <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium uppercase text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  {entry.role}
                </span>
              </div>

              {entry.subjects.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {entry.subjects.map((subj) => (
                    <span
                      key={subj}
                      className="rounded bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-800 dark:bg-sky-950/50 dark:text-sky-300"
                    >
                      {subj}
                    </span>
                  ))}
                </div>
              ) : null}

              <a
                href={`mailto:${entry.email}`}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
              >
                <Mail className="h-3.5 w-3.5" />
                {entry.email}
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
