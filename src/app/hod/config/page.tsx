import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { HodConfigClient } from "@/components/hod/HodConfigClient";
import type { Profile, Subject } from "@/types/database";

export default async function HodConfigPage() {
  const { profile, unreadNotifications } = await requireRole(["hod"]);
  const supabase = await createClient();

  const [{ data: facultyList }, { data: permissions }, { data: subjects }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, name, branch")
        .eq("role", "faculty")
        .eq("is_verified", true)
        .order("name"),
      supabase
        .from("permissions")
        .select("id, scope, expires_at, faculty:profiles!permissions_faculty_id_fkey(name)")
        .order("created_at", { ascending: false }),
      supabase
        .from("subjects")
        .select("*")
        .order("branch")
        .order("semester"),
    ]);

  const permissionRows = (permissions ?? []).map((p) => {
    const fac = Array.isArray(p.faculty) ? p.faculty[0] : p.faculty;
    return {
      id: p.id,
      scope: p.scope,
      expires_at: p.expires_at,
      facultyName: fac?.name ?? "Faculty",
    };
  });

  return (
    <RoleLayout
      initialRole={profile.role}
      userName={profile.name || profile.email}
      unreadNotifications={unreadNotifications}
      isAuthenticated={true}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Permissions & Semester Configuration
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Grant scoped, time-limited edit permissions to faculty and manage
            semester subjects.
          </p>
        </div>

        <HodConfigClient
          facultyList={
            (facultyList ?? []) as Pick<Profile, "id" | "name" | "branch">[]
          }
          permissions={permissionRows}
          subjects={(subjects ?? []) as Subject[]}
        />
      </div>
    </RoleLayout>
  );
}
