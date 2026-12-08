"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  BRANCHES,
  CURRENT_TERM,
  DIVISIONS,
  SEMESTERS,
  YEARS,
} from "@/lib/constants";
import {
  addWorkloadAction,
  deleteWorkloadAction,
} from "@/lib/actions/timetable";
import type { Subject } from "@/types/database";

interface WorkloadRow {
  id: string;
  branch: string;
  year: number;
  semester: number;
  division: string;
  term: string;
  subject: { id: string; name: string; code: string | null; is_lab: boolean } | null;
}

interface WorkloadFormClientProps {
  subjects: Subject[];
  workloads: WorkloadRow[];
}

export function WorkloadFormClient({
  subjects,
  workloads,
}: WorkloadFormClientProps) {
  const [isPending, startTransition] = useTransition();
  const [branch, setBranch] = useState<string>(BRANCHES[0]);
  const [year, setYear] = useState<number>(3);
  const [semester, setSemester] = useState<number>(5);
  const [division, setDivision] = useState<string>(DIVISIONS[0]);
  const [term, setTerm] = useState<string>(CURRENT_TERM);

  const filteredSubjects = subjects.filter(
    (s) => s.branch === branch && s.year === year && s.semester === semester
  );
  const [subjectId, setSubjectId] = useState<string>(
    filteredSubjects[0]?.id ?? ""
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedSubjectId =
    filteredSubjects.some((s) => s.id === subjectId)
      ? subjectId
      : (filteredSubjects[0]?.id ?? "");

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!selectedSubjectId) {
      setFeedback("No subjects configured for this branch/year/semester.");
      return;
    }
    startTransition(async () => {
      const res = await addWorkloadAction({
        subject_id: selectedSubjectId,
        branch,
        year,
        semester,
        division,
        term,
      });
      setFeedback(res.error ?? res.success ?? null);
    });
  };

  const handleDelete = (id: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteWorkloadAction(id);
      setFeedback(res.error ?? res.success ?? null);
    });
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950"
      >
        <h3 className="text-base font-semibold">Add Subject to Term Workload</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="wl-branch" className="block text-xs font-medium text-zinc-500">
              Branch
            </label>
            <select
              id="wl-branch"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              {BRANCHES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="wl-year" className="block text-xs font-medium text-zinc-500">
              Year
            </label>
            <select
              id="wl-year"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  Year {y}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="wl-sem" className="block text-xs font-medium text-zinc-500">
              Semester
            </label>
            <select
              id="wl-sem"
              value={semester}
              onChange={(e) => setSemester(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  Sem {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="wl-div" className="block text-xs font-medium text-zinc-500">
              Division
            </label>
            <select
              id="wl-div"
              value={division}
              onChange={(e) => setDivision(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              {DIVISIONS.map((d) => (
                <option key={d} value={d}>
                  Div {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="wl-term" className="block text-xs font-medium text-zinc-500">
              Term
            </label>
            <input
              id="wl-term"
              type="text"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
          <div>
            <label htmlFor="wl-subj" className="block text-xs font-medium text-zinc-500">
              Subject
            </label>
            <select
              id="wl-subj"
              value={selectedSubjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              {filteredSubjects.length === 0 ? (
                <option value="">No subjects for scope</option>
              ) : (
                filteredSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code ? `${s.code} · ` : ""}
                    {s.name} ({s.is_lab ? "Lab" : "Theory"})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {feedback ? (
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300">
            {feedback}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isPending || !selectedSubjectId}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          <Plus className="h-4 w-4" />
          {isPending ? "Saving..." : "Save Workload"}
        </button>
      </form>

      <div className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <h3 className="text-base font-semibold">My Assigned Subjects</h3>
        </div>
        {workloads.length === 0 ? (
          <p className="p-6 text-sm text-zinc-500">
            No subjects assigned yet for this term.
          </p>
        ) : (
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {workloads.map((w) => (
              <div
                key={w.id}
                className="flex items-center justify-between px-6 py-3"
              >
                <div>
                  <p className="text-sm font-medium">
                    {w.subject?.name ?? "Subject"}{" "}
                    {w.subject?.is_lab ? (
                      <span className="ml-1 rounded bg-violet-100 px-1.5 py-0.5 text-[10px] font-semibold text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                        LAB
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {w.branch} · Year {w.year} · Sem {w.semester} · Div{" "}
                    {w.division} · {w.term}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(w.id)}
                  aria-label="Remove workload"
                  className="rounded-md p-1.5 text-zinc-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
