import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { StaffApprovalsClient } from "@/components/hod/StaffApprovalsClient";
import type { Profile } from "@/types/database";

export default async function HodStaffApprovalsPage() {
  const { profile, unreadNotifications } = await requireRole(["hod"]);
  const supabase = await createClient();

  const { data: pendingStaff } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "faculty")
    .eq("is_verified", false)
    .neq("designation", "Rejected")
    .order("created_at", { ascending: false });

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
            Staff Verification Queue
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Verify or reject newly registered NMIET faculty accounts before they
            can access campus tools.
          </p>
        </div>

        <StaffApprovalsClient pendingStaff={(pendingStaff ?? []) as Profile[]} />
      </div>
    </RoleLayout>
  );
}
