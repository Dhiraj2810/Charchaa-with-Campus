import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const migrationSql = readFileSync(
  resolve(process.cwd(), "supabase/migrations/001_init.sql"),
  "utf8"
);

describe("RLS isolation & security invariants", () => {
  it("enforces cross-semester isolation on published timetables for students", () => {
    expect(migrationSql).toContain(
      'create policy "timetables_select_student_published_own_scope"'
    );
    expect(migrationSql).toContain("status = 'published'");
    expect(migrationSql).toContain("p.branch = timetables.branch");
    expect(migrationSql).toContain("p.year = timetables.year");
    expect(migrationSql).toContain("p.semester = timetables.semester");
    expect(migrationSql).toContain("p.division = timetables.division");
  });

  it("blocks faculty from reading off_campus events in RLS", () => {
    expect(migrationSql).toContain(
      'create policy "events_select_no_off_campus_for_faculty"'
    );
    expect(migrationSql).toContain("type = 'on_campus'");
    expect(migrationSql).toContain(
      "public.current_user_role() in ('student', 'hod')"
    );
  });

  it("restricts timetable inserts/updates to HODs only", () => {
    expect(migrationSql).toContain(
      'create policy "timetables_hod_update"'
    );
    expect(migrationSql).toContain("using (public.is_hod())");
  });
});
