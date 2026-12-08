import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { HodTimetableClient } from "@/components/hod/HodTimetableClient";
import type { TimetableGridSlot } from "@/components/timetable/TimetableGrid";
import type { Profile, Room, Subject, Timetable } from "@/types/database";

export default async function HodTimetablePage() {
  const { profile, unreadNotifications } = await requireRole(["hod"]);
  const supabase = await createClient();

  const [{ data: timetables }, { data: facultyList }, { data: subjects }, { data: rooms }] =
    await Promise.all([
      supabase
        .from("timetables")
        .select("*")
        .order("generated_at", { ascending: false })
        .limit(10),
      supabase
        .from("profiles")
        .select("id, name, branch, designation")
        .eq("role", "faculty")
        .eq("is_verified", true)
        .order("name"),
      supabase.from("subjects").select("*").order("branch").order("semester"),
      supabase.from("rooms").select("*").order("name"),
    ]);

  const timetableIds = (timetables ?? []).map((t) => t.id);
  const slotsByTimetable = new Map<string, TimetableGridSlot[]>();

  if (timetableIds.length > 0) {
    const { data: rawSlots } = await supabase
      .from("timetable_slots")
      .select(
        "id, timetable_id, day, period, subject_id, faculty_id, room_id, subject:subjects(name, code, is_lab), faculty:profiles(name), room:rooms(name)"
      )
      .in("timetable_id", timetableIds);

    for (const s of rawSlots ?? []) {
      const subj = Array.isArray(s.subject) ? s.subject[0] : s.subject;
      const fac = Array.isArray(s.faculty) ? s.faculty[0] : s.faculty;
      const rm = Array.isArray(s.room) ? s.room[0] : s.room;
      const list = slotsByTimetable.get(s.timetable_id) ?? [];
      list.push({
        id: s.id,
        day: s.day,
        period: s.period,
        subjectId: s.subject_id,
        subjectName: subj?.name ?? "Subject",
        subjectCode: subj?.code ?? null,
        isLab: subj?.is_lab ?? false,
        facultyId: s.faculty_id,
        facultyName: fac?.name ?? "Faculty",
        roomId: s.room_id,
        roomName: rm?.name ?? "Room",
      });
      slotsByTimetable.set(s.timetable_id, list);
    }
  }

  const combined = ((timetables ?? []) as Timetable[]).map((tt) => ({
    timetable: tt,
    slots: slotsByTimetable.get(tt.id) ?? [],
  }));

  return (
    <RoleLayout
      initialRole={profile.role}
      userName={profile.name || profile.email}
      unreadNotifications={unreadNotifications}
      isAuthenticated={true}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Timetable Generator & Approvals
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Generate conflict-free division timetables, manually adjust any
            draft slot, approve & publish to students, or assign class teachers.
          </p>
        </div>

        <HodTimetableClient
          timetables={combined}
          facultyList={
            (facultyList ?? []) as Pick<
              Profile,
              "id" | "name" | "branch" | "designation"
            >[]
          }
          subjects={(subjects ?? []) as Subject[]}
          rooms={(rooms ?? []) as Room[]}
        />
      </div>
    </RoleLayout>
  );
}
