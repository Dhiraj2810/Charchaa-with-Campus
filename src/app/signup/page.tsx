"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, GraduationCap } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { BRANCHES, STAFF_DESIGNATIONS } from "@/lib/constants";
import { staffSignupSchema, studentSignupSchema } from "@/lib/validators";

type SignupTab = "student" | "staff";

export default function SignupPage() {
  const router = useRouter();
  const [tab, setTab] = useState<SignupTab>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [facultyId, setFacultyId] = useState("");
  const [branch, setBranch] = useState<string>(BRANCHES[0]);
  const [designation, setDesignation] = useState<string>(STAFF_DESIGNATIONS[0]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (tab === "student") {
      const parsed = studentSignupSchema.safeParse({ email, password });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Invalid signup details");
        return;
      }

      setLoading(true);
      try {
        const supabase = createClient();
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            data: { role: "student" },
          },
        });
        if (signUpError || !data.user) {
          setError(signUpError?.message ?? "Unable to create student account");
          return;
        }

        const { error: profileError } = await supabase.from("profiles").insert({
          id: data.user.id,
          role: "student",
          email: parsed.data.email,
          name: "",
          is_verified: true,
          is_event_lead: false,
          profile_complete: false,
        });
        if (profileError) {
          setError(profileError.message);
          return;
        }

        router.push("/onboarding");
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Signup failed");
      } finally {
        setLoading(false);
      }
      return;
    }

    // Staff signup (Subject Faculty or Class Teacher only — HOD option does NOT exist)
    const parsedStaff = staffSignupSchema.safeParse({
      email,
      password,
      name,
      faculty_id: facultyId,
      branch,
      designation,
    });
    if (!parsedStaff.success) {
      setError(parsedStaff.error.issues[0]?.message ?? "Invalid staff details");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: parsedStaff.data.email,
        password: parsedStaff.data.password,
        options: {
          data: { role: "faculty", name: parsedStaff.data.name },
        },
      });
      if (signUpError || !data.user) {
        setError(signUpError?.message ?? "Unable to create staff account");
        return;
      }

      const { error: profileError } = await supabase.from("profiles").insert({
        id: data.user.id,
        role: "faculty",
        email: parsedStaff.data.email,
        name: parsedStaff.data.name,
        faculty_id: parsedStaff.data.faculty_id,
        branch: parsedStaff.data.branch,
        designation: parsedStaff.data.designation,
        is_verified: false,
        is_event_lead: false,
        profile_complete: true,
      });
      if (profileError) {
        setError(profileError.message);
        return;
      }

      router.push("/pending-approval");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Staff signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-zinc-950">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>

        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
            <GraduationCap className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-600 dark:text-sky-400">
            NMIET Pune
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Charchaa with Campus
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Create your campus account
          </p>
        </div>

        {/* Student / Staff Tabs */}
        <div
          role="tablist"
          aria-label="Account type"
          className="mb-6 grid grid-cols-2 rounded-lg border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-950"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "student"}
            onClick={() => {
              setTab("student");
              setError(null);
            }}
            className={`rounded-md py-2 text-sm font-medium transition-colors ${
              tab === "student"
                ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
            }`}
          >
            Student
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "staff"}
            onClick={() => {
              setTab("staff");
              setError(null);
            }}
            className={`rounded-md py-2 text-sm font-medium transition-colors ${
              tab === "staff"
                ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
            }`}
          >
            Staff
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {error}
            </div>
          ) : null}

          {tab === "staff" ? (
            <>
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Prof. Amit Patil"
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="faculty_id"
                    className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Faculty ID
                  </label>
                  <input
                    id="faculty_id"
                    type="text"
                    required
                    value={facultyId}
                    onChange={(e) => setFacultyId(e.target.value)}
                    placeholder="FAC-CSE-105"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                </div>
                <div>
                  <label
                    htmlFor="branch"
                    className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Department
                  </label>
                  <select
                    id="branch"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="designation"
                  className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Designation
                </label>
                <select
                  id="designation"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  {STAFF_DESIGNATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Staff accounts require HOD verification before activation.
                </p>
              </div>
            </>
          ) : null}

          <div>
            <label
              htmlFor="signup-email"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Email
            </label>
            <input
              id="signup-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@nmiet.edu.in"
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            {loading
              ? "Creating account..."
              : tab === "student"
                ? "Continue to Onboarding"
                : "Submit for HOD Approval"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
          Already registered?{" "}
          <Link
            href="/login"
            className="font-medium text-zinc-900 underline underline-offset-4 dark:text-zinc-100"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
