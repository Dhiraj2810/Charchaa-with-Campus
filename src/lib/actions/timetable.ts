"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { generateTimetable } from "@/lib/timetable";
import { timetableScopeSchema, workloadSchema } from "@/lib/validators";
import { CURRENT_TERM } from "@/lib/constants";

export async function addWorkloadAction(input: {
  subject_id: string;
  branch: string;
  year: number;
  semester: number;
  division: string;
  term: string;
}) {
  const { profile } = await requireRole(["faculty", "hod"]);
  const parsed = workloadSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid workload data" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("faculty_workload").upsert(
    {
      faculty_id: profile.id,
      subject_id: parsed.data.subject_id,
      branch: parsed.data.branch,
      year: parsed.data.year,
      semester: parsed.data.semester,
      division: parsed.data.division,
      term: parsed.data.term,
    },
    {
      onConflict: "faculty_id,subject_id,branch,year,semester,division,term",
    }
  );

  if (error) return { error: error.message };

  revalidatePath("/faculty/workload");
  revalidatePath("/hod/timetable");
  return { success: "Subject workload saved for term." };
}

export async function deleteWorkloadAction(workloadId: string) {
  const { profile } = await requireRole(["faculty", "hod"]);
  const idParsed = z.string().uuid().safeParse(workloadId);
  if (!idParsed.success) return { error: "Invalid workload ID" };

  const supabase = await createClient();
  const query = supabase
    .from("faculty_workload")
    .delete()
    .eq("id", idParsed.data);

  if (profile.role !== "hod") {
    query.eq("faculty_id", profile.id);
  }

  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath("/faculty/workload");
  revalidatePath("/hod/timetable");
  return { success: "Workload entry removed." };
}

export async function generateDraftTimetableAction(input: {
  branch: string;
  year: number;
  semester: number;
  division: string;
}) {
  const { profile: hod } = await requireRole(["hod"]);
  const parsed = timetableScopeSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid scope" };
  }

  const { branch, year, semester, division } = parsed.data;
  const supabase = await createClient();

  const [{ data: workloads }, { data: subjects }, { data: rooms }, { data: publishedTts }] =
    await Promise.all([
      supabase
        .from("faculty_workload")
        .select("faculty_id, subject_id")
        .eq("branch", branch)
        .eq("year", year)
        .eq("semester", semester)
        .eq("division", division)
        .eq("term", CURRENT_TERM),
      supabase
        .from("subjects")
        .select("id, name, is_lab, hours_per_week")
        .eq("branch", branch)
        .eq("year", year)
        .eq("semester", semester),
      supabase.from("rooms").select("id, name, type, capacity"),
      supabase
        .from("timetables")
        .select("id, branch, year, semester, division")
        .eq("status", "published"),
    ]);

  if (!workloads || workloads.length === 0) {
    return {
      error: `No faculty workload entries found for ${branch} Year ${year} Sem ${semester} Div ${division}.`,
    };
  }

  const otherPublishedIds = (publishedTts ?? [])
    .filter(
      (t) =>
        !(
          t.branch === branch &&
          t.year === year &&
          t.semester === semester &&
          t.division === division
        )
    )
    .map((t) => t.id);

  let existingBusySlots: {
    day: number;
    period: number;
    faculty_id: string;
    room_id: string;
  }[] = [];

  if (otherPublishedIds.length > 0) {
    const { data: busy } = await supabase
      .from("timetable_slots")
      .select("day, period, faculty_id, room_id")
      .in("timetable_id", otherPublishedIds);
    existingBusySlots = busy ?? [];
  }

  const result = generateTimetable(
    workloads,
    subjects ?? [],
    (rooms ?? []) as { id: string; name: string; type: "class" | "lab"; capacity: number }[],
    {
      days: 5,
      periodsPerDay: 6,
      lunchAfterPeriod: 3,
      divisionSize: 60,
      existingBusySlots,
    }
  );

  // Save draft timetable
  const { data: createdTt, error: ttErr } = await supabase
    .from("timetables")
    .insert({
      branch,
      year,
      semester,
      division,
      status: "draft",
      approved_by: hod.id,
    })
    .select()
    .single();

  if (ttErr || !createdTt) {
    return { error: ttErr?.message ?? "Failed to save draft timetable" };
  }

  if (result.slots.length > 0) {
    const slotRows = result.slots.map((s) => ({
      timetable_id: createdTt.id,
      day: s.day,
      period: s.period,
      subject_id: s.subject_id,
      faculty_id: s.faculty_id,
      room_id: s.room_id,
    }));
    const { error: slotsErr } = await supabase
      .from("timetable_slots")
      .insert(slotRows);
    if (slotsErr) return { error: slotsErr.message };
  }

  await supabase.from("audit_log").insert({
    actor_id: hod.id,
    action: "timetable_draft_generated",
    target: `${branch}-Y${year}-S${semester}-${division}`,
  });

  revalidatePath("/hod/timetable");
  return {
    success: `Draft timetable generated (${result.slots.length} slots${result.usedGreedyFallback ? ", greedy fallback used" : ""}).`,
    timetableId: createdTt.id,
    clashes: result.clashes,
    unplacedCount: result.unplaced.length,
  };
}

