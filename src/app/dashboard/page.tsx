import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bell,
  BookOpenCheck,
  Briefcase,
  CalendarDays,
  CalendarRange,
  Compass,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { requireRole } from "@/lib/auth";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { createClient } from "@/lib/supabase/server";
import { ROLE_META } from "@/types/roles";

export default async function DashboardPage() {
  const { profile, unreadNotifications } = await requireRole([
    "student",
    "faculty",
    "hod",
  ]);
  const supabase = await createClient();
  const roleMeta = ROLE_META[profile.role];

  let quickStats: Array<{
    label: string;
    value: string;
    hint: string;
    href: string;
    icon: "calendar" | "events" | "briefcase" | "workload" | "bell" | "approvals" | "quorum" | "compass";
  }> = [];

  if (profile.role === "student") {
    const [{ count: eventCount }, { count: oppCount }] = await Promise.all([
      supabase.from("events").select("*", { count: "exact", head: true }),
      supabase.from("opportunities").select("*", { count: "exact", head: true }),
    ]);

    quickStats = [
      {
        label: "Academic Scope",
        value: `${profile.branch ?? "-"} · Sem ${profile.semester ?? "-"} · Div ${profile.division ?? "-"}`,
        hint: "View your published division timetable",
        href: "/timetable",
        icon: "calendar",
      },
      {
        label: "Events Hub",
        value: `${eventCount ?? 0} Active Events`,
        hint: "On-campus & off-campus feeds",
        href: "/events",
        icon: "events",
      },
      {
        label: "AI Opportunities",
        value: `${oppCount ?? 0} Listings`,
        hint: "Ranked by your skills & goals",
        href: "/opportunities",
        icon: "briefcase",
      },
      {
        label: "Career Roadmap",
        value: `${profile.skills?.length ?? 0} Skills Tracked`,
        hint: "Inspect semester skill gaps",
        href: "/roadmaps",
        icon: "compass",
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
        hint: "Manage semester subject preferences",
        href: "/faculty/workload",
        icon: "workload",
      },
      {
        label: "On-Campus Events",
        value: `${eventCount ?? 0} Upcoming`,
        hint: "Strictly on-campus NMIET events",
        href: "/events",
        icon: "events",
      },
      {
        label: "My Schedule",
        value: "Published Slots",
        hint: "View your weekly teaching grid",
        href: "/timetable",
        icon: "calendar",
      },
      {
        label: "Unread Alerts",
        value: `${unreadNotifications} New`,
        hint: "Timetable & permission updates",
        href: "/notifications",
        icon: "bell",
      },
    ];
  } else {
    const [{ count: pendingStaff }, { count: pendingLeads }, { count: draftTt }] =
      await Promise.all([
        supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("role", "faculty")
          .eq("is_verified", false)
          .neq("designation", "Rejected"),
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
        label: "Staff Approvals",
        value: `${pendingStaff ?? 0} Pending`,
        hint: "Verify newly signed-up faculty",
        href: "/hod/approvals",
        icon: "approvals",
      },
      {
        label: "Event Lead Quorum",
        value: `${pendingLeads ?? 0} In Queue`,
        hint: "2 HOD approvals required",
        href: "/hod/event-leads",
        icon: "quorum",
      },
      {
        label: "Draft Timetables",
        value: `${draftTt ?? 0} Drafts`,
        hint: "Generate, review & publish",
        href: "/hod/timetable",
        icon: "calendar",
      },
      {
        label: "Unread Alerts",
        value: `${unreadNotifications} New`,
        hint: "Quorum & governance notifications",
        href: "/notifications",
        icon: "bell",
      },
    ];
  }

  const renderIcon = (icon: (typeof quickStats)[number]["icon"]) => {
    switch (icon) {
      case "calendar":
        return <CalendarDays className="h-4 w-4 text-sky-600 dark:text-sky-400" />;
      case "events":
        return <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
      case "briefcase":
        return <Briefcase className="h-4 w-4 text-violet-600 dark:text-violet-400" />;
      case "compass":
        return <Compass className="h-4 w-4 text-amber-600 dark:text-amber-400" />;
      case "workload":
        return <BookOpenCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
      case "approvals":
        return <UserCheck className="h-4 w-4 text-amber-600 dark:text-amber-400" />;
      case "quorum":
        return <Award className="h-4 w-4 text-sky-600 dark:text-sky-400" />;
      case "bell":
        return <Bell className="h-4 w-4 text-rose-600 dark:text-rose-400" />;
    }
  };

  return (
    <RoleLayout
      initialRole={profile.role}
      userName={profile.name || profile.email}
      unreadNotifications={unreadNotifications}
      isAuthenticated={true}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br from-sky-200/50 to-emerald-200/40 blur-2xl dark:from-sky-900/30 dark:to-emerald-900/20"
          />
          <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${roleMeta.accentClass}`}
              >
                {roleMeta.label} · NMIET Pune
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight">
                Welcome back, {profile.name || profile.email}
              </h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {roleMeta.description}
              </p>
            </div>

            <Link
              href={
                profile.role === "hod"
                  ? "/hod/timetable"
                  : profile.role === "faculty"
                    ? "/faculty/workload"
                    : "/opportunities"
              }
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              {profile.role === "hod" ? (
                <>
                  <CalendarRange className="h-4 w-4" />
                  Open Timetable Engine
                </>
              ) : profile.role === "faculty" ? (
                <>
                  <BookOpenCheck className="h-4 w-4" />
                  Semester Subject Form
                </>
              ) : (
                <>
                  <Briefcase className="h-4 w-4" />
                  Explore AI Matches
                </>
              )}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Stat Cards Grid */}
        <div className="grid gap-4 sm:grid-cols-2">
          {quickStats.map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className="group flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {stat.label}
                </p>
                <span className="rounded-lg bg-zinc-100 p-2 dark:bg-zinc-800">
                  {renderIcon(stat.icon)}
                </span>
              </div>
              <div className="mt-3">
                <p className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {stat.value}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-zinc-500 group-hover:text-zinc-800 dark:text-zinc-400 dark:group-hover:text-zinc-200">
                  {stat.hint}
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </RoleLayout>
  );
}
