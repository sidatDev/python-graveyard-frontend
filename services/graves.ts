import { authFetch } from "@/utils/authFetch";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export type IdentificationType = "cnic" | "passport" | "nicop" | "other";

export interface GraveData {
  id: string;
  grave_id: number | null;
  old_grave_id: string | null;
  google_map_location: string | null;
  zone_id: string | null;
  deceased_name: string;
  deceased_surname: string | null;
  father_or_husband_name: string | null;
  date_of_birth: string | null;
  date_of_death: string | null;
  date_buried: string | null;
  islamic_date_of_death: string | null;
  identification_type: IdentificationType | null;
  identification_number: string | null;
  gender: string | null;
  reason_of_death: string | null;
  neighbor_grave_id_1: number | null;
  neighbor_grave_id_2: number | null;
  native_place: string | null;
  created_at: string;
  updated_at: string;
}

export async function getGraves(): Promise<GraveData[]> {
  const response = await authFetch(`${API_BASE_URL}/graves/`, {
    credentials: "include",
    method: "GET",
  });
  
  if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.detail ?? "Failed to fetch graves.");
    }
    
  console.log("🚀 ~ getGraves ~ response:", response)
  return response.json();
}

// Fields the PUBLIC search endpoint (/graves/search) accepts. Kept in
// sync with SEARCHABLE_FIELDS in app/controllers/grave_controller.py.
export type GraveSearchField =
  | "deceased_name"
  | "deceased_surname"
  | "father_or_husband_name"
  | "gender"
  | "date_of_death"
  | "old_grave_id";

