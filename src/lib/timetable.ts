export interface TimetableWorkloadInput {
  faculty_id: string;
  subject_id: string;
}

export interface TimetableSubjectInput {
  id: string;
  name: string;
  is_lab: boolean;
  hours_per_week: number;
}

export interface TimetableRoomInput {
  id: string;
  name: string;
  type: "class" | "lab";
  capacity: number;
}

export interface TimetableSlotConstraint {
  day: number;
  period: number;
  faculty_id: string;
  room_id: string;
}

export interface TimetableConfig {
  days?: number;
  periodsPerDay?: number;
  lunchAfterPeriod?: number;
  divisionSize?: number;
  labBatchSize?: number;
  maxSteps?: number;
  existingBusySlots?: TimetableSlotConstraint[];
}

export interface GeneratedSlot {
  day: number;
  period: number;
  subject_id: string;
  faculty_id: string;
  room_id: string;
}

export interface UnplacedSession {
  subject_id: string;
  subject_name: string;
  faculty_id: string;
  reason: string;
}

export interface TimetableGenerationResult {
  slots: GeneratedSlot[];
  unplaced: UnplacedSession[];
  clashes: string[];
  usedGreedyFallback: boolean;
  stepsUsed: number;
  lunchAfterPeriod: number;
}

interface SessionTask {
  subject: TimetableSubjectInput;
  faculty_id: string;
  requiredCapacity: number;
  eligibleRooms: TimetableRoomInput[];
}

interface CandidatePlacement {
  day: number;
  period: number;
  room_id: string;
  penalty: number;
}

/**
 * Pure backtracking timetable generator with soft-constraint scoring and greedy fallback.
 *
 * Hard rules:
 * - One class per faculty per (day, period)
 * - One class per room per (day, period)
 * - One subject per division per (day, period)
 * - Lab subjects only in lab rooms; theory subjects only in class rooms
 * - Room capacity fits division/lab batch size
 *
 * Soft rules:
 * - Prefer <= 2 periods of the same subject per day
 * - Prefer spreading subjects across different days
 * - Prefer contiguous periods (minimize gaps)
 */
