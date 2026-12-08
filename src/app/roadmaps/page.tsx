import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { RoadmapsClient } from "@/components/roadmaps/RoadmapsClient";
import type { Roadmap } from "@/types/database";

export default async function RoadmapsPage() {
  const { profile, unreadNotifications } = await requireRole([
    "student",
    "hod",
  ]);
  const supabase = await createClient();

  const { data: roadmaps } = await supabase
    .from("roadmaps")
    .select("*")
    .order("semester", { ascending: true });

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
            Career Roadmaps
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Branch-wise semester milestones with skill-gap highlighting against
            your profile skills.
          </p>
        </div>

        <RoadmapsClient
          roadmaps={(roadmaps ?? []) as Roadmap[]}
          defaultBranch={profile.branch ?? "CSE"}
          studentSkills={profile.skills ?? []}
        />
      </div>
    </RoleLayout>
  );
}
