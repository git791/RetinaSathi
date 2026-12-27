/**
 * NetraMitra — Common Utility Types
 */

// ─── API Response ──────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  /** ISO 8601 timestamp of response */
  timestamp: string;
}

export interface ApiError {
  code: string;
  message: string;
  /** User-friendly message safe to display */
  userMessage: string;
  details?: Record<string, unknown>;
}

// ─── Loading State ─────────────────────────────────────────────────────────────

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

// ─── Demo / Data Source ────────────────────────────────────────────────────────

/**
 * Indicates whether the application is running with live, demo, or mock data.
 * Must always be surfaced in the UI so users understand the data source.
 */
export type DataSource = 'live' | 'demo' | 'mock';

export interface AppMode {
  dataSource: DataSource;
  /** Whether MATLAB backend is reachable */
  backendAvailable: boolean;
  /** Application version string */
  version: string;
}

// ─── Pagination ────────────────────────────────────────────────────────────────

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ─── Sort / Filter ─────────────────────────────────────────────────────────────

export interface SortConfig {
  field: string;
  direction: 'asc' | 'desc';
}

// ─── KPI ──────────────────────────────────────────────────────────────────────

export interface KPIData {
  label: string;
  value: number | string;
  /** Trend compared to previous period */
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
  /** Additional context label */
  context?: string;
}
