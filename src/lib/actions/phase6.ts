"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { BRANCHES } from "@/lib/constants";

export async function markNotificationReadAction(notificationId: string) {
  const { profile } = await requireRole(["student", "faculty", "hod"]);
  const idParsed = z.string().uuid().safeParse(notificationId);
  if (!idParsed.success) return { error: "Invalid notification ID" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("id", idParsed.data)
    .eq("user_id", profile.id);

  if (error) return { error: error.message };
  revalidatePath("/notifications");
  revalidatePath("/dashboard");
  return { success: "Marked as read." };
}

export async function markAllNotificationsReadAction() {
  const { profile } = await requireRole(["student", "faculty", "hod"]);
  const supabase = await createClient();

  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("user_id", profile.id)
    .eq("read", false);

  if (error) return { error: error.message };
  revalidatePath("/notifications");
  revalidatePath("/dashboard");
  return { success: "All notifications marked as read." };
}

export async function grantPermissionAction(input: {
  faculty_id: string;
  scope: string;
  days: number;
}) {
  const { profile: hod } = await requireRole(["hod"]);
  const parsed = z
    .object({
      faculty_id: z.string().uuid(),
      scope: z.string().trim().min(2).max(80),
      days: z.coerce.number().int().min(1).max(365),
    })
    .safeParse(input);

  if (!parsed.success) return { error: "Invalid permission input" };

  const expiresAt = new Date(
    Date.now() + parsed.data.days * 24 * 60 * 60 * 1000
  ).toISOString();

  const supabase = await createClient();
  const { error } = await supabase.from("permissions").insert({
    faculty_id: parsed.data.faculty_id,
    scope: parsed.data.scope,
    granted_by: hod.id,
    expires_at: expiresAt,
  });

  if (error) return { error: error.message };

  await supabase.from("notifications").insert({
    user_id: parsed.data.faculty_id,
    message: `Charchaa with Campus: ${hod.name} granted you "${parsed.data.scope}" permission for ${parsed.data.days} day(s).`,
  });
  await supabase.from("audit_log").insert({
    actor_id: hod.id,
    action: "permission_granted",
    target: `${parsed.data.faculty_id}:${parsed.data.scope}`,
  });

  revalidatePath("/hod/config");
  return { success: "Scoped permission granted." };
}

export async function revokePermissionAction(permissionId: string) {
  const { profile: hod } = await requireRole(["hod"]);
  const idParsed = z.string().uuid().safeParse(permissionId);
  if (!idParsed.success) return { error: "Invalid permission ID" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("permissions")
    .delete()
    .eq("id", idParsed.data);

  if (error) return { error: error.message };

  await supabase.from("audit_log").insert({
    actor_id: hod.id,
    action: "permission_revoked",
    target: idParsed.data,
  });

  revalidatePath("/hod/config");
  return { success: "Permission revoked." };
}

export async function createSubjectAction(input: {
  name: string;
  code: string;
  branch: string;
  year: number;
  semester: number;
  is_lab: boolean;
  hours_per_week: number;
}) {
  const { profile: hod } = await requireRole(["hod"]);
  const parsed = z
    .object({
      name: z.string().trim().min(2).max(100),
      code: z.string().trim().min(2).max(20),
      branch: z.enum(BRANCHES),
      year: z.coerce.number().int().min(1).max(4),
      semester: z.coerce.number().int().min(1).max(8),
      is_lab: z.boolean(),
      hours_per_week: z.coerce.number().int().min(1).max(10),
    })
    .safeParse(input);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid subject" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("subjects").insert(parsed.data);
  if (error) return { error: error.message };

  await supabase.from("audit_log").insert({
    actor_id: hod.id,
    action: "subject_created",
    target: `${parsed.data.code}:${parsed.data.branch}`,
  });

  revalidatePath("/hod/config");
  revalidatePath("/faculty/workload");
  return { success: "Subject added to semester configuration." };
}

export async function deleteSubjectAction(subjectId: string) {
  const { profile: hod } = await requireRole(["hod"]);
  const idParsed = z.string().uuid().safeParse(subjectId);
  if (!idParsed.success) return { error: "Invalid subject ID" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("subjects")
    .delete()
    .eq("id", idParsed.data);

  if (error) return { error: error.message };

  await supabase.from("audit_log").insert({
    actor_id: hod.id,
    action: "subject_deleted",
    target: idParsed.data,
  });

  revalidatePath("/hod/config");
  revalidatePath("/faculty/workload");
  return { success: "Subject removed." };
}
