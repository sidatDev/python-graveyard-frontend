// components\admin\sidebar.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Shield, ChevronDown, ScrollText } from "lucide-react";
import ResizableSidebar from "@/components/admin/ResizableSidebar";

interface SubMenuItem {
  label: string;
  href?: string;
  children?: { label: string; href: string }[];
}

interface MenuItem {
  label: string;
  href?: string;
  icon: typeof LayoutDashboard;
  subItems?: SubMenuItem[];
}

const menuItems: MenuItem[] = [
  {
    label: "Dashboard",
    href: "/admin/super-admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Grave Management",
    icon: Users,
    subItems: [
      { label: "View Graves", href: "/admin/super-admin/graves/view" },
      {
        label: "Add Grave",
        children: [
          { label: "Add Grave", href: "/admin/super-admin/graves/add" },
          { label: "Import Excel", href: "/admin/super-admin/graves/import" },
        ],
      },
      { label: "Public Reservation Data", href: "/admin/super-admin/graves/public-reservations" },
      { label: "Deleted Graves", href: "/admin/super-admin/graves/deleted" },
    ],
  },
  {
    label: "Role Management",
    icon: Shield,
    subItems: [
      { label: "View Roles", href: "/admin/super-admin/roles/view" },
      { label: "Add Role", href: "/admin/super-admin/roles/add" },
      { label: "Deleted Roles", href: "/admin/super-admin/roles/deleted" },
    ],
  },
  {
    label: "User Management",
    icon: Users,
    subItems: [
      { label: "View Users", href: "/admin/super-admin/users/view" },
      { label: "Add User", href: "/admin/super-admin/users/add" },
      { label: "Deleted Users", href: "/admin/super-admin/users/deleted" },
    ],
  },
  {
    label: "Platform Logs Management",
    icon: ScrollText,
    subItems: [{ label: "View Logs", href: "/admin/super-admin/logs/view" }],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<string | null>("User Management");
  const [openSubMenu, setOpenSubMenu] = useState<string | null>(null);

  const toggleMenu = (label: string) => {
    setOpenMenu((prev) => (prev === label ? null : label));
  };

  const toggleSubMenu = (href: string) => {
    setOpenSubMenu((prev) => (prev === href ? null : href));
  };

  return (
    <ResizableSidebar title="Super Admin Panel">
        {menuItems.map((item) => {
          const Icon = item.icon;

          if (!item.subItems) {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href!}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-black text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          }

          const isOpen = openMenu === item.label;

          return (
            <div key={item.label}>
              <button
                type="button"
                onClick={() => toggleMenu(item.label)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} />
                  {item.label}
                </span>
                <ChevronDown
                  size={16}
                  className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isOpen && (
                <div className="mt-1 space-y-1 pl-11">
                  {item.subItems.map((sub) => {
                    const hasChildren = Boolean(sub.children?.length);
                    const isChildActive = sub.children?.some((c) => pathname === c.href) ?? false;
                    const isSubOpen = openSubMenu === sub.label || isChildActive;

                    if (hasChildren && !sub.href) {
                      return (
                        <div key={sub.label}>
                          <button
                            type="button"
                            onClick={() => toggleSubMenu(sub.label)}
                            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-100"
                          >
                            <span>{sub.label}</span>
                            <ChevronDown
                              size={14}
                              className={`transition-transform ${isSubOpen ? "rotate-180" : ""}`}
                            />
                          </button>

                          {isSubOpen && (
                            <div className="ml-4 mt-1 space-y-1 border-l border-gray-200 pl-3">
                              {sub.children!.map((child) => {
                                const childActive = pathname === child.href;
                                return (
                                  <Link
                                    key={child.href}
                                    href={child.href}
                                    className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs transition ${
                                      childActive
                                        ? "bg-black text-white"
                                        : "text-gray-600 hover:bg-gray-100"
                                    }`}
                                  >
                                    <span className="h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
                                    <span>{child.label}</span>
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    }

                    const isActive = pathname === sub.href;
                    return (
                      <Link
                        key={sub.href}
                        href={sub.href!}
                        className={`flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition ${
                          isActive
                            ? "bg-black text-white"
                            : "text-gray-600 hover:bg-gray-100"
                        }`}
                      >
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
                        <span>{sub.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
    </ResizableSidebar>
  );
}