"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Pencil, Play, Trash2, X, XCircle } from "lucide-react";
import { BRANCHES, DAYS, DIVISIONS, SEMESTERS, YEARS } from "@/lib/constants";
import {
  assignClassTeacherAction,
  generateDraftTimetableAction,
  publishTimetableAction,
  rejectTimetableAction,
  updateDraftSlotAction,
} from "@/lib/actions/timetable";
import {
  TimetableGrid,
  type TimetableGridSlot,
} from "@/components/timetable/TimetableGrid";
import type { Profile, Room, Subject, Timetable } from "@/types/database";

interface TimetableWithSlots {
  timetable: Timetable;
  slots: TimetableGridSlot[];
}

interface HodTimetableClientProps {
  timetables: TimetableWithSlots[];
  facultyList: Pick<Profile, "id" | "name" | "branch" | "designation">[];
  subjects: Subject[];
  rooms: Room[];
}

interface EditingSlotState {
  timetableId: string;
  branch: string;
  year: number;
  semester: number;
  day: number;
  period: number;
  subjectId: string;
  facultyId: string;
  roomId: string;
}

export function HodTimetableClient({
  timetables,
  facultyList,
  subjects,
  rooms,
}: HodTimetableClientProps) {
  const [isPending, startTransition] = useTransition();
  const [branch, setBranch] = useState<string>(BRANCHES[0]);
  const [year, setYear] = useState<number>(3);
  const [semester, setSemester] = useState<number>(5);
  const [division, setDivision] = useState<string>(DIVISIONS[0]);
  const [ctFacultyId, setCtFacultyId] = useState<string>(
    facultyList[0]?.id ?? ""
  );
  const [rejectReason, setRejectReason] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [clashes, setClashes] = useState<string[]>([]);
  const [editingTtId, setEditingTtId] = useState<string | null>(null);
  const [editingSlot, setEditingSlot] = useState<EditingSlotState | null>(null);

  const handleGenerate = () => {
    setFeedback(null);
    setClashes([]);
    startTransition(async () => {
      const res = await generateDraftTimetableAction({
        branch,
        year,
        semester,
        division,
      });
      setFeedback(res.error ?? res.success ?? null);
      if (res.clashes) setClashes(res.clashes);
      if (res.timetableId) setEditingTtId(res.timetableId);
    });
  };

  const handlePublish = (id: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await publishTimetableAction(id);
      setFeedback(res.error ?? res.success ?? null);
      if (res.success && editingTtId === id) {
        setEditingTtId(null);
        setEditingSlot(null);
      }
    });
  };

  const handleReject = (id: string) => {
    setFeedback(null);
    const reason = rejectReason[id] || "Needs schedule adjustment";
    startTransition(async () => {
      const res = await rejectTimetableAction(id, reason);
      setFeedback(res.error ?? res.success ?? null);
      if (res.success && editingTtId === id) {
        setEditingTtId(null);
        setEditingSlot(null);
      }
    });
  };

  const handleAssignClassTeacher = () => {
    setFeedback(null);
    if (!ctFacultyId) return;
    startTransition(async () => {
      const res = await assignClassTeacherAction({
        faculty_id: ctFacultyId,
        branch,
        year,
        division,
      });
      setFeedback(res.error ?? res.success ?? null);
    });
  };

  const openSlotEditor = (
    tt: Timetable,
    day: number,
    period: number,
    currentSlot?: TimetableGridSlot
  ) => {
    const scopeSubjects = subjects.filter(
      (s) =>
        s.branch === tt.branch &&
        s.year === tt.year &&
        s.semester === tt.semester
    );
    const fallbackSubjects = scopeSubjects.length > 0 ? scopeSubjects : subjects;
    setEditingSlot({
      timetableId: tt.id,
      branch: tt.branch,
      year: tt.year,
      semester: tt.semester,
      day,
      period,
      subjectId: currentSlot?.subjectId ?? fallbackSubjects[0]?.id ?? "",
      facultyId: currentSlot?.facultyId ?? facultyList[0]?.id ?? "",
      roomId: currentSlot?.roomId ?? rooms[0]?.id ?? "",
    });
  };

  const handleSaveSlot = () => {
    if (!editingSlot) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await updateDraftSlotAction({
        timetableId: editingSlot.timetableId,
        day: editingSlot.day,
        period: editingSlot.period,
        subjectId: editingSlot.subjectId || null,
        facultyId: editingSlot.facultyId || null,
        roomId: editingSlot.roomId || null,
      });
      setFeedback(res.error ?? res.success ?? null);
      if (res.success) setEditingSlot(null);
    });
  };

  const handleClearSlot = () => {
    if (!editingSlot) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await updateDraftSlotAction({
        timetableId: editingSlot.timetableId,
        day: editingSlot.day,
        period: editingSlot.period,
        subjectId: null,
        facultyId: null,
        roomId: null,
      });
      setFeedback(res.error ?? res.success ?? null);
      if (res.success) setEditingSlot(null);
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <h3 className="text-base font-semibold">
          Generate Draft & Assign Class Teacher
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <div>
            <label
              htmlFor="tt-branch"
              className="block text-xs font-medium text-zinc-500"
            >
              Branch
            </label>
            <select
              id="tt-branch"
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
            <label
              htmlFor="tt-year"
              className="block text-xs font-medium text-zinc-500"
            >
              Year
            </label>
            <select
              id="tt-year"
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
            <label
              htmlFor="tt-sem"
              className="block text-xs font-medium text-zinc-500"
            >
              Semester
            </label>
            <select
              id="tt-sem"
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
            <label
              htmlFor="tt-div"
              className="block text-xs font-medium text-zinc-500"
            >
              Division
            </label>
            <select
              id="tt-div"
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
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={isPending}
            onClick={handleGenerate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            <Play className="h-4 w-4" />
            {isPending ? "Working..." : "Generate Draft Timetable"}
          </button>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <select
              aria-label="Class teacher faculty"
              value={ctFacultyId}
              onChange={(e) => setCtFacultyId(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm sm:w-auto dark:border-zinc-700 dark:bg-zinc-900"
            >
              {facultyList.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.branch})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={isPending || !ctFacultyId}
              onClick={handleAssignClassTeacher}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Assign Class Teacher
            </button>
          </div>
        </div>

        {feedback ? (
          <p className="mt-3 text-sm text-zinc-700 dark:text-zinc-300">
            {feedback}
          </p>
        ) : null}

        {clashes.length > 0 ? (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <p className="font-semibold">Clash / Unplaced Report:</p>
            <ul className="mt-1 list-disc pl-4">
              {clashes.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {timetables.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950">
          No generated timetables yet. Pick a scope above and generate a draft.
        </div>
      ) : (
        timetables.map(({ timetable, slots }) => {
          const isEditingThis =
            timetable.status === "draft" && editingTtId === timetable.id;
          const activeSlotEditor =
            editingSlot && editingSlot.timetableId === timetable.id
              ? editingSlot
              : null;
          const scopeSubjects = subjects.filter(
            (s) =>
              s.branch === timetable.branch &&
              s.year === timetable.year &&
              s.semester === timetable.semester
          );
          const subjectChoices =
            scopeSubjects.length > 0 ? scopeSubjects : subjects;

          return (
            <div
              key={timetable.id}
              className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 sm:p-6 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h4 className="text-base font-semibold">
                    {timetable.branch} · Year {timetable.year} · Sem{" "}
                    {timetable.semester} · Div {timetable.division}
                  </h4>
                  <p className="text-xs text-zinc-500">
                    Status:{" "}
                    <span className="font-semibold uppercase">
                      {timetable.status}
                    </span>
                    {timetable.reject_reason
                      ? ` · Reason: ${timetable.reject_reason}`
                      : ""}
                  </p>
                </div>

                {timetable.status === "draft" ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTtId(isEditingThis ? null : timetable.id);
                        setEditingSlot(null);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        isEditingThis
                          ? "border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300"
                          : "border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      {isEditingThis ? "Done Editing" : "Edit Slots Manually"}
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handlePublish(timetable.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve & Publish
                    </button>
                    <input
                      type="text"
                      placeholder="Reject reason..."
                      value={rejectReason[timetable.id] ?? ""}
                      onChange={(e) =>
                        setRejectReason((prev) => ({
                          ...prev,
                          [timetable.id]: e.target.value,
                        }))
                      }
                      className="rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleReject(timetable.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900 dark:text-rose-300"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                ) : null}
              </div>

              {isEditingThis ? (
                <p className="text-xs text-sky-700 dark:text-sky-300">
                  Manual edit mode active: click any slot below to change its
                  subject, faculty, or room—or clear it.
                </p>
              ) : null}

              {activeSlotEditor ? (
                <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 dark:border-sky-900 dark:bg-sky-950/30">
                  <div className="flex items-center justify-between">
                    <h5 className="text-sm font-semibold">
                      Edit {DAYS[activeSlotEditor.day - 1]} · Period{" "}
                      {activeSlotEditor.period}
                    </h5>
                    <button
                      type="button"
                      onClick={() => setEditingSlot(null)}
                      aria-label="Close slot editor"
                      className="rounded p-1 text-zinc-500 hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="edit-slot-subject"
                        className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                      >
                        Subject
                      </label>
                      <select
                        id="edit-slot-subject"
                        value={activeSlotEditor.subjectId}
                        onChange={(e) =>
                          setEditingSlot({
                            ...activeSlotEditor,
                            subjectId: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                      >
                        {subjectChoices.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.code ? `${s.code} · ` : ""}
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="edit-slot-faculty"
                        className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                      >
                        Faculty
                      </label>
                      <select
                        id="edit-slot-faculty"
                        value={activeSlotEditor.facultyId}
                        onChange={(e) =>
                          setEditingSlot({
                            ...activeSlotEditor,
                            facultyId: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                      >
                        {facultyList.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name} ({f.branch})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="edit-slot-room"
                        className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                      >
                        Room
                      </label>
                      <select
                        id="edit-slot-room"
                        value={activeSlotEditor.roomId}
                        onChange={(e) =>
                          setEditingSlot({
                            ...activeSlotEditor,
                            roomId: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                      >
                        {rooms.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name} ({r.type})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={handleSaveSlot}
                      className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
                    >
                      {isPending ? "Saving..." : "Save Slot"}
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={handleClearSlot}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900 dark:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Clear Slot
                    </button>
                  </div>
                </div>
              ) : null}

              <TimetableGrid
                slots={slots}
                editable={isEditingThis}
                onSlotClick={(day, period, current) =>
                  openSlotEditor(timetable, day, period, current)
                }
              />
            </div>
          );
        })
      )}
    </div>
  );
}
