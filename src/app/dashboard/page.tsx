import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const { profile, unreadNotifications } = await requireRole([
    "student",
    "faculty",
    "hod",
  ]);
  const supabase = await createClient();

  let quickStats: { label: string; value: string; href: string }[] = [];

  if (profile.role === "student") {
    const [{ count: eventCount }, { count: oppCount }] = await Promise.all([
      supabase.from("events").select("*", { count: "exact", head: true }),
      supabase.from("opportunities").select("*", { count: "exact", head: true }),
    ]);

    quickStats = [
      {
        label: "Scope",
        value: `${profile.branch ?? "-"} · Sem ${profile.semester ?? "-"} · Div ${profile.division ?? "-"}`,
        href: "/timetable",
      },
      {
        label: "Events Hub",
        value: `${eventCount ?? 0} Campus & External`,
        href: "/events",
      },
      {
        label: "Opportunities",
        value: `${oppCount ?? 0} Active Listings`,
        href: "/opportunities",
      },
    ];
  } else if (profile.role === "faculty") {
    const [{ count: workloadCount }, { count: eventCount }] = await Promise.all([
      supabase
        .from("faculty_workload")
        .select("*", { count: "exact", head: true })
        .eq("faculty_id", profile.id),
      supabase
        .from("events")
        .select("*", { count: "exact", head: true })
        .eq("type", "on_campus"),
    ]);

    quickStats = [
      {
        label: "Assigned Subjects",
        value: `${workloadCount ?? 0} Entries`,
        href: "/faculty/workload",
      },
      {
        label: "On-Campus Events",
        value: `${eventCount ?? 0} Upcoming`,
        href: "/events",
      },
      {
        label: "Unread Alerts",
        value: `${unreadNotifications}`,
        href: "/notifications",
      },
    ];
  } else {
    const [{ count: pendingStaff }, { count: pendingLeads }, { count: draftTt }] =
      await Promise.all([
        supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("role", "faculty")
          .eq("is_verified", false),
        supabase
          .from("event_lead_requests")
          .select("*", { count: "exact", head: true })
          .eq("status", "pending"),
        supabase
          .from("timetables")
          .select("*", { count: "exact", head: true })
          .eq("status", "draft"),
      ]);

    quickStats = [
      {
        label: "Pending Staff Approvals",
        value: `${pendingStaff ?? 0}`,
        href: "/hod/approvals",
      },
      {
        label: "Event Lead Quorum Queue",
        value: `${pendingLeads ?? 0}`,
        href: "/hod/event-leads",
      },
      {
        label: "Draft Timetables",
        value: `${draftTt ?? 0}`,
        href: "/hod/timetable",
      },
    ];
  }

  return (
    <RoleLayout
      initialRole={profile.role}
      userName={profile.name || profile.email}
      unreadNotifications={unreadNotifications}
      isAuthenticated={true}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-xl font-semibold tracking-tight">
            Welcome back, {profile.name || profile.email}
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Charchaa with Campus · NMIET Pune ({profile.role.toUpperCase()})
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {quickStats.map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {stat.label}
              </p>
              <p className="mt-2 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {stat.value}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </RoleLayout>
  );
}
