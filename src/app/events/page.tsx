import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { EventsHubClient } from "@/components/events/EventsHubClient";
import type { CampusEvent, EventLeadRequest } from "@/types/database";

export default async function EventsPage() {
  const { profile, unreadNotifications } = await requireRole([
    "student",
    "faculty",
    "hod",
  ]);
  const supabase = await createClient();

  // Enforce faculty restriction in query (in addition to RLS)
  let eventsQuery = supabase
    .from("events")
    .select("*")
    .order("date", { ascending: true });

  if (profile.role === "faculty") {
    eventsQuery = eventsQuery.eq("type", "on_campus");
  }

  const [{ data: events }, { data: myReq }] = await Promise.all([
    eventsQuery,
    profile.role === "student"
      ? supabase
          .from("event_lead_requests")
          .select("*")
          .eq("student_id", profile.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  return (
    <RoleLayout
      initialRole={profile.role}
      userName={profile.name || profile.email}
      unreadNotifications={unreadNotifications}
      isAuthenticated={true}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Events Hub</h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {profile.role === "faculty"
              ? "On-campus events at NMIET Pune."
              : "Discover on-campus and off-campus events across NMIET Pune."}
          </p>
        </div>

        <EventsHubClient
          role={profile.role}
          isEventLead={profile.is_event_lead}
          events={(events ?? []) as CampusEvent[]}
          myLeadRequest={(myReq ?? null) as EventLeadRequest | null}
        />
      </div>
    </RoleLayout>
  );
}
