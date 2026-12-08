"use client";

import {
  Bell,
  BookOpenCheck,
  CalendarDays,
  LayoutDashboard,
  Sparkles,
  UserCircle,
  Users,
} from "lucide-react";
import { SidebarShell } from "./SidebarShell";
import type { SidebarNavItem } from "@/types/roles";

const FACULTY_NAV_ITEMS: SidebarNavItem[] = [
  { id: "overview", label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { id: "workload", label: "Semester Subject Form", href: "/faculty/workload", icon: BookOpenCheck },
  { id: "timetable", label: "My Timetable", href: "/timetable", icon: CalendarDays },
  { id: "events", label: "On-Campus Events", href: "/events", icon: Sparkles },
  { id: "directory", label: "Faculty Directory", href: "/directory", icon: Users },
  { id: "notifications", label: "Notifications", href: "/notifications", icon: Bell },
  { id: "profile", label: "My Profile", href: "/profile", icon: UserCircle },
];

interface FacultySidebarProps {
  activeItemId?: string;
  onSelectItem?: (id: string) => void;
  onCloseMobile?: () => void;
  userName?: string;
  unreadNotifications?: number;
  showSignOut?: boolean;
}

export function FacultySidebar({
  activeItemId = "overview",
  onSelectItem,
  onCloseMobile,
  userName,
  unreadNotifications,
  showSignOut,
}: FacultySidebarProps) {
  return (
    <SidebarShell
      role="faculty"
      items={FACULTY_NAV_ITEMS}
      activeItemId={activeItemId}
      onSelectItem={onSelectItem}
      onCloseMobile={onCloseMobile}
      userName={userName}
      unreadNotifications={unreadNotifications}
      showSignOut={showSignOut}
    />
  );
}
