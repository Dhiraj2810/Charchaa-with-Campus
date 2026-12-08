"use client";

import {
  Building2,
  FileText,
  LayoutDashboard,
  ShieldAlert,
  Users,
} from "lucide-react";
import { SidebarShell } from "./SidebarShell";
import type { SidebarNavItem } from "@/types/roles";

const HOD_NAV_ITEMS: SidebarNavItem[] = [
  { id: "overview", label: "Overview", href: "#", icon: LayoutDashboard },
  { id: "department-pulse", label: "Department Charchaa", href: "#", icon: Building2 },
  { id: "escalations", label: "Escalations", href: "#", icon: ShieldAlert },
  { id: "members", label: "Faculty & Students", href: "#", icon: Users },
  { id: "circulars", label: "Department Circulars", href: "#", icon: FileText },
];

interface HodSidebarProps {
  activeItemId?: string;
  onSelectItem?: (id: string) => void;
  onCloseMobile?: () => void;
}

export function HodSidebar({
  activeItemId = "overview",
  onSelectItem,
  onCloseMobile,
}: HodSidebarProps) {
  return (
    <SidebarShell
      role="hod"
      items={HOD_NAV_ITEMS}
      activeItemId={activeItemId}
      onSelectItem={onSelectItem}
      onCloseMobile={onCloseMobile}
    />
  );
}
