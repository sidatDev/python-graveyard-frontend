"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";

interface Crumb {
  label: string;
  href?: string;
}

const SECTION_LABELS: Record<string, string> = {
  graves: "Grave Management",
  users: "User Management",
  roles: "Role Management",
  logs: "Platform Logs Management",
};

const LEAF_LABELS: Record<string, Record<string, string>> = {
  graves: {
    view: "View Graves",
    add: "Add Grave",
    import: "Import Excel (Diff View)",
    "public-reservations": "Public Reservation Data",
    deleted: "Deleted Graves",
    details: "Grave Details",
    edit: "Edit Grave",
  },
  users: {
    view: "View Users",
    add: "Add User",
    deleted: "Deleted Users",
    edit: "Edit User",
  },
  roles: {
    view: "View Roles",
    add: "Add Role",
    deleted: "Deleted Roles",
    details: "Role Details",
    edit: "Edit Role",
  },
  logs: {
    view: "View Logs",
  },
};

function buildCrumbs(pathname: string): Crumb[] {
  const isSuperAdmin = pathname.startsWith("/admin/super-admin");
  const basePath = isSuperAdmin ? "/admin/super-admin" : "/admin/dashboard";
  const dashboardHref = isSuperAdmin ? "/admin/super-admin/dashboard" : "/admin/dashboard";

  const relative = pathname.slice(basePath.length).replace(/^\/+/, "");
  const segments = relative ? relative.split("/") : [];

  if (segments.length === 0 || segments[0] === "dashboard") {
    return [{ label: "Dashboard" }];
  }

  const crumbs: Crumb[] = [{ label: "Dashboard", href: dashboardHref }];
  const section = segments[0];
  const sectionLabel = SECTION_LABELS[section];

  if (!sectionLabel) {
    crumbs.push({ label: section });
    return crumbs;
  }

  const action = segments[1];
  if (!action) {
    crumbs.push({ label: sectionLabel });
    return crumbs;
  }

  crumbs.push({ label: sectionLabel, href: `${basePath}/${section}/view` });
  const leafLabel = LEAF_LABELS[section]?.[action] ?? action;
  crumbs.push({ label: leafLabel });

  return crumbs;
}

export default function AdminBreadcrumb() {
  const pathname = usePathname();
  const crumbs = buildCrumbs(pathname);

  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
      {crumbs.map((crumb, idx) => {
        const isFirst = idx === 0;
        const isLast = idx === crumbs.length - 1;

        return (
          <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-gray-400" />}
            {crumb.href && !isLast ? (
              <Link
                href={crumb.href}
                className="inline-flex items-center gap-1 text-gray-500 transition hover:text-gray-900"
              >
                {isFirst && <Home className="h-3.5 w-3.5" />}
                <span>{crumb.label}</span>
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold text-gray-900">
                {isFirst && <Home className="h-3.5 w-3.5" />}
                <span>{crumb.label}</span>
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
