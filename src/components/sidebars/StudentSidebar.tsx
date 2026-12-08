"use client";

import {
  Bell,
  Briefcase,
  CalendarDays,
  Compass,
  LayoutDashboard,
  Sparkles,
  UserCircle,
  Users,
} from "lucide-react";
import { SidebarShell } from "./SidebarShell";
import type { SidebarNavItem } from "@/types/roles";

const STUDENT_NAV_ITEMS: SidebarNavItem[] = [
  { id: "overview", label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { id: "timetable", label: "Timetable", href: "/timetable", icon: CalendarDays },
  { id: "events", label: "Events Hub", href: "/events", icon: Sparkles },
  { id: "opportunities", label: "AI Jobs & Internships", href: "/opportunities", icon: Briefcase },
  { id: "roadmaps", label: "Career Roadmaps", href: "/roadmaps", icon: Compass },
  { id: "directory", label: "Faculty Directory", href: "/directory", icon: Users },
  { id: "notifications", label: "Notifications", href: "/notifications", icon: Bell },
  { id: "profile", label: "My Profile & Skills", href: "/profile", icon: UserCircle },
];

interface StudentSidebarProps {
  activeItemId?: string;
  onSelectItem?: (id: string) => void;
  onCloseMobile?: () => void;
  userName?: string;
  unreadNotifications?: number;
  showSignOut?: boolean;
}

export function StudentSidebar({
  activeItemId = "overview",
  onSelectItem,
  onCloseMobile,
  userName,
  unreadNotifications,
  showSignOut,
}: StudentSidebarProps) {
  return (
    <SidebarShell
      role="student"
      items={STUDENT_NAV_ITEMS}
      activeItemId={activeItemId}
      onSelectItem={onSelectItem}
      onCloseMobile={onCloseMobile}
      userName={userName}
      unreadNotifications={unreadNotifications}
      showSignOut={showSignOut}
    />
  );
}
