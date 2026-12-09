"use client";

import { useEffect, useRef, useState } from "react";
import {
  getGraveSearchSuggestions,
  type GraveMultiSearchFilters,
  type GraveSuggestionField,
} from "@/services/graves";

interface GraveMultiSearchBarProps {
  onSearch: (filters: GraveMultiSearchFilters) => void;
  onClear: () => void;
  hasAppliedFilters: boolean;
}

type TextFilterKey = Exclude<
  keyof GraveMultiSearchFilters,
  "gender" | "date_of_death_from" | "date_of_death_to" | "date_buried_from" | "date_buried_to" | "has_grave_id"
>;

const TEXT_FIELDS: { key: TextFilterKey; label: string; placeholder: string; suggestable?: GraveSuggestionField }[] = [
  { key: "deceased_name", label: "Deceased Name", placeholder: "e.g. Abdul", suggestable: "deceased_name" },
  { key: "deceased_surname", label: "Surname", placeholder: "e.g. Dadabhoy", suggestable: "deceased_surname" },
  { key: "father_or_husband_name", label: "Father / Husband Name", placeholder: "Father or husband name", suggestable: "father_or_husband_name" },
  { key: "identification_number", label: "Identification Number", placeholder: "CNIC / Passport" },
  { key: "grave_id", label: "Grave ID", placeholder: "e.g. 102" },
  { key: "zone_id", label: "Zone", placeholder: "e.g. A" },
  { key: "informer_full_name", label: "Informer Full Name", placeholder: "Informer name", suggestable: "informer_full_name" },
  { key: "informer_cnic", label: "Informer CNIC", placeholder: "Informer CNIC" },
];

const SUGGESTION_MIN_CHARS = 2;
const SUGGESTION_DEBOUNCE_MS = 300;
const SUGGESTION_LIMIT = 8;

const EMPTY_FILTERS: GraveMultiSearchFilters = {
  deceased_name: "",
  deceased_surname: "",
  father_or_husband_name: "",
  gender: "",
  identification_number: "",
  grave_id: "",
  zone_id: "",
  informer_full_name: "",
  informer_cnic: "",
  date_of_death_from: "",
  date_of_death_to: "",
  date_buried_from: "",
  date_buried_to: "",
};

export default function GraveMultiSearchBar({
  onSearch,
  onClear,
  hasAppliedFilters,
}: GraveMultiSearchBarProps) {
  const [filters, setFilters] = useState<GraveMultiSearchFilters>(EMPTY_FILTERS);
  const [activeSuggestionField, setActiveSuggestionField] = useState<GraveSuggestionField | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setSuggestions([]);
        setActiveSuggestionField(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const updateField = (key: keyof GraveMultiSearchFilters, value: string, suggestable?: GraveSuggestionField) => {
    setFilters((prev) => ({ ...prev, [key]: value }));

    if (!suggestable) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.trim().length < SUGGESTION_MIN_CHARS) {
      setSuggestions([]);
      setActiveSuggestionField(null);
      return;
    }

    debounceRef.current = setTimeout(() => {
      getGraveSearchSuggestions({
        searchField: suggestable,
        searchTerm: value.trim(),
        limit: SUGGESTION_LIMIT,
      })
        .then((results) => {
          setSuggestions(results);
          setActiveSuggestionField(results.length > 0 ? suggestable : null);
        })
        .catch(() => {
          setSuggestions([]);
          setActiveSuggestionField(null);
        });
    }, SUGGESTION_DEBOUNCE_MS);
  };

  const hasAnyDraftValue = Object.values(filters).some((v) =>
    typeof v === "string" ? Boolean(v.trim()) : Boolean(v)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuggestions([]);
    setActiveSuggestionField(null);
    onSearch(filters);
  };

  const handleClear = () => {
    setFilters(EMPTY_FILTERS);
    setSuggestions([]);
    setActiveSuggestionField(null);
    onClear();
  };

  const inputClass =
    "h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none focus:border-black";

  return (
    <div className="mb-6">
      <h2 className="mb-3 ml-2 text-xl font-bold text-gray-900">Filter</h2>
      <form
        ref={containerRef}
        onSubmit={handleSubmit}
        className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs"
      >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TEXT_FIELDS.map((field) => (
          <div key={field.key} className="relative">
            <label
              htmlFor={`search-${field.key}`}
              className="mb-1 block text-xs font-medium text-gray-600"
            >
              {field.label}
            </label>
            <input
              id={`search-${field.key}`}
              type="text"
              value={filters[field.key] ?? ""}
              onChange={(e) => updateField(field.key, e.target.value, field.suggestable)}
              placeholder={field.placeholder}
              autoComplete="off"
              className={inputClass}
            />
            {field.suggestable &&
              activeSuggestionField === field.suggestable &&
              suggestions.length > 0 && (
                <ul className="absolute left-0 top-full z-20 mt-1 w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                  {suggestions.map((suggestion) => (
                    <li key={suggestion}>
                      <button
                        type="button"
                        onClick={() => {
                          setFilters((prev) => ({ ...prev, [field.key]: suggestion }));
                          setSuggestions([]);
                          setActiveSuggestionField(null);
                        }}
                        className="block w-full truncate px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                      >
                        {suggestion}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
          </div>
        ))}

        <div>
          <label htmlFor="search-gender" className="mb-1 block text-xs font-medium text-gray-600">
            Gender
          </label>
          <select
            id="search-gender"
            value={filters.gender ?? ""}
            onChange={(e) => updateField("gender", e.target.value)}
            className={inputClass}
          >
            <option value="">All genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="others">Others</option>
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-1">
          <span className="mb-1 block text-xs font-medium text-gray-600">Date of Death (From / To)</span>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={filters.date_of_death_from ?? ""}
              max={filters.date_of_death_to || undefined}
              onChange={(e) => updateField("date_of_death_from", e.target.value)}
              aria-label="Date of Death from"
              className={inputClass}
            />
            <input
              type="date"
              value={filters.date_of_death_to ?? ""}
              min={filters.date_of_death_from || undefined}
              onChange={(e) => updateField("date_of_death_to", e.target.value)}
              aria-label="Date of Death to"
              className={inputClass}
            />
          </div>
        </div>

        <div className="sm:col-span-2 lg:col-span-1">
          <span className="mb-1 block text-xs font-medium text-gray-600">Date Buried (From / To)</span>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={filters.date_buried_from ?? ""}
              max={filters.date_buried_to || undefined}
              onChange={(e) => updateField("date_buried_from", e.target.value)}
              aria-label="Date Buried from"
              className={inputClass}
            />
            <input
              type="date"
              value={filters.date_buried_to ?? ""}
              min={filters.date_buried_from || undefined}
              onChange={(e) => updateField("date_buried_to", e.target.value)}
              aria-label="Date Buried to"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex items-end gap-2">
          <button
            type="submit"
            disabled={!hasAnyDraftValue}
            className="h-10 rounded-xl bg-black px-5 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Search
          </button>

          {(hasAnyDraftValue || hasAppliedFilters) && (
            <button
              type="button"
              onClick={handleClear}
              className="h-10 rounded-xl border border-gray-200 px-4 text-sm text-gray-700 transition hover:bg-gray-100"
            >
              Clear
            </button>
          )}
        </div>
      </div>
      </form>
    </div>
  );
}
