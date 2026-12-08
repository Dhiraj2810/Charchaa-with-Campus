"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Bell, Menu } from "lucide-react";
import { StudentSidebar } from "@/components/sidebars/StudentSidebar";
import { FacultySidebar } from "@/components/sidebars/FacultySidebar";
import { HodSidebar } from "@/components/sidebars/HodSidebar";
import { ROLE_META, ROLES_ORDER, type UserRole } from "@/types/roles";

interface RoleLayoutProps {
  initialRole?: UserRole;
  userName?: string;
  unreadNotifications?: number;
  isAuthenticated?: boolean;
  children?: ReactNode;
}

/**
 * Role-based application shell rendering the active role's sidebar
 * (Student, Faculty, or HOD) alongside a responsive top bar and workspace area.
 */
export function RoleLayout({
  initialRole = "student",
  userName,
  unreadNotifications = 0,
  isAuthenticated = false,
  children,
}: RoleLayoutProps) {
  const [activeRole, setActiveRole] = useState<UserRole>(initialRole);
  const [activeNavId, setActiveNavId] = useState<string>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);

  const effectiveRole = isAuthenticated ? initialRole : activeRole;

  const handleRoleChange = (role: UserRole) => {
    setActiveRole(role);
    setActiveNavId("overview");
  };

  const renderSidebar = (onCloseMobile?: () => void) => {
    const commonProps = {
      activeItemId: activeNavId,
      onSelectItem: setActiveNavId,
      onCloseMobile,
      userName,
      unreadNotifications,
      showSignOut: isAuthenticated,
    };

    switch (effectiveRole) {
      case "student":
        return <StudentSidebar {...commonProps} />;
      case "faculty":
        return <FacultySidebar {...commonProps} />;
      case "hod":
        return <HodSidebar {...commonProps} />;
    }
  };

  const roleMeta = ROLE_META[effectiveRole];

  return (
    <div className="flex min-h-screen overflow-x-clip bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Desktop sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:shrink-0">
        {renderSidebar()}
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full">
            {renderSidebar(() => setMobileOpen(false))}
          </aside>
        </div>
      ) : null}

      {/* Main content column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-zinc-200/80 bg-white/80 px-3 backdrop-blur-md sm:gap-4 sm:px-6 dark:border-zinc-800/80 dark:bg-zinc-950/80">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="shrink-0 rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 lg:hidden dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold tracking-tight sm:text-base">
                Charchaa with Campus
              </h1>
              <p className="hidden truncate text-xs text-zinc-500 sm:block dark:text-zinc-400">
                NMIET Pune · {roleMeta.label} Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                href="/notifications"
                aria-label="Notifications"
                className="relative inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <Bell className="h-4 w-4" />
                <span className="hidden sm:inline">Alerts</span>
                {unreadNotifications > 0 ? (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {unreadNotifications}
                  </span>
                ) : null}
              </Link>
            ) : (
              <>
                <div
                  role="group"
                  aria-label="Switch role sidebar"
                  className="hidden rounded-lg border border-zinc-200 bg-zinc-100 p-1 sm:inline-flex dark:border-zinc-800 dark:bg-zinc-900"
                >
                  {ROLES_ORDER.map((role) => {
                    const isSelected = effectiveRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => handleRoleChange(role)}
                        aria-pressed={isSelected}
                        className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                          isSelected
                            ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                            : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                        }`}
                      >
                        {ROLE_META[role].shortLabel}
                      </button>
                    );
                  })}
                </div>
                <Link
                  href="/login"
                  className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children ?? (
            <div className="mx-auto max-w-4xl rounded-2xl border border-dashed border-zinc-300 bg-white p-8 dark:border-zinc-700 dark:bg-zinc-900">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${roleMeta.accentClass}`}
              >
                {roleMeta.label}
              </span>
              <h2 className="mt-3 text-xl font-semibold tracking-tight">
                {roleMeta.label} Layout Ready
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {roleMeta.description}. Sign in to access your NMIET Pune workspace.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
