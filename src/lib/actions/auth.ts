"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import {
  staffApprovalSchema,
  studentOnboardingSchema,
} from "@/lib/validators";

export interface ActionResult {
  error?: string;
  success?: string;
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function saveStudentOnboardingAction(
  formData: {
    name: string;
    roll_no: string;
    prn: string;
    degree: string;
    branch: string;
    year: number;
    semester: number;
    division: string;
    goals: string[];
    skills: string[];
  },
  redirectToDashboard = true
): Promise<ActionResult> {
  const { profile } = await requireRole(["student"], { allowIncomplete: true });
  const parsed = studentOnboardingSchema.safeParse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid profile data" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      name: parsed.data.name,
      roll_no: parsed.data.roll_no,
      prn: parsed.data.prn,
      degree: parsed.data.degree,
      branch: parsed.data.branch,
      year: parsed.data.year,
      semester: parsed.data.semester,
      division: parsed.data.division,
      goals: parsed.data.goals,
      skills: parsed.data.skills,
      profile_complete: true,
    })
    .eq("id", profile.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/profile");
  revalidatePath("/timetable");
  revalidatePath("/opportunities");

  if (redirectToDashboard) {
    redirect("/dashboard");
  }
  return { success: "Profile & skills updated successfully." };
}

export async function reviewStaffVerificationAction(
  staffId: string,
  decision: "approve" | "reject"
): Promise<ActionResult> {
  const { profile: hod } = await requireRole(["hod"]);
  const parsed = staffApprovalSchema.safeParse({ staffId, decision });
  if (!parsed.success) {
    return { error: "Invalid verification request." };
  }

  const supabase = await createClient();

  if (parsed.data.decision === "approve") {
    const { error } = await supabase
      .from("profiles")
      .update({ is_verified: true })
      .eq("id", parsed.data.staffId)
      .eq("role", "faculty");

    if (error) return { error: error.message };

    await supabase.from("notifications").insert({
      user_id: parsed.data.staffId,
      message: `Charchaa with Campus: Your faculty account has been verified by ${hod.name}.`,
    });
    await supabase.from("audit_log").insert({
      actor_id: hod.id,
      action: "staff_verified",
      target: parsed.data.staffId,
    });
  } else {
    const { error } = await supabase
      .from("profiles")
      .update({ is_verified: false, designation: "Rejected" })
      .eq("id", parsed.data.staffId)
      .eq("role", "faculty");

    if (error) return { error: error.message };

    await supabase.from("notifications").insert({
      user_id: parsed.data.staffId,
      message: `Charchaa with Campus: Your staff verification request was declined by ${hod.name}.`,
    });
    await supabase.from("audit_log").insert({
      actor_id: hod.id,
      action: "staff_rejected",
      target: parsed.data.staffId,
    });
  }

  revalidatePath("/hod/approvals");
  revalidatePath("/directory");
  return {
    success:
      parsed.data.decision === "approve"
        ? "Faculty account verified."
        : "Staff request marked as rejected.",
  };
}
