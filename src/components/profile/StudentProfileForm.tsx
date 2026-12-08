"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import {
  BRANCHES,
  DEGREES,
  DIVISIONS,
  SEMESTERS,
  STUDENT_GOALS,
  YEARS,
} from "@/lib/constants";
import { saveStudentOnboardingAction } from "@/lib/actions/auth";
import type { Profile } from "@/types/database";

interface StudentProfileFormProps {
  profile: Profile;
  redirectToDashboard?: boolean;
  submitLabel?: string;
}

export function StudentProfileForm({
  profile,
  redirectToDashboard = true,
  submitLabel = "Save Profile",
}: StudentProfileFormProps) {
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState(profile.name ?? "");
  const [rollNo, setRollNo] = useState(profile.roll_no ?? "");
  const [prn, setPrn] = useState(profile.prn ?? "");
  const [degree, setDegree] = useState(profile.degree ?? DEGREES[0]);
  const [branch, setBranch] = useState(profile.branch ?? BRANCHES[0]);
  const [year, setYear] = useState<number>(profile.year ?? 1);
  const [semester, setSemester] = useState<number>(profile.semester ?? 1);
  const [division, setDivision] = useState(profile.division ?? DIVISIONS[0]);
  const [goals, setGoals] = useState<string[]>(profile.goals ?? []);
  const [skills, setSkills] = useState<string[]>(profile.skills ?? []);
  const [skillInput, setSkillInput] = useState("");
  const [message, setMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const toggleGoal = (goal: string) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const addSkill = () => {
    const cleaned = skillInput.trim();
    if (!cleaned) return;
    if (
      !skills.some((s) => s.toLowerCase() === cleaned.toLowerCase()) &&
      skills.length < 30
    ) {
      setSkills((prev) => [...prev, cleaned]);
    }
    setSkillInput("");
  };

  const removeSkill = (skill: string) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const res = await saveStudentOnboardingAction(
        {
          name,
          roll_no: rollNo,
          prn,
          degree,
          branch,
          year,
          semester,
          division,
          goals,
          skills,
        },
        redirectToDashboard
      );
      if (res?.error) {
        setMessage({ type: "error", text: res.error });
      } else if (res?.success) {
        setMessage({ type: "success", text: res.success });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {message ? (
        <div
          role="alert"
          className={`rounded-lg border px-4 py-3 text-sm ${
            message.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
              : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
          }`}
        >
          {message.text}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="student-name"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Full Name
          </label>
          <input
            id="student-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Aarav Mehta"
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label
            htmlFor="roll-no"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Roll No
          </label>
          <input
            id="roll-no"
            type="text"
            required
            value={rollNo}
            onChange={(e) => setRollNo(e.target.value)}
            placeholder="CSE3A01"
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label
            htmlFor="prn"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            PRN
          </label>
          <input
            id="prn"
            type="text"
            required
            value={prn}
            onChange={(e) => setPrn(e.target.value)}
            placeholder="PRN2024CSE001"
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label
            htmlFor="degree"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Degree / Program
          </label>
          <select
            id="degree"
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            {DEGREES.map((deg) => (
              <option key={deg} value={deg}>
                {deg}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="branch"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Branch
          </label>
          <select
            id="branch"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            {BRANCHES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="division"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Division
          </label>
          <select
            id="division"
            value={division}
            onChange={(e) => setDivision(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            {DIVISIONS.map((d) => (
              <option key={d} value={d}>
                Division {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="year"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Year
          </label>
          <select
            id="year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                Year {y}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="semester"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Semester
          </label>
          <select
            id="semester"
            value={semester}
            onChange={(e) => setSemester(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Career Goals Multi-Select */}
      <div>
        <span className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Career Goals (select one or more)
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {STUDENT_GOALS.map((goal) => {
            const active = goals.includes(goal);
            return (
              <button
                key={goal}
                type="button"
                onClick={() => toggleGoal(goal)}
                aria-pressed={active}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                    : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
                }`}
              >
                {goal}
              </button>
            );
          })}
        </div>
      </div>

      {/* Skills Tag Input */}
      <div>
        <label
          htmlFor="skill-input"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Skills
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            id="skill-input"
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSkill();
              }
            }}
            placeholder="e.g. TypeScript, React, Python, SQL"
            className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
          <button
            type="button"
            onClick={addSkill}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {skills.length === 0 ? (
            <span className="text-xs text-zinc-500">
              No skills added yet. Add at least one skill.
            </span>
          ) : (
            skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800 dark:bg-sky-950/60 dark:text-sky-200"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  aria-label={`Remove ${skill}`}
                  className="rounded-full p-0.5 hover:bg-sky-200/60 dark:hover:bg-sky-900"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 sm:w-auto dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        {isPending ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
