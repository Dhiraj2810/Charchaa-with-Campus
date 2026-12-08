"use client";

import {
  BookMarked,
  Inbox,
  LayoutDashboard,
  Megaphone,
  MessageSquareText,
} from "lucide-react";
import { SidebarShell } from "./SidebarShell";
import type { SidebarNavItem } from "@/types/roles";

const FACULTY_NAV_ITEMS: SidebarNavItem[] = [
  { id: "overview", label: "Overview", href: "#", icon: LayoutDashboard },
  { id: "class-charchaa", label: "Class Charchaa", href: "#", icon: MessageSquareText },
  { id: "student-queries", label: "Student Queries", href: "#", icon: Inbox },
  { id: "subjects", label: "Assigned Subjects", href: "#", icon: BookMarked },
  { id: "announcements", label: "Announcements", href: "#", icon: Megaphone },
];

interface FacultySidebarProps {
  activeItemId?: string;
  onSelectItem?: (id: string) => void;
  onCloseMobile?: () => void;
}

export function FacultySidebar({
  activeItemId = "overview",
  onSelectItem,
  onCloseMobile,
}: FacultySidebarProps) {
  return (
    <SidebarShell
      role="faculty"
      items={FACULTY_NAV_ITEMS}
      activeItemId={activeItemId}
      onSelectItem={onSelectItem}
      onCloseMobile={onCloseMobile}
    />
  );
}
