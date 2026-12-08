"use client";

import { useState, useTransition } from "react";
import { Check, ExternalLink, ShieldOff, X } from "lucide-react";
import {
  castHodVoteAction,
  revokeEventLeadAction,
} from "@/lib/actions/events";

export interface PendingLeadItem {
  id: string;
  club_name: string;
  role: string;
  coordinator: string;
  proof_url: string;
  studentName: string;
  studentEmail: string;
  approvals: number;
  rejections: number;
  myVote: "approve" | "reject" | null;
}

export interface ActiveLeadItem {
  id: string;
  name: string;
  email: string;
  branch: string | null;
}

interface HodEventLeadsClientProps {
  pendingRequests: PendingLeadItem[];
  activeLeads: ActiveLeadItem[];
}

export function HodEventLeadsClient({
  pendingRequests,
  activeLeads,
}: HodEventLeadsClientProps) {
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleVote = (requestId: string, vote: "approve" | "reject") => {
    setFeedback(null);
    startTransition(async () => {
      const res = await castHodVoteAction(requestId, vote);
      setFeedback(res.error ?? res.success ?? null);
    });
  };

  const handleRevoke = (studentId: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await revokeEventLeadAction(studentId);
      setFeedback(res.error ?? res.success ?? null);
    });
  };

  return (
    <div className="space-y-8">
      {feedback ? (
        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
          {feedback}
        </div>
      ) : null}

      <section className="space-y-3">
        <h3 className="text-base font-semibold">
          Pending Quorum Queue (2 Approvals Required)
        </h3>
        {pendingRequests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950">
            No pending Event Lead requests.
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">
                    {req.studentName}{" "}
                    <span className="text-xs font-normal text-zinc-500">
                      ({req.studentEmail})
                    </span>
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Club: <strong>{req.club_name}</strong> · Role:{" "}
                    <strong>{req.role}</strong> · Coordinator: {req.coordinator}
                  </p>
                  <div className="flex items-center gap-3 text-xs">
                    <a
                      href={req.proof_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-sky-600 underline underline-offset-4 dark:text-sky-400"
                    >
                      View Proof
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <span className="text-zinc-500">
                      Votes: {req.approvals} approve / {req.rejections} reject
                    </span>
                  </div>
                </div>

                {req.myVote ? (
                  <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    You voted: {req.myVote}
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleVote(req.id, "approve")}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleVote(req.id, "reject")}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900 dark:text-rose-300"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-semibold">Active Event Leads</h3>
        {activeLeads.length === 0 ? (
          <p className="text-sm text-zinc-500">No active Event Leads yet.</p>
        ) : (
          <div className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
            {activeLeads.map((lead) => (
              <div
                key={lead.id}
                className="flex items-center justify-between px-5 py-3"
              >
                <div>
                  <p className="text-sm font-medium">{lead.name}</p>
                  <p className="text-xs text-zinc-500">
                    {lead.email} · {lead.branch ?? "-"}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleRevoke(lead.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900 dark:text-rose-300"
                >
                  <ShieldOff className="h-3.5 w-3.5" />
                  Revoke Lead Rights
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
