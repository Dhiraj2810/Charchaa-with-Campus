import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RoleLayout } from "@/components/layout/RoleLayout";
import {
  HodEventLeadsClient,
  type ActiveLeadItem,
  type PendingLeadItem,
} from "@/components/hod/HodEventLeadsClient";

export default async function HodEventLeadsPage() {
  const { profile, unreadNotifications } = await requireRole(["hod"]);
  const supabase = await createClient();

  const [{ data: pending }, { data: votes }, { data: activeLeads }] =
    await Promise.all([
      supabase
        .from("event_lead_requests")
        .select(
          "id, club_name, role, coordinator, proof_url, student:profiles(name, email)"
        )
        .eq("status", "pending")
        .order("created_at", { ascending: true }),
      supabase.from("hod_votes").select("request_id, hod_id, vote"),
      supabase
        .from("profiles")
        .select("id, name, email, branch")
        .eq("role", "student")
        .eq("is_event_lead", true)
        .order("name"),
    ]);

  const pendingItems: PendingLeadItem[] = (pending ?? []).map((req) => {
    const stu = Array.isArray(req.student) ? req.student[0] : req.student;
    const reqVotes = (votes ?? []).filter((v) => v.request_id === req.id);
    const myVoteRow = reqVotes.find((v) => v.hod_id === profile.id);
    return {
      id: req.id,
      club_name: req.club_name,
      role: req.role,
      coordinator: req.coordinator,
      proof_url: req.proof_url,
      studentName: stu?.name ?? "Student",
      studentEmail: stu?.email ?? "",
      approvals: reqVotes.filter((v) => v.vote === "approve").length,
      rejections: reqVotes.filter((v) => v.vote === "reject").length,
      myVote: (myVoteRow?.vote as "approve" | "reject" | undefined) ?? null,
    };
  });

  return (
    <RoleLayout
      initialRole={profile.role}
      userName={profile.name || profile.email}
      unreadNotifications={unreadNotifications}
      isAuthenticated={true}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Event Lead Approvals (HOD Quorum)
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            2 HOD approvals promote a student to Event Lead; 2 rejections close
            the request. Resolved requests disappear automatically.
          </p>
        </div>

        <HodEventLeadsClient
          pendingRequests={pendingItems}
          activeLeads={(activeLeads ?? []) as ActiveLeadItem[]}
        />
      </div>
    </RoleLayout>
  );
}
