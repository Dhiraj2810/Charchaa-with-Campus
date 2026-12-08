import { requireRole } from "@/lib/auth";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { StudentProfileForm } from "@/components/profile/StudentProfileForm";

export default async function ProfilePage() {
  const { profile, unreadNotifications } = await requireRole([
    "student",
    "faculty",
    "hod",
  ]);

  return (
    <RoleLayout
      initialRole={profile.role}
      userName={profile.name || profile.email}
      unreadNotifications={unreadNotifications}
      isAuthenticated={true}
    >
      <div className="mx-auto max-w-3xl rounded-xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-xl font-semibold tracking-tight">
          {profile.role === "student" ? "My Profile & Skills" : "My Profile"}
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {profile.role === "student"
            ? "Keep your academic details, goals, and skills up to date for personalized opportunities and roadmaps."
            : "Your verified NMIET Pune staff profile details."}
        </p>

        {profile.role === "student" ? (
          <div className="mt-6">
            <StudentProfileForm
              profile={profile}
              redirectToDashboard={false}
              submitLabel="Update Profile & Skills"
            />
          </div>
        ) : (
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <dt className="text-xs font-medium text-zinc-500">Name</dt>
              <dd className="mt-1 text-sm font-medium">{profile.name}</dd>
            </div>
            <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <dt className="text-xs font-medium text-zinc-500">Email</dt>
              <dd className="mt-1 text-sm font-medium">{profile.email}</dd>
            </div>
            <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <dt className="text-xs font-medium text-zinc-500">Department</dt>
              <dd className="mt-1 text-sm font-medium">{profile.branch ?? "-"}</dd>
            </div>
            <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <dt className="text-xs font-medium text-zinc-500">Designation</dt>
              <dd className="mt-1 text-sm font-medium">
                {profile.designation ?? profile.role.toUpperCase()}
              </dd>
            </div>
            <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <dt className="text-xs font-medium text-zinc-500">Faculty ID</dt>
              <dd className="mt-1 text-sm font-medium">
                {profile.faculty_id ?? "-"}
              </dd>
            </div>
            <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <dt className="text-xs font-medium text-zinc-500">Verification</dt>
              <dd className="mt-1 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                {profile.is_verified ? "Verified" : "Pending HOD Approval"}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </RoleLayout>
  );
}
