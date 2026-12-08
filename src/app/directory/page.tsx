import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RoleLayout } from "@/components/layout/RoleLayout";
import {
  DirectoryClient,
  type DirectoryEntry,
} from "@/components/directory/DirectoryClient";

export default async function DirectoryPage() {
  const { profile, unreadNotifications } = await requireRole([
    "student",
    "faculty",
    "hod",
  ]);
  const supabase = await createClient();

  const [{ data: staff }, { data: workloads }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, name, email, role, branch, designation")
      .in("role", ["faculty", "hod"])
      .eq("is_verified", true)
      .order("name"),
    supabase
      .from("faculty_workload")
      .select("faculty_id, subject:subjects(name)"),
  ]);

  const subjectsByFaculty = new Map<string, Set<string>>();
  for (const w of workloads ?? []) {
    const subj = Array.isArray(w.subject) ? w.subject[0] : w.subject;
    if (subj?.name) {
      if (!subjectsByFaculty.has(w.faculty_id)) {
        subjectsByFaculty.set(w.faculty_id, new Set());
      }
      subjectsByFaculty.get(w.faculty_id)!.add(subj.name);
    }
  }

  const entries: DirectoryEntry[] = (staff ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    email: s.email,
    role: s.role,
    branch: s.branch,
    designation: s.designation,
    subjects: Array.from(subjectsByFaculty.get(s.id) ?? []),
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
            Faculty Directory
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Search verified NMIET Pune faculty and HODs by name, department, or
            subject.
          </p>
        </div>

        <DirectoryClient entries={entries} />
      </div>
    </RoleLayout>
  );
}
