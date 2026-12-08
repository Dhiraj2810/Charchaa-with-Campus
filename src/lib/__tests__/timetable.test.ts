import { describe, expect, it } from "vitest";
import {
  generateTimetable,
  type TimetableRoomInput,
  type TimetableSubjectInput,
  type TimetableWorkloadInput,
} from "../timetable";

const rooms: TimetableRoomInput[] = [
  { id: "cr1", name: "CR-101", type: "class", capacity: 70 },
  { id: "cr2", name: "CR-102", type: "class", capacity: 70 },
  { id: "lab1", name: "LAB-CS1", type: "lab", capacity: 35 },
];

const subjects: TimetableSubjectInput[] = [
  { id: "s1", name: "DBMS", is_lab: false, hours_per_week: 4 },
  { id: "s2", name: "Networks", is_lab: false, hours_per_week: 4 },
  { id: "s3", name: "TOC", is_lab: false, hours_per_week: 3 },
  { id: "s4", name: "DBMS Lab", is_lab: true, hours_per_week: 2 },
  { id: "s5", name: "Networks Lab", is_lab: true, hours_per_week: 2 },
];

const workloads: TimetableWorkloadInput[] = [
  { faculty_id: "f1", subject_id: "s1" },
  { faculty_id: "f1", subject_id: "s4" },
  { faculty_id: "f2", subject_id: "s2" },
  { faculty_id: "f2", subject_id: "s5" },
  { faculty_id: "f3", subject_id: "s3" },
];

describe("generateTimetable", () => {
  it("schedules all hours without double-booking faculty, room, or division", () => {
    const result = generateTimetable(workloads, subjects, rooms, {
      days: 5,
      periodsPerDay: 6,
      lunchAfterPeriod: 3,
      divisionSize: 60,
    });

    expect(result.unplaced).toHaveLength(0);
    expect(result.clashes).toHaveLength(0);
    expect(result.slots).toHaveLength(15);

    const divKeys = new Set<string>();
    const facKeys = new Set<string>();
    const roomKeys = new Set<string>();

    for (const slot of result.slots) {
      const divKey = `${slot.day}:${slot.period}`;
      const facKey = `${slot.faculty_id}:${slot.day}:${slot.period}`;
      const roomKey = `${slot.room_id}:${slot.day}:${slot.period}`;

      expect(divKeys.has(divKey)).toBe(false);
      expect(facKeys.has(facKey)).toBe(false);
      expect(roomKeys.has(roomKey)).toBe(false);

      divKeys.add(divKey);
      facKeys.add(facKey);
      roomKeys.add(roomKey);
    }
  });

  it("places lab subjects strictly in lab rooms and theory in class rooms", () => {
    const result = generateTimetable(workloads, subjects, rooms);
    const subjectMap = new Map(subjects.map((s) => [s.id, s]));
    const roomMap = new Map(rooms.map((r) => [r.id, r]));

    for (const slot of result.slots) {
      const subj = subjectMap.get(slot.subject_id)!;
      const room = roomMap.get(slot.room_id)!;
      expect(room.type).toBe(subj.is_lab ? "lab" : "class");
    }
  });

  it("returns a clear clash and unplaced report when input is unsolvable", () => {
    const noLabRooms: TimetableRoomInput[] = [
      { id: "cr1", name: "CR-101", type: "class", capacity: 70 },
    ];
    const result = generateTimetable(workloads, subjects, noLabRooms);

    expect(result.unplaced.length).toBeGreaterThan(0);
    expect(result.clashes.length).toBeGreaterThan(0);
    expect(result.clashes.some((c) => c.includes("no lab room"))).toBe(true);
  });

  it("falls back to greedy when backtracking step limit is exceeded", () => {
    const result = generateTimetable(workloads, subjects, rooms, {
      maxSteps: 2,
    });

    expect(result.usedGreedyFallback).toBe(true);
    expect(result.slots.length).toBe(15);
  });
});
