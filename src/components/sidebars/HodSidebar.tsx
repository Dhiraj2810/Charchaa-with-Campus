"use client";

import {
  Award,
  Bell,
  CalendarRange,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { SidebarShell } from "./SidebarShell";
import type { SidebarNavItem } from "@/types/roles";

const HOD_NAV_ITEMS: SidebarNavItem[] = [
  { id: "overview", label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { id: "timetable", label: "Timetable Generator", href: "/hod/timetable", icon: CalendarRange },
  { id: "approvals", label: "Staff Approvals", href: "/hod/approvals", icon: UserCheck },
  { id: "event-leads", label: "Event Lead Quorum", href: "/hod/event-leads", icon: Award },
  { id: "events", label: "Events Hub", href: "/events", icon: Sparkles },
  { id: "config", label: "Permissions & Config", href: "/hod/config", icon: Settings },
  { id: "directory", label: "Faculty Directory", href: "/directory", icon: Users },
  { id: "notifications", label: "Notifications", href: "/notifications", icon: Bell },
  { id: "profile", label: "My Profile", href: "/profile", icon: ShieldCheck },
];

interface HodSidebarProps {
  activeItemId?: string;
  onSelectItem?: (id: string) => void;
  onCloseMobile?: () => void;
  userName?: string;
  unreadNotifications?: number;
  showSignOut?: boolean;
}

export function HodSidebar({
  activeItemId = "overview",
  onSelectItem,
  onCloseMobile,
  userName,
  unreadNotifications,
  showSignOut,
}: HodSidebarProps) {
  return (
    <SidebarShell
      role="hod"
      items={HOD_NAV_ITEMS}
      activeItemId={activeItemId}
      onSelectItem={onSelectItem}
      onCloseMobile={onCloseMobile}
      userName={userName}
      unreadNotifications={unreadNotifications}
      showSignOut={showSignOut}
    />
  );
}