export function generateTimetable(
  workloads: TimetableWorkloadInput[],
  subjects: TimetableSubjectInput[],
  rooms: TimetableRoomInput[],
  config: TimetableConfig = {}
): TimetableGenerationResult {
  const days = config.days ?? 5;
  const periodsPerDay = config.periodsPerDay ?? 6;
  const lunchAfterPeriod = config.lunchAfterPeriod ?? 3;
  const divisionSize = config.divisionSize ?? 60;
  const labBatchSize = config.labBatchSize ?? Math.ceil(divisionSize / 2);
  const maxSteps = config.maxSteps ?? 10000;
  const existingBusy = config.existingBusySlots ?? [];

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const clashes: string[] = [];
  const unplaced: UnplacedSession[] = [];
  const tasks: SessionTask[] = [];

  for (const wl of workloads) {
    const subject = subjectMap.get(wl.subject_id);
    if (!subject) {
      clashes.push(`Missing subject metadata for ${wl.subject_id}`);
      continue;
    }

    const requiredCapacity = subject.is_lab ? labBatchSize : divisionSize;
    const requiredRoomType = subject.is_lab ? "lab" : "class";
    const eligibleRooms = rooms
      .filter(
        (r) => r.type === requiredRoomType && r.capacity >= requiredCapacity
      )
      .sort((a, b) => a.capacity - b.capacity);

    if (eligibleRooms.length === 0) {
      for (let i = 0; i < subject.hours_per_week; i++) {
        unplaced.push({
          subject_id: subject.id,
          subject_name: subject.name,
          faculty_id: wl.faculty_id,
          reason: `No ${requiredRoomType} room with capacity >= ${requiredCapacity}`,
        });
      }
      clashes.push(
        `Cannot schedule ${subject.name}: no ${requiredRoomType} room fits ${requiredCapacity} students.`
      );
      continue;
    }

    for (let i = 0; i < subject.hours_per_week; i++) {
      tasks.push({
        subject,
        faculty_id: wl.faculty_id,
        requiredCapacity,
        eligibleRooms,
      });
    }
  }

  // Schedule constrained tasks first (labs & fewer eligible rooms)
  tasks.sort((a, b) => {
    if (a.subject.is_lab !== b.subject.is_lab) {
      return a.subject.is_lab ? -1 : 1;
    }
    return a.eligibleRooms.length - b.eligibleRooms.length;
  });

  const busyFaculty = new Set<string>();
  const busyRoom = new Set<string>();
  for (const slot of existingBusy) {
    busyFaculty.add(`${slot.faculty_id}:${slot.day}:${slot.period}`);
    busyRoom.add(`${slot.room_id}:${slot.day}:${slot.period}`);
  }

  const busyDivision = new Set<string>();
  const subjectDayCounts = new Map<string, number>();
  const dayPeriods = new Map<number, Set<number>>();

  const isFree = (
    day: number,
    period: number,
    facultyId: string,
    roomId: string
  ) =>
    !busyDivision.has(`${day}:${period}`) &&
    !busyFaculty.has(`${facultyId}:${day}:${period}`) &&
    !busyRoom.has(`${roomId}:${day}:${period}`);

  const scorePlacement = (
    day: number,
    period: number,
    subjectId: string
  ): number => {
    let penalty = 0;
    const sameDayCount = subjectDayCounts.get(`${subjectId}:${day}`) ?? 0;
    // Soft rule: same subject at most 2 periods per day, prefer spreading across week
    if (sameDayCount >= 2) penalty += 100;
    else if (sameDayCount === 1) penalty += 15;

    // Soft rule: minimize gaps in the half-day block around lunch
    const used = dayPeriods.get(day);
    if (used && used.size > 0) {
      const hasNeighbor = used.has(period - 1) || used.has(period + 1);
      if (!hasNeighbor) penalty += 5;
    }
    return penalty;
  };

  const getCandidates = (task: SessionTask): CandidatePlacement[] => {
    const candidates: CandidatePlacement[] = [];
    for (let day = 1; day <= days; day++) {
      for (let period = 1; period <= periodsPerDay; period++) {
        for (const room of task.eligibleRooms) {
          if (isFree(day, period, task.faculty_id, room.id)) {
            candidates.push({
              day,
              period,
              room_id: room.id,
              penalty: scorePlacement(day, period, task.subject.id),
            });
            break; // First fitting room in this slot is sufficient to avoid search blowup
          }
        }
      }
    }
    candidates.sort((a, b) => a.penalty - b.penalty);
    return candidates;
  };

  const placedSlots: GeneratedSlot[] = [];
  let stepsUsed = 0;
  let stepLimitHit = false;

  const place = (task: SessionTask, c: CandidatePlacement) => {
    busyDivision.add(`${c.day}:${c.period}`);
    busyFaculty.add(`${task.faculty_id}:${c.day}:${c.period}`);
    busyRoom.add(`${c.room_id}:${c.day}:${c.period}`);
    const key = `${task.subject.id}:${c.day}`;
    subjectDayCounts.set(key, (subjectDayCounts.get(key) ?? 0) + 1);
    if (!dayPeriods.has(c.day)) dayPeriods.set(c.day, new Set());
    dayPeriods.get(c.day)!.add(c.period);
    placedSlots.push({
      day: c.day,
      period: c.period,
      subject_id: task.subject.id,
      faculty_id: task.faculty_id,
      room_id: c.room_id,
    });
  };

  const unplace = (task: SessionTask, c: CandidatePlacement) => {
    busyDivision.delete(`${c.day}:${c.period}`);
    busyFaculty.delete(`${task.faculty_id}:${c.day}:${c.period}`);
    busyRoom.delete(`${c.room_id}:${c.day}:${c.period}`);
    const key = `${task.subject.id}:${c.day}`;
    const prev = subjectDayCounts.get(key) ?? 1;
    if (prev <= 1) subjectDayCounts.delete(key);
    else subjectDayCounts.set(key, prev - 1);
    dayPeriods.get(c.day)?.delete(c.period);
    placedSlots.pop();
  };

  const backtrack = (index: number): boolean => {
    if (index === tasks.length) return true;
    if (stepsUsed >= maxSteps) {
      stepLimitHit = true;
      return false;
    }
    stepsUsed++;

    const task = tasks[index];
    const candidates = getCandidates(task);
    for (const c of candidates) {
      place(task, c);
      if (backtrack(index + 1)) return true;
      unplace(task, c);
      if (stepLimitHit) return false;
    }
    return false;
  };

  const solved = tasks.length === 0 ? true : backtrack(0);
  let usedGreedyFallback = false;

  if (!solved) {
    // Clear partial state and run deterministic greedy placement
    usedGreedyFallback = true;
    placedSlots.length = 0;
    busyDivision.clear();
    subjectDayCounts.clear();
    dayPeriods.clear();
    busyFaculty.clear();
    busyRoom.clear();
    for (const slot of existingBusy) {
      busyFaculty.add(`${slot.faculty_id}:${slot.day}:${slot.period}`);
      busyRoom.add(`${slot.room_id}:${slot.day}:${slot.period}`);
    }

    for (const task of tasks) {
      const candidates = getCandidates(task);
      if (candidates.length > 0) {
        place(task, candidates[0]);
      } else {
        unplaced.push({
          subject_id: task.subject.id,
          subject_name: task.subject.name,
          faculty_id: task.faculty_id,
          reason: "No conflict-free slot available for division, faculty, and room",
        });
        clashes.push(
          `Unplaced session for ${task.subject.name}: no conflict-free slot available.`
        );
      }
    }
  }

  placedSlots.sort((a, b) =>
    a.day !== b.day ? a.day - b.day : a.period - b.period
  );

  return {
    slots: placedSlots,
    unplaced,
    clashes,
    usedGreedyFallback,
    stepsUsed,
    lunchAfterPeriod,
  };
}
