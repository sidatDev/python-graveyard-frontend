"use client";

import { useState } from "react";
import type {
  GraveImportDiffItem,
  GraveImportDiffResponse,
  GraveImportDiffStatus,
} from "@/services/graves";
import { formatDateDDMMYYYY } from "@/utils/dateFormat";

export type DiffFilterTab = "all" | GraveImportDiffStatus;

interface GraveDiffTableProps {
  diff: GraveImportDiffResponse;
  selectedRows: ReadonlySet<number>;
  onToggleRow: (rowNumber: number) => void;
  onToggleAllVisible: (rowNumbers: number[], select: boolean) => void;
}

const STATUS_BADGE: Record<GraveImportDiffStatus, { label: string; cls: string }> = {
  new: { label: "New", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  conflict: { label: "Conflict", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  duplicate: { label: "Already Exist", cls: "bg-red-50 text-red-600 border-red-200" },
  invalid: { label: "Invalid", cls: "bg-red-100 text-red-700 border-red-300" },
};

const TABS: { key: DiffFilterTab; label: string }[] = [
  { key: "all", label: "All Rows" },
  { key: "new", label: "New" },
  { key: "conflict", label: "Conflicts" },
  { key: "duplicate", label: "Duplicates" },
  { key: "invalid", label: "Invalid" },
];

function isSelectable(item: GraveImportDiffItem): boolean {
  return item.status === "new" || item.status === "conflict";
}

export default function GraveDiffTable({
  diff,
  selectedRows,
  onToggleRow,
  onToggleAllVisible,
}: GraveDiffTableProps) {
  const [activeTab, setActiveTab] = useState<DiffFilterTab>("all");

  const visibleRows =
    activeTab === "all" ? diff.rows : diff.rows.filter((r) => r.status === activeTab);
  const selectableVisible = visibleRows.filter(isSelectable).map((r) => r.row_number);
  const allVisibleSelected =
    selectableVisible.length > 0 && selectableVisible.every((n) => selectedRows.has(n));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-2 shadow-xs">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-gray-100 p-1">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            const count =
              tab.key === "all" ? diff.summary.total : diff.summary[tab.key];

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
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

        <span className="px-2 text-xs text-gray-500">
          <strong className="font-semibold text-gray-900">{selectedRows.size}</strong> row
          {selectedRows.size !== 1 ? "s" : ""} selected for import
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-600">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  disabled={selectableVisible.length === 0}
                  onChange={(e) => onToggleAllVisible(selectableVisible, e.target.checked)}
                  aria-label="Select all importable rows"
                  className="h-4 w-4 rounded border-gray-300 accent-black"
                />
              </th>
              <th className="px-4 py-3">Row #</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Excel Data</th>
              <th className="px-4 py-3">Existing Database Match / Diff</th>
              <th className="px-4 py-3">Reason</th>
            </tr>
          </thead>

          <tbody>
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                  No rows in this category.
                </td>
              </tr>
            ) : (
              visibleRows.map((item) => {
                const badge = STATUS_BADGE[item.status];
                const selectable = isSelectable(item);
                const checked = selectedRows.has(item.row_number);
                const ex = item.excel_row;
                const db = item.existing_row;

                return (
                  <tr
                    key={item.row_number}
                    className={`border-t border-gray-100 align-top ${
                      checked ? "bg-gray-50/50" : ""
                    }`}
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!selectable}
                        onChange={() => onToggleRow(item.row_number)}
                        aria-label={`Select Excel row ${item.row_number}`}
                        className="h-4 w-4 rounded border-gray-300 accent-black disabled:cursor-not-allowed disabled:opacity-40"
                      />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">
                      {item.row_number}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-800">
                      <div className="font-semibold text-gray-900">
                        {ex.deceased_name || <span className="italic text-red-500">(missing name)</span>}
                        {ex.deceased_surname ? ` (${ex.deceased_surname})` : ""}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-gray-500">
                        <span>Grave ID: {ex.grave_id ?? "—"}</span>
                        <span>Old ID: {ex.old_grave_id ?? "—"}</span>
                        <span>Buried: {formatDateDDMMYYYY(ex.date_buried)}</span>
                        <span>ID#: {ex.identification_number ?? "—"}</span>
                        <span>Village: {ex.native_place ?? "—"}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {db ? (
                        <div>
                          <div className="font-semibold text-gray-900">
                            {db.deceased_name}
                            {db.deceased_surname ? ` (${db.deceased_surname})` : ""}
                          </div>
                          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-gray-500">
                            <span>Grave ID: {db.grave_id ?? "—"}</span>
                            <span>Old ID: {db.old_grave_id ?? "—"}</span>
                            <span>Buried: {formatDateDDMMYYYY(db.date_buried)}</span>
                            <span>ID#: {db.identification_number ?? "—"}</span>
                            <span>Village: {db.native_place ?? "—"}</span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {item.reason ?? "Ready to insert"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
