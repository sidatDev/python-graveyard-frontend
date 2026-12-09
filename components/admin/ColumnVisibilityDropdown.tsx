"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

export interface ColumnOption<K extends string = string> {
  key: K;
  label: string;
}

interface ColumnVisibilityDropdownProps<K extends string> {
  options: readonly ColumnOption<K>[];
  selected: ReadonlySet<K>;
  onToggle: (key: K) => void;
  onReset: () => void;
}

export default function ColumnVisibilityDropdown<K extends string>({
  options,
  selected,
  onToggle,
  onReset,
}: ColumnVisibilityDropdownProps<K>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-9 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 text-xs font-semibold text-gray-700 shadow-xs transition hover:bg-gray-50"
      >
        <SlidersHorizontal className="h-3.5 w-3.5 text-gray-500" />
        <span>Columns</span>
        {selected.size > 0 && (
          <span className="rounded-full bg-black px-2 py-0.5 text-[11px] font-semibold text-white">
            {selected.size}
          </span>
        )}
        <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-1.5 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white py-1.5 shadow-lg"
        >
          <div className="flex items-center justify-between border-b border-gray-100 px-3.5 pb-1.5 pt-1">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              Show Columns
            </span>
            {selected.size > 0 && (
              <button
                type="button"
                onClick={onReset}
                className="text-[11px] font-medium text-gray-500 hover:text-black"
              >
                Clear
              </button>
            )}
          </div>

          {options.map((opt) => {
            const checked = selected.has(opt.key);
            return (
              <label
                key={opt.key}
                className="flex cursor-pointer items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggle(opt.key)}
                  className="h-4 w-4 rounded border-gray-300 accent-black"
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
