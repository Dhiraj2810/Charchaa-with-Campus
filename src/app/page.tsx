import Link from "next/link";
import {
  ArrowRight,
  Award,
  Briefcase,
  CalendarDays,
  Compass,
  GraduationCap,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { LandingRolePreview } from "@/components/landing/LandingRolePreview";

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white sm:h-9 sm:w-9 dark:bg-zinc-100 dark:text-zinc-900">
              <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-xs font-bold tracking-tight sm:text-base">
                Charchaa with Campus
              </span>
              <span className="text-[9px] font-medium uppercase tracking-widest text-zinc-500 sm:text-[10px] dark:text-zinc-400">
                NMIET Pune
              </span>
            </div>
          </Link>

          <nav
            aria-label="Landing navigation"
            className="hidden items-center gap-6 text-sm font-medium text-zinc-600 md:flex dark:text-zinc-400"
          >
            <a href="#roles" className="hover:text-zinc-900 dark:hover:text-zinc-100">
              Roles
            </a>
            <a href="#modules" className="hover:text-zinc-900 dark:hover:text-zinc-100">
              Modules
            </a>
            <a href="#security" className="hover:text-zinc-900 dark:hover:text-zinc-100">
              Governance
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/login"
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 sm:px-3.5 sm:py-2 sm:text-sm dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-700 sm:gap-1.5 sm:px-4 sm:py-2 sm:text-sm dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Get Started
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-200/70 dark:border-zinc-800/70">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-40 -z-10 h-[520px] bg-gradient-to-b from-sky-100/70 via-zinc-50 to-transparent dark:from-sky-950/30 dark:via-zinc-950"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:py-24">
          <div className="min-w-0 space-y-6 lg:col-span-6">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[11px] font-medium text-sky-800 sm:text-xs dark:border-sky-900 dark:bg-sky-950/60 dark:text-sky-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Built for NMIET Pune · Campus Ecosystem</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
              One unified campus hub for{" "}
              <span className="bg-gradient-to-r from-sky-600 to-emerald-600 bg-clip-text text-transparent dark:from-sky-400 dark:to-emerald-400">
                Students, Faculty & HODs
              </span>
              .
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
              Charchaa with Campus replaces scattered spreadsheets and chat
              groups with conflict-free timetables, quorum-governed event leads,
              AI-ranked internships, and branch-wise skill roadmaps.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
              >
                Create Campus Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-6 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Sign In to Workspace
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-zinc-200/80 pt-6 sm:gap-4 dark:border-zinc-800">
              <div>
                <p className="text-base font-bold tracking-tight sm:text-xl">3 Roles</p>
                <p className="text-[11px] text-zinc-500 sm:text-xs dark:text-zinc-400">
                  Student, Faculty, HOD
                </p>
              </div>
              <div>
                <p className="text-base font-bold tracking-tight sm:text-xl">2-of-3</p>
                <p className="text-[11px] text-zinc-500 sm:text-xs dark:text-zinc-400">
                  HOD Quorum
                </p>
              </div>
              <div>
                <p className="text-base font-bold tracking-tight sm:text-xl">100% RLS</p>
                <p className="text-[11px] text-zinc-500 sm:text-xs dark:text-zinc-400">
                  Row Security
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <LandingRolePreview />
          </div>
        </div>
      </section>

      {/* Three Role Pillars */}
      <section id="roles" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-600 dark:text-sky-400">
            Tailored Sidebars & Permissions
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Every campus role gets the exact tools it needs
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <span className="inline-flex rounded-lg bg-sky-50 p-2.5 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
              <GraduationCap className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-lg font-semibold">Students</h3>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Access published timetables for your exact branch, year, semester,
              and division—plus AI-scored internships, startup fellowships, and
              skill-gap roadmaps.
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <span className="inline-flex rounded-lg bg-emerald-50 p-2.5 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Users className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-lg font-semibold">Faculty</h3>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Submit semester subject workloads, view your teaching schedule,
              browse the verified directory, and see only on-campus events
              with zero off-campus noise.
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <span className="inline-flex rounded-lg bg-amber-50 p-2.5 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-lg font-semibold">HODs</h3>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Generate conflict-free division timetables, verify newly signed-up
              staff, cast quorum votes for student Event Leads, and grant
              time-limited permissions.
            </p>
          </div>
        </div>
      </section>

      {/* Core Modules Bento */}
      <section
        id="modules"
        className="border-y border-zinc-200/80 bg-white py-16 sm:py-20 dark:border-zinc-800/80 dark:bg-zinc-900/40"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              Core Platform Engines
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Engineered for real academic workflows
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6 dark:border-zinc-800 dark:bg-zinc-950">
              <CalendarDays className="h-5 w-5 text-sky-600 dark:text-sky-400" />
              <h3 className="mt-3 text-base font-semibold">
                Backtracking Timetable Engine
              </h3>
              <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                Schedules 5 days × 6 periods with lunch after Period 3, keeping
                labs in lab rooms, enforcing room capacities, and avoiding
                faculty or division clashes.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6 dark:border-zinc-800 dark:bg-zinc-950">
              <Award className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <h3 className="mt-3 text-base font-semibold">
                Event-Lead Quorum Governance
              </h3>
              <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                Students apply once to lead campus clubs. Two HOD approvals via
                a transactional Postgres RPC promote the lead and audit every
                vote.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6 dark:border-zinc-800 dark:bg-zinc-950">
              <Briefcase className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="mt-3 text-base font-semibold">
                AI Opportunity Matching
              </h3>
              <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                Scores internships, jobs, and startup grants using 60% skill
                overlap, 25% goal fit, and 15% branch/year eligibility—with
                transparent reasons.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6 dark:border-zinc-800 dark:bg-zinc-950">
              <Compass className="h-5 w-5 text-violet-600 dark:text-violet-400" />
              <h3 className="mt-3 text-base font-semibold">
                Branch-Wise Career Roadmaps
              </h3>
              <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                Semester-by-semester milestones for CSE, IT, AI&amp;DS, and
                E&amp;TC with instant skill-gap highlighting against your
                student profile.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Security & Final CTA */}
      <section id="security" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col justify-between gap-8 rounded-3xl border border-zinc-200 bg-zinc-900 p-8 text-white sm:p-12 lg:flex-row lg:items-center dark:border-zinc-800 dark:bg-zinc-900">
          <div className="max-w-xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-sky-300">
              <Lock className="h-3.5 w-3.5" />
              Defense-in-Depth Campus Security
            </div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Ready to explore Charchaa with Campus?
            </h2>
            <p className="text-sm text-zinc-300">
              Strict Row Level Security, HOD-verified staff onboarding, and
              semester-scoped timetables—ready for NMIET Pune.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-200"
            >
              Sign Up
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-200 py-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        Charchaa with Campus · Built for NMIET Pune
      </footer>
    </div>
  );
}
