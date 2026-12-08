"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  createEventSchema,
  eventLeadRequestSchema,
} from "@/lib/validators";

export async function submitEventLeadRequestAction(input: {
  club_name: string;
  role: string;
  coordinator: string;
  proof_url: string;
}) {
  const { profile } = await requireRole(["student"]);
  if (profile.is_event_lead) {
    return { error: "You are already an approved Event Lead." };
  }

  const parsed = eventLeadRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid request" };
  }

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("event_lead_requests")
    .select("id, status")
    .eq("student_id", profile.id)
    .in("status", ["pending", "approved"])
    .limit(1);

  if (existing && existing.length > 0) {
    return {
      error: `You already have a ${existing[0].status} Event Lead request.`,
    };
  }

  const { error } = await supabase.from("event_lead_requests").insert({
    student_id: profile.id,
    club_name: parsed.data.club_name,
    role: parsed.data.role,
    coordinator: parsed.data.coordinator,
    proof_url: parsed.data.proof_url,
    status: "pending",
  });

  if (error) return { error: error.message };

  // Notify all HODs
  const { data: hods } = await supabase
    .from("profiles")
    .select("id")
    .eq("role", "hod");

  if (hods && hods.length > 0) {
    await supabase.from("notifications").insert(
      hods.map((h) => ({
        user_id: h.id,
        message: `Charchaa with Campus: ${profile.name} applied for Event Lead (${parsed.data.club_name} · ${parsed.data.role}).`,
      }))
    );
  }

  revalidatePath("/events");
  revalidatePath("/hod/event-leads");
  return {
    success: "Event Lead request submitted. All HODs have been notified.",
  };
}

export async function castHodVoteAction(
  requestId: string,
  vote: "approve" | "reject"
) {
  await requireRole(["hod"]);
  const parsed = z
    .object({
      requestId: z.string().uuid(),
      vote: z.enum(["approve", "reject"]),
    })
    .safeParse({ requestId, vote });

  if (!parsed.success) return { error: "Invalid vote parameters" };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("cast_hod_vote", {
    request_id: parsed.data.requestId,
    vote: parsed.data.vote,
  });

  if (error) return { error: error.message };

  revalidatePath("/hod/event-leads");
  revalidatePath("/events");
  const result = data as { status?: string; approvals?: number; rejections?: number } | null;
  return {
    success:
      result?.status === "approved"
        ? "Quorum reached (2+ approvals): Student promoted to Event Lead."
        : result?.status === "rejected"
          ? "Quorum reached (2+ rejections): Request rejected."
          : `Vote recorded (${result?.approvals ?? 0} approve / ${result?.rejections ?? 0} reject).`,
  };
}

export async function createEventAction(input: {
  title: string;
  description: string;
  type: "on_campus" | "off_campus";
  date: string;
  venue: string;
  link?: string;
}) {
  const { profile } = await requireRole(["student", "hod"]);
  if (profile.role !== "hod" && !profile.is_event_lead) {
    return { error: "Only approved Event Leads or HODs can publish events." };
  }

  const parsed = createEventSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid event data" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("events").insert({
    title: parsed.data.title,
    description: parsed.data.description,
    type: parsed.data.type,
    date: new Date(parsed.data.date).toISOString(),
    venue: parsed.data.venue,
    link: parsed.data.link || null,
    posted_by: profile.id,
  });

  if (error) return { error: error.message };

  revalidatePath("/events");
  revalidatePath("/dashboard");
  return { success: "Event published to Charchaa with Campus." };
}

export async function revokeEventLeadAction(studentId: string) {
  const { profile: hod } = await requireRole(["hod"]);
  const idParsed = z.string().uuid().safeParse(studentId);
  if (!idParsed.success) return { error: "Invalid student ID" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ is_event_lead: false })
    .eq("id", idParsed.data)
    .eq("role", "student");

  if (error) return { error: error.message };

  await supabase.from("audit_log").insert({
    actor_id: hod.id,
    action: "event_lead_revoked",
    target: idParsed.data,
  });

  await supabase.from("notifications").insert({
    user_id: idParsed.data,
    message: `Charchaa with Campus: Your Event Lead privileges were revoked by ${hod.name}.`,
  });

  revalidatePath("/hod/event-leads");
  revalidatePath("/events");
  return { success: "Event Lead privileges revoked." };
}
