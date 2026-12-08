import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { StudentProfileForm } from "@/components/profile/StudentProfileForm";

export default async function OnboardingPage() {
  const { profile } = await requireRole(["student"], { allowIncomplete: true });

  if (profile.profile_complete) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-12 dark:bg-zinc-950">
      <div className="mx-auto max-w-2xl rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-600 dark:text-sky-400">
          Charchaa with Campus · NMIET Pune
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          Complete Your Student Profile
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Tell us your academic division, career goals, and skills to unlock your
          personalized timetable and AI opportunity matches.
        </p>

        <div className="mt-6">
          <StudentProfileForm
            profile={profile}
            redirectToDashboard={true}
            submitLabel="Complete Onboarding"
          />
        </div>
      </div>
    </div>
  );
}
