"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getPlatformLogs,
  getPlatformLogSummary,
  type PlatformLogItem,
  type PlatformLogSummary,
} from "@/services/logs";
import TablePagination from "@/components/admin/TablePagination";
import { formatDateTimeDDMMYYYY } from "@/utils/dateFormat";

type LogTab = "all" | "auth" | "deletions" | "graves" | "users" | "roles";

const TABS: { key: LogTab; label: string }[] = [
  { key: "all", label: "All Activity" },
  { key: "auth", label: "Logins & Auth" },
  { key: "deletions", label: "Deletions" },
  { key: "graves", label: "Graves" },
  { key: "users", label: "Users" },
  { key: "roles", label: "Roles" },
];

const ACTION_BADGE: Record<string, { label: string; cls: string }> = {
  login_success: { label: "Logged In", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  login_failed: { label: "Login Failed", cls: "bg-red-50 text-red-600 border-red-200" },
  created: { label: "Created", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  updated: { label: "Updated", cls: "bg-blue-50 text-blue-700 border-blue-200" },
  erased: { label: "Moved to Trash", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  restored: { label: "Restored", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  deleted: { label: "Deleted", cls: "bg-red-50 text-red-600 border-red-200" },
  permanently_deleted: { label: "Permanently Deleted", cls: "bg-red-100 text-red-700 border-red-300" },
  bulk_imported: { label: "Excel Import", cls: "bg-purple-50 text-purple-700 border-purple-200" },
  exported_csv: { label: "Exported CSV", cls: "bg-gray-100 text-gray-700 border-gray-200" },
};

export default function PlatformLogsPage() {
  const [logs, setLogs] = useState<PlatformLogItem[]>([]);
  const [summary, setSummary] = useState<PlatformLogSummary | null>(null);
  const [activeTab, setActiveTab] = useState<LogTab>("all");

  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLogs = useCallback(
    (
      tab: LogTab,
      targetPage: number,
      targetSize: number,
      q: string,
      from: string,
      to: string
    ) => {
      setLoading(true);
      setError(null);
      getPlatformLogs({
        category: tab === "auth" || tab === "users" || tab === "roles" ? tab : tab === "graves" ? "graves" : undefined,
        deletionsOnly: tab === "deletions",
        search: q || undefined,
        dateFrom: from || undefined,
        dateTo: to || undefined,
        page: targetPage,
        pageSize: targetSize,
      })
        .then((res) => {
          setLogs(res.items);
          setTotal(res.total);
          setTotalPages(res.total_pages);
          setPage(res.page);
        })
        .catch((err) => {
          setError(err instanceof Error ? err.message : "Failed to fetch logs.");
        })
        .finally(() => setLoading(false));
    },
    []
  );

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      loadLogs("all", 1, 20, "", "", "");
      getPlatformLogSummary().then(setSummary).catch(() => {});
    });
    return () => cancelAnimationFrame(frame);
  }, [loadLogs]);

  const handleTabChange = (tab: LogTab) => {
    setActiveTab(tab);
    loadLogs(tab, 1, pageSize, search, dateFrom, dateTo);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadLogs(activeTab, 1, pageSize, search, dateFrom, dateTo);
  };

  const handleClear = () => {
    setSearch("");
    setDateFrom("");
    setDateTo("");
    loadLogs(activeTab, 1, pageSize, "", "", "");
  };

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold text-gray-900">Platform Logs</h1>
          <span className="rounded-full bg-black px-3 py-0.5 text-xs font-semibold text-white">
            {summary?.all ?? total} Total Events
          </span>
        </div>
        <p className="mt-1.5 text-sm text-gray-500">
          Human-readable audit trail of admin logins, record updates, Excel imports, and deletions.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="rounded-2xl border border-gray-200 bg-white p-2 shadow-xs">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-gray-100 p-1">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            const count = summary ? summary[tab.key] : 0;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTabChange(tab.key)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "bg-white text-gray-900 shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    isActive ? "bg-black text-white" : "bg-gray-200/80 text-gray-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs"
      >
        <div className="min-w-60 flex-1">
          <label htmlFor="log-search" className="mb-1 block text-xs font-medium text-gray-600">
            Search Activity / User
          </label>
          <input
            id="log-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user, email, or description..."
            className="h-10 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-black"
          />
        </div>

        <div>
          <label htmlFor="log-from" className="mb-1 block text-xs font-medium text-gray-600">
            From Date
          </label>
          <input
            id="log-from"
            type="date"
            value={dateFrom}
            max={dateTo || undefined}
            onChange={(e) => setDateFrom(e.target.value)}
            className="h-10 rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-black"
          />
        </div>

        <div>
          <label htmlFor="log-to" className="mb-1 block text-xs font-medium text-gray-600">
            To Date
          </label>
          <input
            id="log-to"
            type="date"
            value={dateTo}
            min={dateFrom || undefined}
            onChange={(e) => setDateTo(e.target.value)}
            className="h-10 rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-black"
          />
        </div>

        <button
          type="submit"
          className="h-10 rounded-xl bg-black px-5 text-xs font-semibold text-white transition hover:bg-gray-800"
        >
          Filter
        </button>

        {(search || dateFrom || dateTo) && (
          <button
            type="button"
            onClick={handleClear}
            className="h-10 rounded-xl border border-gray-200 px-4 text-xs font-semibold text-gray-700 transition hover:bg-gray-100"
          >
            Clear
          </button>
        )}
      </form>

      {loading && <p className="text-sm text-gray-500">Loading platform logs...</p>}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-600">
                <tr>
                  <th className="px-4 py-3">When</th>
                  <th className="px-4 py-3">Activity</th>
                  <th className="px-4 py-3">Who</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">IP Address</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                      No logs found.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => {
                    const badge = ACTION_BADGE[log.action] ?? {
                      label: log.action,
                      cls: "bg-gray-100 text-gray-700 border-gray-200",
                    };
                    return (
                      <tr key={log.id} className="border-t border-gray-100">
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-500">
                          {formatDateTimeDDMMYYYY(log.created_at)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs">
                          <div className="font-medium text-gray-900">
                            {log.actor_name ?? "Unknown"}
                          </div>
                          {log.actor_email && (
                            <div className="text-gray-500">{log.actor_email}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-800">{log.message}</td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-500">
                          {log.ip_address ?? "—"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <TablePagination
            page={page}
            pageSize={pageSize}
            total={total}
            totalPages={totalPages}
            onPageChange={(p) => loadLogs(activeTab, p, pageSize, search, dateFrom, dateTo)}
            onPageSizeChange={(s) => {
              setPageSize(s);
              loadLogs(activeTab, 1, s, search, dateFrom, dateTo);
            }}
            itemLabel="logs"
          />
        </>
      )}
    </div>
  );
}
