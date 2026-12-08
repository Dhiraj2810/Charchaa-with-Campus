import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";
import type { UserRole } from "@/types/roles";

/**
 * Returns the authenticated user's profile and unread notification count, or null if unauthenticated.
 */
export async function getSessionProfile(): Promise<{
  profile: Profile;
  unreadNotifications: number;
} | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) return null;

  const { count } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("read", false);

  return {
    profile: profile as Profile,
    unreadNotifications: count ?? 0,
  };
}

/**
 * Ensures the request has an authenticated profile, redirecting to /login otherwise.
 */
export async function requireAuth(): Promise<{
  profile: Profile;
  unreadNotifications: number;
}> {
  const session = await getSessionProfile();
  if (!session) {
    redirect("/login");
  }
  return session;
}

/**
 * Ensures the authenticated user holds one of the allowed roles and is verified/complete.
 */
export async function requireRole(
  allowedRoles: UserRole[],
  options: { allowIncomplete?: boolean } = {}
): Promise<{
  profile: Profile;
  unreadNotifications: number;
}> {
  const session = await requireAuth();
  const { profile } = session;

  if (profile.role === "faculty" && !profile.is_verified) {
    redirect("/pending-approval");
  }

  if (
    profile.role === "student" &&
    !profile.profile_complete &&
    !options.allowIncomplete
  ) {
    redirect("/onboarding");
  }

  if (!allowedRoles.includes(profile.role)) {
    redirect("/dashboard");
  }

  return session;
}
