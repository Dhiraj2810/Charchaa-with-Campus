"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, LogOut, X } from "lucide-react";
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
  const initials = (userName || meta.shortLabel)
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="flex h-full w-64 flex-col border-r border-zinc-200/80 bg-white/95 backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-950/95">
      <div className="flex h-16 items-center justify-between border-b border-zinc-200/80 px-4 dark:border-zinc-800/80">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white shadow-xs dark:bg-zinc-100 dark:text-zinc-900">
            <GraduationCap className="h-4 w-4" />
          </span>
          <div className="flex flex-col">
            <span className="text-xs font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Charchaa with Campus
            </span>
            <span
              className={`mt-0.5 inline-flex w-fit items-center rounded-full border px-2 py-0.2 text-[10px] font-semibold ${meta.accentClass}`}
            >
              {meta.shortLabel}
            </span>
          </div>
        </Link>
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

      <nav
        aria-label={`${meta.label} navigation`}
        className="flex-1 space-y-1 overflow-y-auto p-3"
      >
        <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
          {meta.shortLabel} Workspace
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
              className={`group flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                isActive
                  ? "bg-zinc-900 text-white shadow-xs dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-600 hover:bg-zinc-100/90 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-105 ${
                    isActive ? "" : "text-zinc-500 dark:text-zinc-400"
                  }`}
                />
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

      <div className="border-t border-zinc-200/80 p-3 dark:border-zinc-800/80">
        <div className="rounded-xl border border-zinc-200/70 bg-zinc-50/80 p-3 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
              {initials || "U"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {userName || meta.label}
              </p>
              <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                NMIET Pune
              </p>
            </div>
          </div>

          {showSignOut ? (
            <form action={signOutAction} className="mt-3">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </form>
          ) : null}
        </div>
      </div>
    </div>
  );
}