export async function publishTimetableAction(timetableId: string) {
  const { profile: hod } = await requireRole(["hod"]);
  const idParsed = z.string().uuid().safeParse(timetableId);
  if (!idParsed.success) return { error: "Invalid timetable ID" };

  const supabase = await createClient();
  const { data: tt, error: fetchErr } = await supabase
    .from("timetables")
    .select("*")
    .eq("id", idParsed.data)
    .single();

  if (fetchErr || !tt) return { error: "Timetable not found" };

  // Mark any previously published timetable for the same scope as rejected/superseded
  await supabase
    .from("timetables")
    .update({ status: "rejected", reject_reason: "Superseded by newer published timetable" })
    .eq("branch", tt.branch)
    .eq("year", tt.year)
    .eq("semester", tt.semester)
    .eq("division", tt.division)
    .eq("status", "published")
    .neq("id", tt.id);

  const { error: pubErr } = await supabase
    .from("timetables")
    .update({ status: "published", approved_by: hod.id, reject_reason: null })
    .eq("id", tt.id);

  if (pubErr) return { error: pubErr.message };

  // Notify matching students
  const { data: students } = await supabase
    .from("profiles")
    .select("id")
    .eq("role", "student")
    .eq("branch", tt.branch)
    .eq("year", tt.year)
    .eq("semester", tt.semester)
    .eq("division", tt.division);

  if (students && students.length > 0) {
    await supabase.from("notifications").insert(
      students.map((s) => ({
        user_id: s.id,
        message: `Charchaa with Campus: Your ${tt.branch} Sem ${tt.semester} Div ${tt.division} timetable has been published by ${hod.name}.`,
      }))
    );
  }

  await supabase.from("audit_log").insert({
    actor_id: hod.id,
    action: "timetable_published",
    target: `${tt.branch}-Y${tt.year}-S${tt.semester}-${tt.division}`,
  });

  revalidatePath("/hod/timetable");
  revalidatePath("/timetable");
  return { success: "Timetable approved & published. Relevant students notified." };
}

