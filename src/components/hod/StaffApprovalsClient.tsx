"use client";

import { useState, useTransition } from "react";
import { Check, X } from "lucide-react";
import { reviewStaffVerificationAction } from "@/lib/actions/auth";
import type { Profile } from "@/types/database";

interface StaffApprovalsClientProps {
  pendingStaff: Profile[];
}

export function StaffApprovalsClient({
  pendingStaff,
}: StaffApprovalsClientProps) {
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleDecision = (
    staffId: string,
    decision: "approve" | "reject"
  ) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await reviewStaffVerificationAction(staffId, decision);
      setFeedback(res.error ?? res.success ?? null);
    });
  };

  if (pendingStaff.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
        No pending staff verification requests.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {feedback ? (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
          {feedback}
        </div>
      ) : null}

      <div className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
        {pendingStaff.map((staff) => (
          <div
            key={staff.id}
            className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">
                {staff.name}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {staff.email} · ID: {staff.faculty_id ?? "-"} ·{" "}
                {staff.branch ?? "-"} · {staff.designation ?? "Faculty"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleDecision(staff.id, "approve")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                Verify
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleDecision(staff.id, "reject")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/50"
              >
                <X className="h-3.5 w-3.5" />
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
