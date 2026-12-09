"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download } from "lucide-react";
import type { GraveSummaryCounts } from "@/services/graves";

export type GraveFilterTab = "all" | "male" | "female" | "with_grave_id" | "without_grave_id";
export type ExportCsvMode = "all" | "filtered";

interface GravePageHeaderProps {
  summary: GraveSummaryCounts | null;
  fallbackTotal: number;
  activeTab: GraveFilterTab;
  onTabChange: (tab: GraveFilterTab) => void;
  onExportCsv: (mode: ExportCsvMode) => void;
  exporting?: boolean;
}

const TABS: { key: GraveFilterTab; label: string }[] = [
  { key: "all", label: "All Graves" },
  { key: "male", label: "Male" },
  { key: "female", label: "Female" },
  { key: "with_grave_id", label: "With Grave ID" },
  { key: "without_grave_id", label: "Without Grave ID" },
];

export default function GravePageHeader({
  summary,
  fallbackTotal,
  activeTab,
  onTabChange,
  onExportCsv,
  exporting = false,
}: GravePageHeaderProps) {
  const totalCount = summary?.all ?? fallbackTotal;
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!exportMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExportMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [exportMenuOpen]);

  const handleSelectExport = (mode: ExportCsvMode) => {
    setExportMenuOpen(false);
    onExportCsv(mode);
  };

  return (
    <div className="mb-5">
      {/* Header Card */}
      <div className="mb-3 rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold text-gray-900">Graves</h1>
          <span className="rounded-full bg-black px-3 py-0.5 text-xs font-semibold text-white">
            {totalCount} Total Graves
          </span>
        </div>
        <p className="mt-1.5 text-sm text-gray-500">
          Burial records across grave assignments, deceased details, and informer information.
        </p>
      </div>

      {/* Filter Tabs Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-2 shadow-xs">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-gray-100 p-1">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            const count = summary ? summary[tab.key] : tab.key === "all" ? fallbackTotal : 0;

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onTabChange(tab.key)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "bg-white text-gray-900 shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    isActive
                      ? "bg-black text-white"
                      : "bg-gray-200/80 text-gray-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div ref={exportMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setExportMenuOpen((prev) => !prev)}
            disabled={exporting}
            aria-expanded={exportMenuOpen}
            aria-haspopup="menu"
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-black px-4 text-xs font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{exporting ? "Exporting..." : "Export CSV"}</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          {exportMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full z-20 mt-1.5 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => handleSelectExport("all")}
                className="block w-full px-3.5 py-2 text-left text-xs font-medium text-gray-700 transition hover:bg-gray-100"
              >
                Download all data
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => handleSelectExport("filtered")}
                className="block w-full px-3.5 py-2 text-left text-xs font-medium text-gray-700 transition hover:bg-gray-100"
              >
                Download filtered data
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
