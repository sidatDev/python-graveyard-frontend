"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  searchGravesWithInformers,
  getGraveSummaryCounts,
  exportGravesCsv,
  eraseGrave,
  type GraveWithInformerData,
  type GraveMultiSearchFilters,
  type GraveSummaryCounts,
} from "@/services/graves";
import { useModulePermissions } from "@/hooks/usePermissions";
import TablePagination from "@/components/admin/TablePagination";
import RowActionsMenu, { type RowActionItem } from "@/components/admin/RowActionsMenu";
import GraveMultiSearchBar from "@/components/admin/GraveMultiSearchBar";
import GravePageHeader, {
  type ExportCsvMode,
  type GraveFilterTab,
} from "@/components/admin/GravePageHeader";
import ColumnVisibilityDropdown, {
  type ColumnOption,
} from "@/components/admin/ColumnVisibilityDropdown";
import { formatDateDDMMYYYY, formatDateTimeDDMMYYYY } from "@/utils/dateFormat";

const DEFAULT_PAGE_SIZE = 10;

type OptionalColumnKey =
  | "grave_id"
  | "date_of_death"
  | "native_place"
  | "relationship_with_deceased";

const OPTIONAL_COLUMNS: readonly ColumnOption<OptionalColumnKey>[] = [
  { key: "grave_id", label: "Grave ID" },
  { key: "date_of_death", label: "Deceased Date of Death" },
  { key: "native_place", label: "Deceased Native Place" },
  { key: "relationship_with_deceased", label: "Informer Relationship" },
];

