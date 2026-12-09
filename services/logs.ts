import { authFetch } from "@/utils/authFetch";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export interface PlatformLogItem {
  id: string;
  actor_name: string | null;
  actor_email: string | null;
  category: string;
  action: string;
  target_type: string | null;
  target_id: string | null;
  message: string;
  ip_address: string | null;
  created_at: string;
}

export interface PlatformLogPaginatedResponse {
  items: PlatformLogItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface PlatformLogSummary {
  all: number;
  auth: number;
  deletions: number;
  graves: number;
  users: number;
  roles: number;
}

export async function getPlatformLogs(params: {
  category?: string;
  action?: string;
  deletionsOnly?: boolean;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}): Promise<PlatformLogPaginatedResponse> {
  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    page_size: String(params.pageSize ?? 20),
  });
  if (params.category) query.set("category", params.category);
  if (params.action) query.set("action", params.action);
  if (params.deletionsOnly) query.set("deletions_only", "true");
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.dateFrom) query.set("date_from", params.dateFrom);
  if (params.dateTo) query.set("date_to", params.dateTo);

  const response = await authFetch(`${API_BASE_URL}/logs/?${query.toString()}`, {
    method: "GET",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to fetch platform logs.");
  }

  return response.json();
}

export async function getPlatformLogSummary(): Promise<PlatformLogSummary> {
  const response = await authFetch(`${API_BASE_URL}/logs/summary`, {
    method: "GET",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to fetch log summary.");
  }

  return response.json();
}
