"use client";

import { useState, type ReactNode } from "react";
import { Menu } from "lucide-react";
import { StudentSidebar } from "@/components/sidebars/StudentSidebar";
import { FacultySidebar } from "@/components/sidebars/FacultySidebar";
import { HodSidebar } from "@/components/sidebars/HodSidebar";
import { ROLE_META, ROLES_ORDER, type UserRole } from "@/types/roles";

interface RoleLayoutProps {
  initialRole?: UserRole;
  children?: ReactNode;
}

/**
 * Role-based application shell rendering the active role's sidebar
 * (Student, Faculty, or HOD) alongside a responsive top bar and workspace area.
 */
export function RoleLayout({
  initialRole = "student",
  children,
}: RoleLayoutProps) {
  const [activeRole, setActiveRole] = useState<UserRole>(initialRole);
  const [activeNavId, setActiveNavId] = useState<string>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleRoleChange = (role: UserRole) => {
    setActiveRole(role);
    setActiveNavId("overview");
  };

  const renderSidebar = (onCloseMobile?: () => void) => {
    switch (activeRole) {
      case "student":
        return (
          <StudentSidebar
            activeItemId={activeNavId}
            onSelectItem={setActiveNavId}
            onCloseMobile={onCloseMobile}
          />
        );
      case "faculty":
        return (
          <FacultySidebar
            activeItemId={activeNavId}
            onSelectItem={setActiveNavId}
            onCloseMobile={onCloseMobile}
          />
        );
      case "hod":
        return (
          <HodSidebar
            activeItemId={activeNavId}
            onSelectItem={setActiveNavId}
            onCloseMobile={onCloseMobile}
          />
        );
    }
  };

  const roleMeta = ROLE_META[activeRole];

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:shrink-0">{renderSidebar()}</aside>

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
        <header className="flex h-16 items-center justify-between gap-4 border-b border-zinc-200 bg-white px-4 sm:px-6 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-md p-2 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 lg:hidden dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-semibold tracking-tight sm:text-lg">
                Charchaa with Campus
              </h1>
              <p className="hidden text-xs text-zinc-500 sm:block dark:text-zinc-400">
                {roleMeta.label} Workspace
              </p>
            </div>
          </div>

          {/* Role switcher for previewing Student / Faculty / HOD sidebars */}
          <div
            role="group"
            aria-label="Switch role sidebar"
            className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900"
          >
            {ROLES_ORDER.map((role) => {
              const isSelected = activeRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleChange(role)}
                  aria-pressed={isSelected}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors sm:text-sm ${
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
        </header>

        <main className="flex-1 p-6">
          {children ?? (
            <div className="mx-auto max-w-4xl rounded-xl border border-dashed border-zinc-300 bg-white p-8 dark:border-zinc-700 dark:bg-zinc-950">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${roleMeta.accentClass}`}
              >
                {roleMeta.label}
              </span>
              <h2 className="mt-3 text-xl font-semibold tracking-tight">
                {roleMeta.label} Layout Ready
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {roleMeta.description}. Section selected:{" "}
                <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
                  {activeNavId}
                </span>
                .
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
