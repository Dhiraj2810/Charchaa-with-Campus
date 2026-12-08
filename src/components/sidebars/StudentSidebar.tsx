"use client";

import {
  Bell,
  BookOpen,
  HelpCircle,
  LayoutDashboard,
  MessageSquare,
} from "lucide-react";
import { SidebarShell } from "./SidebarShell";
import type { SidebarNavItem } from "@/types/roles";

const STUDENT_NAV_ITEMS: SidebarNavItem[] = [
  { id: "overview", label: "Overview", href: "#", icon: LayoutDashboard },
  { id: "campus-feed", label: "Campus Charchaa", href: "#", icon: MessageSquare },
  { id: "ask-faculty", label: "Ask Faculty", href: "#", icon: HelpCircle },
  { id: "courses", label: "My Courses", href: "#", icon: BookOpen },
  { id: "notices", label: "Notices & Events", href: "#", icon: Bell },
];

interface StudentSidebarProps {
  activeItemId?: string;
  onSelectItem?: (id: string) => void;
  onCloseMobile?: () => void;
}

export function StudentSidebar({
  activeItemId = "overview",
  onSelectItem,
  onCloseMobile,
}: StudentSidebarProps) {
  return (
    <SidebarShell
      role="student"
      items={STUDENT_NAV_ITEMS}
      activeItemId={activeItemId}
      onSelectItem={onSelectItem}
      onCloseMobile={onCloseMobile}
    />
  );
}