export async function rejectTimetableAction(
  timetableId: string,
  reason: string
) {
  const { profile: hod } = await requireRole(["hod"]);
  const parsed = z
    .object({
      timetableId: z.string().uuid(),
      reason: z.string().trim().min(3, "Provide a rejection reason").max(300),
    })
    .safeParse({ timetableId, reason });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const { data: tt, error: fetchErr } = await supabase
    .from("timetables")
    .select("*")
    .eq("id", parsed.data.timetableId)
    .single();

  if (fetchErr || !tt) return { error: "Timetable not found" };

  const { error } = await supabase
    .from("timetables")
    .update({ status: "rejected", reject_reason: parsed.data.reason })
    .eq("id", tt.id);

  if (error) return { error: error.message };

  // Notify faculty in the HOD's department
  const { data: facultyList } = await supabase
    .from("profiles")
    .select("id")
    .eq("role", "faculty")
    .eq("branch", tt.branch)
    .eq("is_verified", true);

  if (facultyList && facultyList.length > 0) {
    await supabase.from("notifications").insert(
      facultyList.map((f) => ({
        user_id: f.id,
        message: `Charchaa with Campus: Draft timetable for ${tt.branch} Sem ${tt.semester} Div ${tt.division} was rejected (${parsed.data.reason}).`,
      }))
    );
  }

  await supabase.from("audit_log").insert({
    actor_id: hod.id,
    action: "timetable_rejected",
    target: `${tt.branch}-Y${tt.year}-S${tt.semester}-${tt.division}`,
  });

  revalidatePath("/hod/timetable");
  return { success: "Timetable rejected and faculty notified." };
}

export async function assignClassTeacherAction(input: {
  faculty_id: string;
  branch: string;
  year: number;
  division: string;
}) {
  const { profile: hod } = await requireRole(["hod"]);
  const parsed = z
    .object({
      faculty_id: z.string().uuid(),
      branch: z.string().min(1),
      year: z.coerce.number().int().min(1).max(4),
      division: z.string().min(1),
    })
    .safeParse(input);

  if (!parsed.success) return { error: "Invalid class teacher assignment" };

  const supabase = await createClient();
  const { error } = await supabase.from("class_teachers").upsert(
    {
      faculty_id: parsed.data.faculty_id,
      branch: parsed.data.branch,
      year: parsed.data.year,
      division: parsed.data.division,
    },
    { onConflict: "branch,year,division" }
  );

  if (error) return { error: error.message };

  await supabase.from("audit_log").insert({
    actor_id: hod.id,
    action: "class_teacher_assigned",
    target: `${parsed.data.branch}-Y${parsed.data.year}-${parsed.data.division}`,
  });

  revalidatePath("/hod/timetable");
  return { success: "Class teacher assigned." };
}

export async function updateDraftSlotAction(input: {
  timetableId: string;
  day: number;
  period: number;
  subjectId: string | null;
  facultyId: string | null;
  roomId: string | null;
}) {
  const { profile: hod } = await requireRole(["hod"]);
  const parsed = z
    .object({
      timetableId: z.string().uuid(),
      day: z.coerce.number().int().min(1).max(5),
      period: z.coerce.number().int().min(1).max(6),
      subjectId: z.string().uuid().nullable(),
      facultyId: z.string().uuid().nullable(),
      roomId: z.string().uuid().nullable(),
    })
    .safeParse(input);

  if (!parsed.success) {
    return { error: "Invalid slot edit parameters." };
  }

  const { timetableId, day, period, subjectId, facultyId, roomId } =
    parsed.data;
  const supabase = await createClient();

  const { data: tt, error: ttErr } = await supabase
    .from("timetables")
    .select("id, status")
    .eq("id", timetableId)
    .single();

  if (ttErr || !tt) return { error: "Timetable not found." };
  if (tt.status !== "draft") {
    return { error: "Only draft timetables can be edited manually." };
  }

  if (!subjectId || !facultyId || !roomId) {
    const { error: delErr } = await supabase
      .from("timetable_slots")
      .delete()
      .eq("timetable_id", timetableId)
      .eq("day", day)
      .eq("period", period);
    if (delErr) return { error: delErr.message };
  } else {
    const { error: upsertErr } = await supabase.from("timetable_slots").upsert(
      {
        timetable_id: timetableId,
        day,
        period,
        subject_id: subjectId,
        faculty_id: facultyId,
        room_id: roomId,
      },
      { onConflict: "timetable_id,day,period" }
    );
    if (upsertErr) return { error: upsertErr.message };
  }

  await supabase.from("audit_log").insert({
    actor_id: hod.id,
    action: "timetable_slot_edited",
    target: `${timetableId}:D${day}P${period}`,
  });

  revalidatePath("/hod/timetable");
  return { success: `Updated Day ${day}, Period ${period}.` };
}
