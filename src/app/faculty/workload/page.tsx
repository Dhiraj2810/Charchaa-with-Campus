import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { WorkloadFormClient } from "@/components/faculty/WorkloadFormClient";
import type { Subject } from "@/types/database";

export default async function FacultyWorkloadPage() {
  const { profile, unreadNotifications } = await requireRole(["faculty", "hod"]);
  const supabase = await createClient();

  const [{ data: subjects }, { data: workloads }] = await Promise.all([
    supabase.from("subjects").select("*").order("branch").order("semester"),
    supabase
      .from("faculty_workload")
      .select("id, branch, year, semester, division, term, subject:subjects(id, name, code, is_lab)")
      .eq("faculty_id", profile.id)
      .order("created_at", { ascending: false }),
  ]);

  const normalizedWorkloads = (workloads ?? []).map((w) => ({
    id: w.id,
    branch: w.branch,
    year: w.year,
    semester: w.semester,
    division: w.division,
    term: w.term,
    subject: Array.isArray(w.subject) ? (w.subject[0] ?? null) : w.subject,
  }));

  return (
    <RoleLayout
      initialRole={profile.role}
      userName={profile.name || profile.email}
      unreadNotifications={unreadNotifications}
      isAuthenticated={true}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Semester Subject Form
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Select your branch, year, semester, division, and subjects taught for
            the current term.
          </p>
        </div>

        <WorkloadFormClient
          subjects={(subjects ?? []) as Subject[]}
          workloads={normalizedWorkloads}
        />
      </div>
    </RoleLayout>
  );
}
