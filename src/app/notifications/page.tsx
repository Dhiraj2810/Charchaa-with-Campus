import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { NotificationsClient } from "@/components/notifications/NotificationsClient";
import type { NotificationItem } from "@/types/database";

export default async function NotificationsPage() {
  const { profile, unreadNotifications } = await requireRole([
    "student",
    "faculty",
    "hod",
  ]);
  const supabase = await createClient();

  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <RoleLayout
      initialRole={profile.role}
      userName={profile.name || profile.email}
      unreadNotifications={unreadNotifications}
      isAuthenticated={true}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Notifications</h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Updates on timetables, event lead quorum votes, staff verification,
            and matched opportunities.
          </p>
        </div>

        <NotificationsClient
          notifications={(notifications ?? []) as NotificationItem[]}
        />
      </div>
    </RoleLayout>
  );
}
