"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { BRANCHES, SEMESTERS, YEARS } from "@/lib/constants";
import {
  createSubjectAction,
  deleteSubjectAction,
  grantPermissionAction,
  revokePermissionAction,
} from "@/lib/actions/phase6";
import type { Profile, Subject } from "@/types/database";

interface PermissionRow {
  id: string;
  scope: string;
  expires_at: string;
  facultyName: string;
}

interface HodConfigClientProps {
  facultyList: Pick<Profile, "id" | "name" | "branch">[];
  permissions: PermissionRow[];
  subjects: Subject[];
}

export function HodConfigClient({
  facultyList,
  permissions,
  subjects,
}: HodConfigClientProps) {
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);

  // Permission form
  const [facultyId, setFacultyId] = useState(facultyList[0]?.id ?? "");
  const [scope, setScope] = useState("timetable:draft");
  const [days, setDays] = useState(7);

  // Subject form
  const [subName, setSubName] = useState("");
  const [subCode, setSubCode] = useState("");
  const [subBranch, setSubBranch] = useState<string>(BRANCHES[0]);
  const [subYear, setSubYear] = useState<number>(3);
  const [subSem, setSubSem] = useState<number>(5);
  const [subIsLab, setSubIsLab] = useState(false);
  const [subHours, setSubHours] = useState(3);

  const handleGrant = (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await grantPermissionAction({
        faculty_id: facultyId,
        scope,
        days,
      });
      setFeedback(res.error ?? res.success ?? null);
    });
  };

  const handleCreateSubject = (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await createSubjectAction({
        name: subName,
        code: subCode,
        branch: subBranch,
        year: subYear,
        semester: subSem,
        is_lab: subIsLab,
        hours_per_week: subHours,
      });
      setFeedback(res.error ?? res.success ?? null);
      if (res.success) {
        setSubName("");
        setSubCode("");
      }
    });
  };

  return (
    <div className="space-y-8">
      {feedback ? (
        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
          {feedback}
        </div>
      ) : null}

      {/* Scoped Time-Limited Permissions */}
      <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <h3 className="text-base font-semibold">
          Grant Scoped, Time-Limited Faculty Permission
        </h3>
        <form onSubmit={handleGrant} className="grid gap-3 sm:grid-cols-4">
          <select
            aria-label="Select faculty"
            value={facultyId}
            onChange={(e) => setFacultyId(e.target.value)}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {facultyList.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.branch})
              </option>
            ))}
          </select>
          <input
            type="text"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            placeholder="Scope (e.g. timetable:draft)"
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
          <input
            type="number"
            min={1}
            max={365}
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            aria-label="Duration in days"
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button
            type="submit"
            disabled={isPending || !facultyId}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Grant Permission
          </button>
        </form>

        {permissions.length > 0 ? (
          <div className="divide-y divide-zinc-200 border-t border-zinc-200 pt-2 dark:divide-zinc-800 dark:border-zinc-800">
            {permissions.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <div>
                  <span className="font-medium">{p.facultyName}</span> ·{" "}
                  <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs dark:bg-zinc-900">
                    {p.scope}
                  </code>
                  <span className="ml-2 text-xs text-zinc-500">
                    Expires {new Date(p.expires_at).toLocaleDateString("en-IN")}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await revokePermissionAction(p.id);
                      setFeedback(res.error ?? res.success ?? null);
                    })
                  }
                  className="text-xs font-medium text-rose-600 hover:underline"
                >
                  Revoke
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      {/* Semester / Course Configuration (HOD Only) */}
      <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <h3 className="text-base font-semibold">
          Semester & Course Subject Configuration (HOD Only)
        </h3>
        <form onSubmit={handleCreateSubject} className="grid gap-3 sm:grid-cols-4">
          <input
            required
            value={subCode}
            onChange={(e) => setSubCode(e.target.value)}
            placeholder="Code (e.g. CS507)"
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
          <input
            required
            value={subName}
            onChange={(e) => setSubName(e.target.value)}
            placeholder="Subject Name"
            className="sm:col-span-2 rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
          <select
            value={subBranch}
            onChange={(e) => setSubBranch(e.target.value)}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {BRANCHES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <select
            value={subYear}
            onChange={(e) => setSubYear(Number(e.target.value))}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                Year {y}
              </option>
            ))}
          </select>
          <select
            value={subSem}
            onChange={(e) => setSubSem(Number(e.target.value))}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                Sem {s}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            max={10}
            value={subHours}
            onChange={(e) => setSubHours(Number(e.target.value))}
            aria-label="Hours per week"
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={subIsLab}
              onChange={(e) => setSubIsLab(e.target.checked)}
            />
            Lab Subject
          </label>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            <Plus className="h-4 w-4" />
            Add Subject
          </button>
        </form>

        <div className="divide-y divide-zinc-200 border-t border-zinc-200 pt-2 dark:divide-zinc-800 dark:border-zinc-800">
          {subjects.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between py-2.5 text-sm"
            >
              <div>
                <span className="font-medium">
                  {s.code ? `${s.code} · ` : ""}
                  {s.name}
                </span>
                <span className="ml-2 text-xs text-zinc-500">
                  {s.branch} · Y{s.year} · S{s.semester} · {s.hours_per_week}h/wk
                  {s.is_lab ? " · LAB" : ""}
                </span>
              </div>
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  startTransition(async () => {
                    const res = await deleteSubjectAction(s.id);
                    setFeedback(res.error ?? res.success ?? null);
                  })
                }
                aria-label={`Delete ${s.name}`}
                className="rounded p-1 text-zinc-500 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
