import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function isConfiguredSupabaseUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      !url.hostname.includes("your-project-ref")
    );
  } catch {
    return false;
  }
}

const PUBLIC_PATHS = ["/", "/login", "/signup"];

/**
 * Refreshes the Supabase auth session and enforces route protection,
 * staff verification gate, and student profile completeness gate.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (
    !isConfiguredSupabaseUrl(supabaseUrl) ||
    !supabaseAnonKey ||
    supabaseAnonKey === "your-supabase-anon-key"
  ) {
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isPublic = PUBLIC_PATHS.includes(pathname);

  if (!user) {
    if (!isPublic) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_verified, profile_complete")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return supabaseResponse;
  }

  const redirectTo = (target: string) => {
    if (pathname === target) return supabaseResponse;
    const url = request.nextUrl.clone();
    url.pathname = target;
    return NextResponse.redirect(url);
  };

  // Unverified staff gate
  if (profile.role === "faculty" && !profile.is_verified) {
    return redirectTo("/pending-approval");
  }

  // Student completeness gate before accessing timetable, opportunities, or dashboard
  if (
    profile.role === "student" &&
    !profile.profile_complete &&
    pathname !== "/onboarding"
  ) {
    return redirectTo("/onboarding");
  }

  // Redirect already-authenticated users away from login/signup
  if (pathname === "/login" || pathname === "/signup") {
    return redirectTo("/dashboard");
  }

  // Role-based route prefix checks
  if (pathname.startsWith("/hod") && profile.role !== "hod") {
    return redirectTo("/dashboard");
  }
  if (
    pathname.startsWith("/faculty") &&
    profile.role !== "faculty" &&
    profile.role !== "hod"
  ) {
    return redirectTo("/dashboard");
  }
  if (pathname.startsWith("/opportunities") && profile.role === "faculty") {
    return redirectTo("/dashboard");
  }

  return supabaseResponse;
}
