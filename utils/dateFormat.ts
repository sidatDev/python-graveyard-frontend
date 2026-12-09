function parseDateInput(dateStr: string): Date | null {
  const trimmed = dateStr.trim();
  if (!trimmed) return null;

  // Handle pure YYYY-MM-DD strings without UTC-to-local day shift
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnlyMatch) {
    const [, y, m, d] = dateOnlyMatch;
    return new Date(Number(y), Number(m) - 1, Number(d));
  }

  const normalized =
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(trimmed) &&
    !/[zZ]|[+-]\d{2}:?\d{2}$/.test(trimmed)
      ? `${trimmed}Z`
      : trimmed;

  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatDateDDMMYYYY(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const d = parseDateInput(dateStr);
  if (!d) return "—";

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = String(d.getFullYear());
  return `${day}-${month}-${year}`;
}

export function formatDateTimeDDMMYYYY(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const d = parseDateInput(dateStr);
  if (!d) return "—";

  const datePart = formatDateDDMMYYYY(dateStr);
  const timePart = d.toLocaleTimeString(undefined, { timeStyle: "short" });
  return `${datePart}, ${timePart}`;
}
