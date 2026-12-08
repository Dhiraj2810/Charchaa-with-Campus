import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RoleLayout } from "@/components/layout/RoleLayout";
import {
  TimetableGrid,
  type TimetableGridSlot,
} from "@/components/timetable/TimetableGrid";

export default async function TimetablePage() {
  const { profile, unreadNotifications } = await requireRole([
    "student",
    "faculty",
    "hod",
  ]);
  const supabase = await createClient();

  let gridSlots: TimetableGridSlot[] = [];
  let subtitle = "";

  if (profile.role === "student") {
    subtitle = `${profile.branch ?? "-"} · Year ${profile.year ?? "-"} · Semester ${profile.semester ?? "-"} · Division ${profile.division ?? "-"}`;

    const { data: published } = await supabase
      .from("timetables")
      .select("id")
      .eq("branch", profile.branch ?? "")
      .eq("year", profile.year ?? 0)
      .eq("semester", profile.semester ?? 0)
      .eq("division", profile.division ?? "")
      .eq("status", "published")
      .order("generated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (published) {
      const { data: rawSlots } = await supabase
        .from("timetable_slots")
        .select(
          "id, day, period, subject:subjects(name, code, is_lab), faculty:profiles(name), room:rooms(name)"
        )
        .eq("timetable_id", published.id);

      gridSlots = (rawSlots ?? []).map((s) => {
        const subj = Array.isArray(s.subject) ? s.subject[0] : s.subject;
        const fac = Array.isArray(s.faculty) ? s.faculty[0] : s.faculty;
        const rm = Array.isArray(s.room) ? s.room[0] : s.room;
        return {
          id: s.id,
          day: s.day,
          period: s.period,
          subjectName: subj?.name ?? "Subject",
          subjectCode: subj?.code ?? null,
          isLab: subj?.is_lab ?? false,
          facultyName: fac?.name ?? "Faculty",
          roomName: rm?.name ?? "Room",
        };
      });
    }
  } else {
    subtitle = "Your published teaching schedule";
    const { data: rawSlots } = await supabase
      .from("timetable_slots")
      .select(
        "id, day, period, timetable:timetables!inner(status, branch, semester, division), subject:subjects(name, code, is_lab), faculty:profiles(name), room:rooms(name)"
      )
      .eq("faculty_id", profile.id)
      .eq("timetable.status", "published");

    gridSlots = (rawSlots ?? []).map((s) => {
      const subj = Array.isArray(s.subject) ? s.subject[0] : s.subject;
      const tt = Array.isArray(s.timetable) ? s.timetable[0] : s.timetable;
      const rm = Array.isArray(s.room) ? s.room[0] : s.room;
      return {
        id: s.id,
        day: s.day,
        period: s.period,
        subjectName: subj?.name ?? "Subject",
        subjectCode: subj?.code ?? null,
        isLab: subj?.is_lab ?? false,
        facultyName: tt
          ? `${tt.branch} S${tt.semester}-${tt.division}`
          : profile.name,
        roomName: rm?.name ?? "Room",
      };
    });
  }

  return (
    <RoleLayout
      initialRole={profile.role}
      userName={profile.name || profile.email}
      unreadNotifications={unreadNotifications}
      isAuthenticated={true}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Timetable</h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {subtitle}
          </p>
        </div>

        {gridSlots.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
            Not published yet.
          </div>
        ) : (
          <TimetableGrid slots={gridSlots} />
        )}
      </div>
    </RoleLayout>
  );
}
