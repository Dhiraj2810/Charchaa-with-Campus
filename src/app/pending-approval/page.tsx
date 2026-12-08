import { Clock } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { signOutAction } from "@/lib/actions/auth";
import { redirect } from "next/navigation";

export default async function PendingApprovalPage() {
  const { profile } = await requireAuth();

  if (profile.role !== "faculty" || profile.is_verified) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-zinc-950">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
          <Clock className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold tracking-tight">
          Waiting for HOD approval
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Your staff account for <strong>Charchaa with Campus</strong> (
          {profile.branch ?? "NMIET Pune"} · {profile.designation ?? "Faculty"})
          is pending verification by a Head of Department.
        </p>
        <p className="mt-3 rounded-lg bg-zinc-100 px-3 py-2 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          Signed in as {profile.email}
        </p>

        <form action={signOutAction} className="mt-6">
          <button
            type="submit"
            className="w-full rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
