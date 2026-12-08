"use client";

import { useTransition } from "react";
import { Check, CheckCheck } from "lucide-react";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/lib/actions/phase6";
import type { NotificationItem } from "@/types/database";

export function NotificationsClient({
  notifications,
}: {
  notifications: NotificationItem[];
}) {
  const [isPending, startTransition] = useTransition();
  const hasUnread = notifications.some((n) => !n.read);

  return (
    <div className="space-y-4">
      {hasUnread ? (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                await markAllNotificationsReadAction();
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all as read
          </button>
        </div>
      ) : null}

      {notifications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950">
          You have no notifications yet.
        </div>
      ) : (
        <div className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`flex items-start justify-between gap-4 p-4 ${
                n.read ? "opacity-70" : "bg-sky-50/40 dark:bg-sky-950/20"
              }`}
            >
              <div>
                <p className="text-sm text-zinc-900 dark:text-zinc-100">
                  {n.message}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {new Date(n.created_at).toLocaleString("en-IN")}
                </p>
              </div>
              {!n.read ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(async () => {
                      await markNotificationReadAction(n.id);
                    })
                  }
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-300 px-2.5 py-1 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700"
                >
                  <Check className="h-3 w-3" />
                  Mark read
                </button>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
