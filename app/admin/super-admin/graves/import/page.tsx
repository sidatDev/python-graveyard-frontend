"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import {
  commitGraveImport,
  downloadGraveImportTemplate,
  previewGraveImportDiff,
  type GraveImportDiffResponse,
} from "@/services/graves";
import GraveDiffTable from "@/components/admin/GraveDiffTable";

export default function ImportGravesPage() {
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [diff, setDiff] = useState<GraveImportDiffResponse | null>(null);
  const [selectedRows, setSelectedRows] = useState<Set<number>>(() => new Set());

  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    setError(null);
    try {
      await downloadGraveImportTemplate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to download template.");
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setAnalyzing(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const result = await previewGraveImportDiff(file);
      setDiff(result);
      // Pre-select only clean "new" rows; conflicts remain unchecked for manual review.
      setSelectedRows(
        new Set(result.rows.filter((r) => r.status === "new").map((r) => r.row_number))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze Excel file.");
      setDiff(null);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleToggleRow = (rowNumber: number) => {
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (next.has(rowNumber)) {
        next.delete(rowNumber);
      } else {
        next.add(rowNumber);
      }
      return next;
    });
  };

  const handleToggleAllVisible = (rowNumbers: number[], select: boolean) => {
    setSelectedRows((prev) => {
      const next = new Set(prev);
      for (const n of rowNumbers) {
        if (select) next.add(n);
        else next.delete(n);
      }
      return next;
    });
  };

  const handleCommit = async () => {
    if (!diff || selectedRows.size === 0) return;
    const rowsToInsert = diff.rows
      .filter((r) => selectedRows.has(r.row_number))
      .map((r) => r.excel_row);

    setCommitting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await commitGraveImport(rowsToInsert);
      setSuccessMsg(`Successfully imported ${res.inserted} grave record(s) into the database.`);
      setDiff(null);
      setSelectedRows(new Set());
      setFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to import selected rows.");
    } finally {
      setCommitting(false);
    }
  };

  const handleClearFile = () => {
    setFile(null);
    setDiff(null);
    setSelectedRows(new Set());
    setError(null);
    setSuccessMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div>
      {/* Header Card */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Import Graves from Excel</h1>
          <p className="mt-1 text-sm text-gray-500">
            Download the exact database-column template, upload your Excel file, and review conflicts
            or duplicates in Diff View before committing.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadTemplate}
          disabled={downloadingTemplate}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-800 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          <span>{downloadingTemplate ? "Downloading..." : "Download Excel Template"}</span>
        </button>
      </div>

      {/* Upload Card */}
      <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 transition hover:border-emerald-500 hover:bg-emerald-100/70">
              <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
              <span>{file ? file.name : "Choose File (.xlsx)"}</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => {
                  setFile(e.target.files?.[0] ?? null);
                  setDiff(null);
                  setSelectedRows(new Set());
                  setError(null);
                  setSuccessMsg(null);
                }}
                className="hidden"
              />
            </label>

            {file && (
              <button
                type="button"
                onClick={handleClearFile}
                className="h-10 rounded-xl border border-gray-200 px-4 text-xs font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!file || analyzing}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-black px-5 text-xs font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Upload className="h-4 w-4" />
              <span>{analyzing ? "Checking Diff..." : "Analyze & Check Diff"}</span>
            </button>

            {diff && (
              <button
                type="button"
                onClick={handleCommit}
                disabled={selectedRows.size === 0 || committing}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>
                  {committing
                    ? "Importing..."
                    : `Import ${selectedRows.size} Selected Row${selectedRows.size !== 1 ? "s" : ""}`}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          <span>{successMsg}</span>
          <Link
            href="/admin/super-admin/graves/view"
            className="font-semibold underline hover:text-emerald-900"
          >
            View Graves
          </Link>
        </div>
      )}

      {diff && (
        <GraveDiffTable
          diff={diff}
          selectedRows={selectedRows}
          onToggleRow={handleToggleRow}
          onToggleAllVisible={handleToggleAllVisible}
        />
      )}
    </div>
  );
}