export interface GravePaginatedResponse {
  items: GraveData[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export async function searchGraves(params: {
  searchField: GraveSearchField;
  searchTerm: string;
  page?: number;
  pageSize?: number;
}): Promise<GravePaginatedResponse> {
  const { searchField, searchTerm, page = 1, pageSize = 20 } = params;

  const query = new URLSearchParams({
    search_field: searchField,
    search_term: searchTerm,
    page: String(page),
    page_size: String(pageSize),
  });

  const response = await authFetch(`${API_BASE_URL}/graves/search?${query.toString()}`, {
    credentials: "include",
    method: "GET",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to search graves.");
  }

  return response.json();
}

// Home page "Find Your Loved Ones" finder (/graves/find). Unlike
// searchGraves() above (exactly one field), this ANDs grave_id and name
// together when both are given - so grave_id=7 + name=imran only matches
// if grave 7 is actually named something containing "imran".
export async function findGrave(params: {
  graveId?: string;
  name?: string;
  page?: number;
  pageSize?: number;
}): Promise<GravePaginatedResponse> {
  const { graveId, name, page = 1, pageSize = 20 } = params;

  const query = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });
  if (graveId) query.set("grave_id", graveId);
  if (name) query.set("name", name);

  const response = await authFetch(`${API_BASE_URL}/graves/find?${query.toString()}`, {
    credentials: "include",
    method: "GET",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to find grave.");
  }

  return response.json();
}

// Public-facing type-ahead suggestions (/graves/suggestions) - reuses the
// same GraveSuggestionField shape as the admin suggestions endpoint, since
// both only ever support "deceased_name" | "deceased_surname".
export async function getPublicGraveSuggestions(params: {
  searchField: "deceased_name" | "deceased_surname";
  searchTerm: string;
  limit?: number;
}): Promise<string[]> {
  const { searchField, searchTerm, limit = 8 } = params;

  const query = new URLSearchParams({
    search_field: searchField,
    search_term: searchTerm,
    limit: String(limit),
  });

  const response = await authFetch(`${API_BASE_URL}/graves/suggestions?${query.toString()}`, {
    credentials: "include",
    method: "GET",
  });

  if (!response.ok) {
    // Fail quietly - a suggestion dropdown not loading shouldn't show an
    // error banner on the page.
    return [];
  }

  return response.json();
}


export interface GraveWithInformerData {
  id: string;
  grave_id: number | null;
  old_grave_id: string | null;
  google_map_location: string | null;
  zone_id: string | null;
  deceased_name: string;
  deceased_surname: string | null;
  father_or_husband_name: string | null;
  date_of_birth: string | null;
  date_of_death: string | null;
  date_buried: string | null;
  islamic_date_of_death: string | null;
  identification_type: IdentificationType | null;
  identification_number: string | null;
  gender: string | null;
  reason_of_death: string | null;
  neighbor_grave_id_1: number | null;
  neighbor_grave_id_2: number | null;
  native_place: string | null;
  created_at: string;
  informer_full_name: string | null;
  relationship_with_deceased: string | null;
  informer_cnic: string | null;
  informer_contact_number: string | null;
  additional_contact_number: string | null;
  informer_city: string | null;
  informer_country: string | null;
  form_received_by: string | null;
}

export async function getGravesWithInformers(): Promise<GraveWithInformerData[]> {
  const response = await authFetch(`${API_BASE_URL}/graves/with-informers`, {
    credentials: "include",
    method: "GET",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to fetch graves.");
  }

  return response.json();
}

// Fields the ADMIN search bar (/admin/super-admin/graves/view) accepts.
// Kept in sync with ADMIN_SEARCH_FIELDS in app/controllers/grave_controller.py.
export type AdminGraveSearchField =
  | "deceased_name"
  | "deceased_surname"
  | "father_or_husband_name"
  | "gender"
  | "identification_number"
  | "date_of_death"
  | "date_buried"
  | "grave_id"
  | "zone_id"
  | "informer_full_name"
  | "informer_cnic";

export interface GraveWithInformerPaginatedResponse {
  items: GraveWithInformerData[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface GraveMultiSearchFilters {
  deceased_name?: string;
  deceased_surname?: string;
  father_or_husband_name?: string;
  gender?: string;
  identification_number?: string;
  grave_id?: string;
  zone_id?: string;
  informer_full_name?: string;
  informer_cnic?: string;
  date_of_death_from?: string;
  date_of_death_to?: string;
  date_buried_from?: string;
  date_buried_to?: string;
  has_grave_id?: boolean;
}

export interface GraveSummaryCounts {
  all: number;
  male: number;
  female: number;
  with_grave_id: number;
  without_grave_id: number;
}

function appendAdminFilterParams(
  query: URLSearchParams,
  filters?: GraveMultiSearchFilters
): void {
  if (!filters) return;
  for (const [key, value] of Object.entries(filters)) {
    if (typeof value === "boolean") {
      query.set(key, String(value));
      continue;
    }
    const trimmed = typeof value === "string" ? value.trim() : "";
    if (trimmed) {
      query.set(key, trimmed);
    }
  }
}

export async function searchGravesWithInformers(params: {
  searchField?: AdminGraveSearchField;
  searchTerm?: string;
  searchTermTo?: string;
  filters?: GraveMultiSearchFilters;
  page?: number;
  pageSize?: number;
}): Promise<GraveWithInformerPaginatedResponse> {
  const { searchField, searchTerm, searchTermTo, filters, page = 1, pageSize = 20 } = params;

  const query = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });
  // search_field/search_term are optional - admin view shows everything
  // (paginated) when neither is set. search_term_to is only meaningful
  // for date_of_death/date_buried, turning the match into a range.
  if (searchField && searchTerm) {
    query.set("search_field", searchField);
    query.set("search_term", searchTerm);
    if (searchTermTo) {
      query.set("search_term_to", searchTermTo);
    }
  }
  appendAdminFilterParams(query, filters);

  const response = await authFetch(`${API_BASE_URL}/graves/with-informers/search?${query.toString()}`, {
    credentials: "include",
    method: "GET",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to fetch graves.");
  }

  return response.json();
}

export async function exportGravesCsv(filters?: GraveMultiSearchFilters): Promise<void> {
  const query = new URLSearchParams();
  appendAdminFilterParams(query, filters);
  const qs = query.toString();
  const url = `${API_BASE_URL}/graves/with-informers/export${qs ? `?${qs}` : ""}`;

  const response = await authFetch(url, {
    credentials: "include",
    method: "GET",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to export CSV.");
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = "graves-export.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

export interface GraveImportRowData {
  grave_id: number | null;
  old_grave_id: string | null;
  google_map_location: string | null;
  zone_id: string | null;
  deceased_name: string;
  deceased_surname: string | null;
  father_or_husband_name: string | null;
  date_of_birth: string | null;
  date_of_death: string | null;
  date_buried: string | null;
  islamic_date_of_death: string | null;
  identification_type: IdentificationType | null;
  identification_number: string | null;
  gender: string | null;
  reason_of_death: string | null;
  neighbor_grave_id_1: number | null;
  neighbor_grave_id_2: number | null;
  native_place: string | null;
}

export interface GraveImportExistingSummary {
  id: string;
  grave_id: number | null;
  old_grave_id: string | null;
  deceased_name: string;
  deceased_surname: string | null;
  date_buried: string | null;
  identification_number: string | null;
  native_place: string | null;
}

export type GraveImportDiffStatus = "new" | "duplicate" | "conflict" | "invalid";

export interface GraveImportDiffItem {
  row_number: number;
  status: GraveImportDiffStatus;
  reason: string | null;
  excel_row: GraveImportRowData;
  existing_row: GraveImportExistingSummary | null;
}

export interface GraveImportDiffResponse {
  summary: {
    total: number;
    new: number;
    duplicate: number;
    conflict: number;
    invalid: number;
  };
  rows: GraveImportDiffItem[];
}

export async function downloadGraveImportTemplate(): Promise<void> {
  const response = await authFetch(`${API_BASE_URL}/graves/import/template`, {
    credentials: "include",
    method: "GET",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to download template.");
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = "graves-import-template.xlsx";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

export async function previewGraveImportDiff(file: File): Promise<GraveImportDiffResponse> {
  const buffer = await file.arrayBuffer();
  const response = await authFetch(`${API_BASE_URL}/graves/import/diff`, {
    credentials: "include",
    method: "POST",
    headers: {
      "Content-Type": "application/octet-stream",
      "X-File-Name": file.name,
    },
    body: buffer,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to analyze Excel file.");
  }

  return response.json();
}

export async function commitGraveImport(rows: GraveImportRowData[]): Promise<{ inserted: number }> {
  const response = await authFetch(`${API_BASE_URL}/graves/import/commit`, {
    credentials: "include",
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rows }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to import graves.");
  }

  return response.json();
}

export interface DashboardYearCount {
  year: number;
  count: number;
}

export interface DashboardPlaceCount {
  native_place: string;
  count: number;
}

export interface DashboardRecentGrave {
  id: string;
  deceased_name: string;
  deceased_surname: string | null;
  gender: string | null;
  date_buried: string | null;
  native_place: string | null;
  created_at: string;
}

export interface DashboardStatsResponse {
  total_graves: number;
  male_graves: number;
  female_graves: number;
  unknown_gender_graves: number;
  with_grave_id: number;
  without_grave_id: number;
  total_informers: number;
  total_users: number;
  active_users: number;
  total_roles: number;
  deleted_graves: number;
  burials_by_year: DashboardYearCount[];
  top_native_places: DashboardPlaceCount[];
  recent_graves: DashboardRecentGrave[];
}

export async function getDashboardStats(): Promise<DashboardStatsResponse> {
  const response = await authFetch(`${API_BASE_URL}/graves/dashboard/stats`, {
    credentials: "include",
    method: "GET",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to fetch dashboard stats.");
  }

  return response.json();
}

export async function getGraveSummaryCounts(): Promise<GraveSummaryCounts> {
  const response = await authFetch(`${API_BASE_URL}/graves/with-informers/summary`, {
    credentials: "include",
    method: "GET",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to fetch grave summary.");
  }

  return response.json();
}

// Fields the type-ahead suggestion dropdown supports - a small subset of
// AdminGraveSearchField. Kept in sync with SUGGESTION_FIELDS in
// app/controllers/grave_controller.py.
export type GraveSuggestionField =
  | "deceased_name"
  | "deceased_surname"
  | "father_or_husband_name"
  | "informer_full_name";

export async function getGraveSearchSuggestions(params: {
  searchField: GraveSuggestionField;
  searchTerm: string;
  limit?: number;
}): Promise<string[]> {
  const { searchField, searchTerm, limit = 8 } = params;

  const query = new URLSearchParams({
    search_field: searchField,
    search_term: searchTerm,
    limit: String(limit),
  });

  const response = await authFetch(`${API_BASE_URL}/graves/with-informers/suggestions?${query.toString()}`, {
    credentials: "include",
    method: "GET",
  });

  if (!response.ok) {
    // Suggestions are a nice-to-have - fail quietly rather than surfacing
    // an error banner just because the dropdown couldn't load.
    return [];
  }

  return response.json();
}


export interface GraveInformerDetailData {
  id: string;
  grave_id: number | null;
  old_grave_id: string | null;
  google_map_location: string | null;
  zone_id: string | null;
  deceased_name: string;
  deceased_surname: string | null;
  father_or_husband_name: string | null;
  date_of_birth: string | null;
  date_of_death: string | null;
  date_buried: string | null;
  islamic_date_of_death: string | null;
  identification_type: IdentificationType | null;
  identification_number: string | null;
  gender: string | null;
  reason_of_death: string | null;
  neighbor_grave_id_1: number | null;
  neighbor_grave_id_2: number | null;
  native_place: string | null;
  created_at: string;
  updated_at: string;

  informer_id: string | null;
  informer_full_name: string | null;
  relationship_with_deceased: string | null;
  informer_cnic: string | null;
  informer_contact_number: string | null;
  additional_contact_number: string | null;
  informer_address: string | null;
  informer_city: string | null;
  informer_country: string | null;
  form_received_by: string | null;
}

export async function getGraveWithInformer(id: string): Promise<GraveInformerDetailData> {
  const response = await authFetch(`${API_BASE_URL}/graves/${id}/with-informer`, {
    credentials: "include",
    method: "GET",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to fetch grave.");
  }

  return response.json();
}

export interface GraveInformerUpdatePayload {
  grave_id?: number;
  old_grave_id?: string;
  google_map_location?: string;
  zone_id?: string;
  deceased_name?: string;
  deceased_surname?: string;
  father_or_husband_name?: string;
  date_of_birth?: string;
  date_of_death?: string;
  date_buried?: string;
  islamic_date_of_death?: string;
  identification_type?: IdentificationType;
  identification_number?: string;
  gender?: string;
  reason_of_death?: string;
  neighbor_grave_id_1?: number;
  neighbor_grave_id_2?: number;
  native_place?: string;

  informer_full_name?: string;
  relationship_with_deceased?: string;
  informer_cnic?: string;
  informer_contact_number?: string;
  additional_contact_number?: string;
  informer_address?: string;
  informer_city?: string;
  informer_country?: string;
  form_received_by?: string;
}

export async function updateGraveWithInformer(
  id: string,
  payload: GraveInformerUpdatePayload
): Promise<GraveInformerDetailData> {
  const response = await authFetch(`${API_BASE_URL}/graves/${id}/with-informer`, {
    credentials: "include",
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to update grave.");
  }

  return response.json();
}


export async function deleteGrave(id: string): Promise<void> {
  const response = await authFetch(`${API_BASE_URL}/graves/${id}`, {
    credentials: "include",
    method: "DELETE",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to delete grave.");
  }
}


export interface CreateGraveInformerPayload {
  grave_id?: number;
  old_grave_id?: string;
  google_map_location?: string;
  zone_id?: string;
  deceased_name: string;
  deceased_surname?: string;
  father_or_husband_name?: string;
  date_of_birth?: string;
  date_of_death?: string;
  date_buried?: string;
  islamic_date_of_death?: string;
  identification_type?: IdentificationType;
  identification_number?: string;
  gender?: string;
  reason_of_death?: string;
  native_place?: string;

  informer_full_name?: string;
  relationship_with_deceased?: string;
  informer_cnic?: string;
  informer_contact_number?: string;
  additional_contact_number?: string;
  informer_address?: string;
  informer_city?: string;
  informer_country?: string;
  form_received_by?: string;
}

export async function createGraveWithInformer(
  payload: CreateGraveInformerPayload
): Promise<GraveInformerDetailData> {
  const response = await authFetch(`${API_BASE_URL}/graves/with-informer`, {
    credentials: "include",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to create grave record.");
  }

  return response.json();
}


export interface DeletedGraveWithInformerData {
  id: string;
  grave_id: number | null;
  old_grave_id: string | null;
  deceased_name: string;
  deceased_surname: string | null;
  father_or_husband_name: string | null;
  zone_id: string | null;
  date_of_birth: string | null;
  date_of_death: string | null;
  identification_number: string | null;
  gender: string | null;
  native_place: string | null;
  created_at: string;
  deleted_at: string;
  informer_full_name: string | null;
  relationship_with_deceased: string | null;
  informer_cnic: string | null;
  informer_contact_number: string | null;
  additional_contact_number: string | null;
  informer_city: string | null;
  informer_country: string | null;
  form_received_by: string | null;
}

export async function getDeletedGraves(): Promise<DeletedGraveWithInformerData[]> {
  const response = await authFetch(`${API_BASE_URL}/graves/deleted`, {
    credentials: "include",
    method: "GET",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to fetch deleted graves.");
  }

  return response.json();
}

export async function eraseGrave(id: string): Promise<void> {
  const response = await authFetch(`${API_BASE_URL}/graves/${id}/erase`, {
    credentials: "include",
    method: "POST",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to erase grave.");
  }
}

export async function restoreGrave(id: string): Promise<void> {
  const response = await authFetch(`${API_BASE_URL}/graves/${id}/restore`, {
    credentials: "include",
    method: "POST",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to restore grave.");
  }
}

export async function permanentDeleteGrave(id: string): Promise<void> {
  const response = await authFetch(`${API_BASE_URL}/graves/${id}/permanent`, {
    credentials: "include",
    method: "DELETE",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail ?? "Failed to permanently delete grave.");
  }
}