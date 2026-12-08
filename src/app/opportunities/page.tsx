import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { OpportunitiesClient } from "@/components/opportunities/OpportunitiesClient";
import { rankOpportunities } from "@/lib/matching";
import type { Opportunity } from "@/types/database";

export default async function OpportunitiesPage() {
  // Students only (faculty denied by route check and RLS)
  const { profile, unreadNotifications } = await requireRole(["student"]);
  const supabase = await createClient();

  const [{ data: opportunities }, { data: savedRows }] = await Promise.all([
    supabase.from("opportunities").select("*"),
    supabase
      .from("saved_opportunities")
      .select("opportunity_id, status")
      .eq("student_id", profile.id),
  ]);

  const ranked = rankOpportunities(
    {
      branch: profile.branch,
      year: profile.year,
      goals: profile.goals ?? [],
      skills: profile.skills ?? [],
    },
    (opportunities ?? []) as Opportunity[],
    { minScore: 25 }
  );

  const savedStatusMap: Record<string, "saved" | "applied"> = {};
  for (const row of savedRows ?? []) {
    savedStatusMap[row.opportunity_id] = row.status as "saved" | "applied";
  }

  const hasStartupGoal = (profile.goals ?? []).some(
    (g) => g.toLowerCase() === "startup"
  );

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
            AI Jobs & Internships
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Ranked by skill overlap (60%), career goal match (25%), and
            branch/year eligibility (15%).
          </p>
        </div>

        <OpportunitiesClient
          matches={ranked}
          savedStatusMap={savedStatusMap}
          hasStartupGoal={hasStartupGoal}
        />
      </div>
    </RoleLayout>
  );
}
