/**
 * NetraMitra — Report Types
 */

export interface ReportFilters {
  search?: string; // Screening ID or Patient ID
  status?: 'ALL' | 'REFERABLE' | 'NON-REFERABLE' | 'UNGRADABLE' | 'PENDING_REVIEW' | 'REVIEWED';
}
