"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, X } from "lucide-react";
import { ROLE_META, type SidebarNavItem, type UserRole } from "@/types/roles";
import { signOutAction } from "@/lib/actions/auth";

interface SidebarShellProps {
  role: UserRole;
  items: SidebarNavItem[];
  activeItemId?: string;
  onSelectItem?: (id: string) => void;
  onCloseMobile?: () => void;
  userName?: string;
  unreadNotifications?: number;
  showSignOut?: boolean;
}

/**
 * Shared sidebar frame used by Student, Faculty, and HOD sidebars.
 */
export function SidebarShell({
  role,
  items,
  activeItemId,
  onSelectItem,
  onCloseMobile,
  userName,
  unreadNotifications = 0,
  showSignOut = false,
}: SidebarShellProps) {
  const pathname = usePathname();
  const meta = ROLE_META[role];

  return (
    <div className="flex h-full w-64 flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex h-16 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800">
        <div className="flex flex-col">
          <Link
            href="/dashboard"
            className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
          >
            Charchaa with Campus
          </Link>
          <span
            className={`mt-1 inline-flex w-fit items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.accentClass}`}
          >
            {meta.label}
          </span>
        </div>
        {onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 lg:hidden dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <nav aria-label={`${meta.label} navigation`} className="flex-1 space-y-1 overflow-y-auto p-3">
        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          {meta.shortLabel} Menu
        </p>
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href !== "#"
              ? pathname === item.href || pathname.startsWith(`${item.href}/`)
              : activeItemId === item.id;
          const badge =
            item.id === "notifications" && unreadNotifications > 0
              ? String(unreadNotifications)
              : item.badge;

          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={(e) => {
                if (item.href === "#") e.preventDefault();
                onSelectItem?.(item.id);
                onCloseMobile?.();
              }}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {badge ? (
                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                  {badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
        {userName ? (
          <p className="truncate text-xs font-medium text-zinc-800 dark:text-zinc-200">
            {userName}
          </p>
        ) : null}
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          {meta.description}
        </p>
        {showSignOut ? (
          <form action={signOutAction} className="mt-3">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
