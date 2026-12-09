"use client";

import Link from "next/link";
import {
  Database,
  FileSpreadsheet,
  MapPin,
  Plus,
  Shield,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import type { DashboardStatsResponse } from "@/services/graves";
import { formatDateDDMMYYYY } from "@/utils/dateFormat";

interface DashboardOverviewProps {
  stats: DashboardStatsResponse;
}

function pct(part: number, total: number): number {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

export default function DashboardOverview({ stats }: DashboardOverviewProps) {
  const maxYearCount = Math.max(...stats.burials_by_year.map((y) => y.count), 1);
  const maxPlaceCount = Math.max(...stats.top_native_places.map((p) => p.count), 1);

  const kpiCards = [
    {
      label: "Total Graves",
      value: stats.total_graves.toLocaleString(),
      sub: `${stats.with_grave_id} assigned ID · ${stats.without_grave_id.toLocaleString()} unassigned`,
      icon: Database,
    },
    {
      label: "Gender Breakdown",
      value: `${stats.male_graves.toLocaleString()} M / ${stats.female_graves.toLocaleString()} F`,
      sub: `${stats.unknown_gender_graves} unspecified`,
      icon: Users,
    },
    {
      label: "Admin Users & Roles",
      value: `${stats.total_users} Users`,
      sub: `${stats.active_users} active · ${stats.total_roles} role${stats.total_roles !== 1 ? "s" : ""}`,
      icon: Shield,
    },
    {
      label: "Informers & Trash",
      value: `${stats.total_informers} Informers`,
      sub: `${stats.deleted_graves} in Deleted Graves`,
      icon: Trash2,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-xs">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Live overview of burial records, demographics, locations, and admin activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/super-admin/graves/view"
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-black px-4 text-xs font-semibold text-white transition hover:bg-gray-800"
          >
            <Database className="h-3.5 w-3.5" />
            <span>View Graves</span>
          </Link>
          <Link
            href="/admin/super-admin/graves/add"
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Grave</span>
          </Link>
          <Link
            href="/admin/super-admin/graves/import"
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Import Excel</span>
          </Link>
          <Link
            href="/admin/super-admin/users/view"
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>Users</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  {card.label}
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gray-100 text-gray-700">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">{card.value}</p>
              <p className="mt-1 text-xs text-gray-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Burials by Year */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">Burials by Year (Recent 10 Years)</h2>
            <span className="text-xs text-gray-500">Based on `date_buried`</span>
          </div>

          {stats.burials_by_year.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">No burial date records yet.</p>
          ) : (
            <div className="flex h-52 items-end gap-2.5 pt-4">
              {stats.burials_by_year.map((item) => {
                const heightPct = Math.max(8, Math.round((item.count / maxYearCount) * 100));
                return (
                  <div
                    key={item.year}
                    className="flex flex-1 flex-col items-center gap-1.5"
                  >
                    <span className="text-[11px] font-semibold text-gray-700">{item.count}</span>
                    <div className="flex h-36 w-full items-end rounded-lg bg-gray-100 p-1">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className="w-full rounded-md bg-black transition-all"
                        title={`${item.year}: ${item.count} burials`}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-gray-500">{item.year}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Native Places + Gender Share */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-700" />
              <h2 className="text-base font-bold text-gray-900">Top Native Places</h2>
            </div>

            {stats.top_native_places.length === 0 ? (
              <p className="text-sm text-gray-400">No native place data.</p>
            ) : (
              <div className="space-y-3">
                {stats.top_native_places.map((place) => {
                  const widthPct = Math.max(6, Math.round((place.count / maxPlaceCount) * 100));
                  return (
                    <div key={place.native_place}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="font-medium text-gray-800">{place.native_place}</span>
                        <span className="font-semibold text-gray-600">{place.count}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                        <div
                          style={{ width: `${widthPct}%` }}
                          className="h-full rounded-full bg-black"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
            <h2 className="mb-3 text-base font-bold text-gray-900">Gender Distribution</h2>
            <div className="space-y-2.5 text-xs">
              {[
                { label: "Male", count: stats.male_graves, bar: "bg-black" },
                { label: "Female", count: stats.female_graves, bar: "bg-gray-600" },
                { label: "Unspecified", count: stats.unknown_gender_graves, bar: "bg-gray-300" },
              ].map((row) => {
                const p = pct(row.count, stats.total_graves);
                return (
                  <div key={row.label}>
                    <div className="mb-1 flex justify-between">
                      <span className="font-medium text-gray-700">{row.label}</span>
                      <span className="text-gray-500">
                        {row.count.toLocaleString()} ({p}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                      <div style={{ width: `${p}%` }} className={`h-full rounded-full ${row.bar}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Graves */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">Recently Added Graves</h2>
          <Link
            href="/admin/super-admin/graves/view"
            className="text-xs font-semibold text-gray-700 hover:text-black hover:underline"
          >
            View all →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full whitespace-nowrap text-sm">
            <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-600">
              <tr>
                <th className="px-4 py-2.5">Deceased Name</th>
                <th className="px-4 py-2.5">Surname</th>
                <th className="px-4 py-2.5">Gender</th>
                <th className="px-4 py-2.5">Date Buried</th>
                <th className="px-4 py-2.5">Native Place</th>
                <th className="px-4 py-2.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent_graves.map((g) => (
                <tr key={g.id} className="border-t border-gray-100">
                  <td className="px-4 py-2.5 font-medium text-gray-900">{g.deceased_name}</td>
                  <td className="px-4 py-2.5 text-gray-600">{g.deceased_surname ?? "—"}</td>
                  <td className="px-4 py-2.5 text-gray-600">{g.gender ?? "—"}</td>
                  <td className="px-4 py-2.5 text-gray-600">{formatDateDDMMYYYY(g.date_buried)}</td>
                  <td className="px-4 py-2.5 text-gray-600">{g.native_place ?? "—"}</td>
                  <td className="px-4 py-2.5 text-right">
                    <Link
                      href={`/admin/super-admin/graves/details/${g.id}`}
                      className="rounded-lg bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
