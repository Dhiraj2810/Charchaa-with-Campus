"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { ROLE_META, type SidebarNavItem, type UserRole } from "@/types/roles";

interface SidebarShellProps {
  role: UserRole;
  items: SidebarNavItem[];
  activeItemId?: string;
  onSelectItem?: (id: string) => void;
  onCloseMobile?: () => void;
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
}: SidebarShellProps) {
  const meta = ROLE_META[role];

  return (
    <div className="flex h-full w-64 flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex h-16 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800">
        <div className="flex flex-col">
          <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Charchaa with Campus
          </span>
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

      <nav aria-label={`${meta.label} navigation`} className="flex-1 space-y-1 p-3">
        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          {meta.shortLabel} Menu
        </p>
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeItemId === item.id;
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
              {item.badge ? (
                <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-[10px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  {item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {meta.description}
        </p>
      </div>
    </div>
  );
}