export default function ViewGravesPage() {
  const router = useRouter();
  const { permissions, loading: permissionsLoading } = useModulePermissions("graves");

  const [graves, setGraves] = useState<GraveWithInformerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [erasingId, setErasingId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [visibleOptionalColumns, setVisibleOptionalColumns] = useState<Set<OptionalColumnKey>>(
    () => new Set()
  );

  const toggleOptionalColumn = (key: OptionalColumnKey) => {
    setVisibleOptionalColumns((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const [appliedFilters, setAppliedFilters] = useState<GraveMultiSearchFilters | null>(null);
  const [activeTab, setActiveTab] = useState<GraveFilterTab>("all");
  const [summary, setSummary] = useState<GraveSummaryCounts | null>(null);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);

  const refreshSummary = useCallback(() => {
    getGraveSummaryCounts()
      .then(setSummary)
      .catch(() => {
        // Non-blocking: header falls back to current total if summary fails
      });
  }, []);

  const mergeTabFilter = useCallback(
    (base: GraveMultiSearchFilters | null, tab: GraveFilterTab): GraveMultiSearchFilters | null => {
      const next: GraveMultiSearchFilters = { ...(base ?? {}) };
      delete next.has_grave_id;
      if (tab === "male" || tab === "female") {
        next.gender = tab;
      } else if (tab === "with_grave_id") {
        next.has_grave_id = true;
      } else if (tab === "without_grave_id") {
        next.has_grave_id = false;
      }
      return Object.keys(next).length > 0 ? next : null;
    },
    []
  );

  const fetchPage = useCallback(
    (targetPage: number, filters: GraveMultiSearchFilters | null, targetPageSize: number) => {
      setLoading(true);
      setError(null);
      searchGravesWithInformers({
        filters: filters ?? undefined,
        page: targetPage,
        pageSize: targetPageSize,
      })
        .then((res) => {
          setGraves(res.items);
          setTotal(res.total);
          setTotalPages(res.total_pages);
          setPage(res.page);
        })
        .catch((err) => {
          setError(err instanceof Error ? err.message : "Something went wrong.");
        })
        .finally(() => setLoading(false));
    },
    []
  );

  // Load page 1, unfiltered, as soon as the page mounts.
  useEffect(() => {
    fetchPage(1, null, DEFAULT_PAGE_SIZE);
    refreshSummary();
  }, [fetchPage, refreshSummary]);

  const handleErase = async (id: string, deceasedName: string) => {
    const confirmed = window.confirm(
      `Erase grave record for "${deceasedName}"? It will be moved to Deleted Graves, where it can be restored or permanently deleted later.`
    );
    if (!confirmed) return;

    setErasingId(id);
    setError(null);

    try {
      await eraseGrave(id);
      // Re-fetch the current page rather than filtering locally, so the
      // totals/pagination stay accurate. If that was the last row on a
      // page beyond the first, step back a page instead of showing empty.
      const isLastRowOnPage = graves.length === 1 && page > 1;
      fetchPage(isLastRowOnPage ? page - 1 : page, mergeTabFilter(appliedFilters, activeTab), pageSize);
      refreshSummary();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to erase grave.");
    } finally {
      setErasingId(null);
    }
  };

  const handleSearch = (filters: GraveMultiSearchFilters) => {
    setAppliedFilters(filters);
    fetchPage(1, mergeTabFilter(filters, activeTab), pageSize);
  };

  const handleClear = () => {
    setAppliedFilters(null);
    fetchPage(1, mergeTabFilter(null, activeTab), pageSize);
  };

  const handleTabChange = (tab: GraveFilterTab) => {
    setActiveTab(tab);
    const base = { ...(appliedFilters ?? {}) };
    if (tab !== "male" && tab !== "female" && (activeTab === "male" || activeTab === "female")) {
      delete base.gender;
    }
    const cleanBase = Object.keys(base).length > 0 ? base : null;
    setAppliedFilters(cleanBase);
    fetchPage(1, mergeTabFilter(cleanBase, tab), pageSize);
  };

  const goToPage = (targetPage: number) => {
    if (targetPage < 1 || targetPage > totalPages) return;
    fetchPage(targetPage, mergeTabFilter(appliedFilters, activeTab), pageSize);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    fetchPage(1, mergeTabFilter(appliedFilters, activeTab), newSize);
  };

  const handleExportCsv = async (mode: ExportCsvMode) => {
    setExporting(true);
    setError(null);
    try {
      const filters = mode === "all" ? undefined : mergeTabFilter(appliedFilters, activeTab) ?? undefined;
      await exportGravesCsv(filters);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to export CSV.");
    } finally {
      setExporting(false);
    }
  };

  const hasAppliedFilters = Boolean(
    appliedFilters &&
      Object.values(appliedFilters).some((v) =>
        typeof v === "boolean" ? true : Boolean(v && v.trim())
      )
  );

  return (
    <div>
      <GravePageHeader
        summary={summary}
        fallbackTotal={total}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onExportCsv={handleExportCsv}
        exporting={exporting}
      />

      <GraveMultiSearchBar
        onSearch={handleSearch}
        onClear={handleClear}
        hasAppliedFilters={hasAppliedFilters}
      />

      {loading && <p className="mt-6 text-sm text-gray-500">Loading graves...</p>}

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-xl ml-2 font-bold text-gray-900">Grave Data</h2>
            <ColumnVisibilityDropdown
              options={OPTIONAL_COLUMNS}
              selected={visibleOptionalColumns}
              onToggle={toggleOptionalColumn}
              onReset={() => setVisibleOptionalColumns(new Set())}
            />
          </div>

          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="min-w-full whitespace-nowrap text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {visibleOptionalColumns.has("grave_id") && (
                    <th className="px-4 py-3 text-left font-medium">Grave ID</th>
                  )}
                  <th className="px-4 py-3 text-left font-medium">Old Grave ID</th>
                  <th className="px-4 py-3 text-left font-medium">Deceased Name</th>
                  <th className="px-4 py-3 text-left font-medium">Surname</th>
                  <th className="px-4 py-3 text-left font-medium">Zone</th>
                  {visibleOptionalColumns.has("date_of_death") && (
                    <th className="px-4 py-3 text-left font-medium">Deceased Date of Death</th>
                  )}
                  <th className="px-4 py-3 text-left font-medium">Date Buried</th>
                  <th className="px-4 py-3 text-left font-medium">Deceased Gender</th>
                  {visibleOptionalColumns.has("native_place") && (
                    <th className="px-4 py-3 text-left font-medium">Deceased Native Place</th>
                  )}
                  <th className="px-4 py-3 text-left font-medium">Record Created At</th>
                  <th className="px-4 py-3 text-left font-medium">Informer Name</th>
                  {visibleOptionalColumns.has("relationship_with_deceased") && (
                    <th className="px-4 py-3 text-left font-medium">Informer Relationship</th>
                  )}
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>

              <tbody>
                {graves.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9 + visibleOptionalColumns.size}
                      className="px-4 py-6 text-center text-gray-500"
                    >
                      {hasAppliedFilters ? "No matching graves found." : "No graves found."}
                    </td>
                  </tr>
                ) : (
                  graves.map((grave) => (
                    <tr key={grave.id} className="border-t border-gray-100">
                      {visibleOptionalColumns.has("grave_id") && (
                        <td className="px-4 py-3">{grave.grave_id ?? "—"}</td>
                      )}
                      <td className="px-4 py-3">{grave.old_grave_id ?? "—"}</td>
                      <td className="px-4 py-3">{grave.deceased_name}</td>
                      <td className="px-4 py-3">{grave.deceased_surname ?? "—"}</td>
                      <td className="px-4 py-3">{grave.zone_id ?? "—"}</td>
                      {visibleOptionalColumns.has("date_of_death") && (
                        <td className="px-4 py-3">{formatDateDDMMYYYY(grave.date_of_death)}</td>
                      )}
                      <td className="px-4 py-3">{formatDateDDMMYYYY(grave.date_buried)}</td>
                      <td className="px-4 py-3">{grave.gender ?? "—"}</td>
                      {visibleOptionalColumns.has("native_place") && (
                        <td className="px-4 py-3">{grave.native_place ?? "—"}</td>
                      )}
                      <td className="px-4 py-3 text-gray-500">
                        {formatDateTimeDDMMYYYY(grave.created_at)}
                      </td>
                      <td className="px-4 py-3">{grave.informer_full_name ?? "—"}</td>
                      {visibleOptionalColumns.has("relationship_with_deceased") && (
                        <td className="px-4 py-3">{grave.relationship_with_deceased ?? "—"}</td>
                      )}
                      <td className="px-4 py-3">
                        <RowActionsMenu
                          ariaLabel={`Actions for ${grave.deceased_name}`}
                          items={[
                            {
                              label: "View",
                              onClick: () =>
                                router.push(`/admin/super-admin/graves/details/${grave.id}`),
                            },
                            ...(permissions.edit
                              ? [
                                  {
                                    label: "Edit",
                                    variant: "primary",
                                    onClick: () =>
                                      router.push(`/admin/super-admin/graves/edit/${grave.id}`),
                                  } satisfies RowActionItem,
                                ]
                              : []),
                            ...(permissions.delete
                              ? [
                                  {
                                    label: erasingId === grave.id ? "Erasing..." : "Erase",
                                    variant: "warning",
                                    disabled: erasingId === grave.id,
                                    onClick: () => handleErase(grave.id, grave.deceased_name),
                                  } satisfies RowActionItem,
                                ]
                              : []),
                          ]}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <TablePagination
            page={page}
            pageSize={pageSize}
            total={total}
            totalPages={totalPages}
            onPageChange={goToPage}
            onPageSizeChange={handlePageSizeChange}
            itemLabel="graves"
          />
        </>
      )}
    </div>
  );
}