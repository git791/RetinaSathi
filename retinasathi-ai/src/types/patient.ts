/**
 * NetraMitra — Patient Types
 *
 * Minimal patient model for the SIH prototype.
 * Only fields necessary for screening workflow are included.
 */

// ─── Patient ──────────────────────────────────────────────────────────────────

export interface Patient {
  /** Internal patient identifier */
  patientId: string;
  /** Optional display name — may be omitted for privacy */
  name?: string;
  /** Age in years */
  age?: number;
  /** Sex */
  sex?: 'M' | 'F' | 'Other';
  /** Known diabetic status (relevant for DR risk) */
  isDiabetic?: boolean;
  /** Duration of diabetes in years */
  diabetesDurationYears?: number;
  /** Date of first screening in system (ISO 8601) */
  firstSeenDate?: string;
  /** Date of most recent screening (ISO 8601) */
  lastSeenDate?: string;
  /** Total number of screenings on record */
  screeningCount?: number;
  /** Location / facility */
  facility?: string;
  /** District (for geographic analytics) */
  district?: string;
}

// ─── Patient Summary (for lists) ─────────────────────────────────────────────

/** Lightweight patient record for tables and search results */
export interface PatientSummary {
  patientId: string;
  name?: string;
  age?: number;
  lastSeenDate?: string;
  screeningCount: number;
  lastReferralStatus?: import('./screening').ReferralStatus;
  lastPredictedLevel?: import('./screening').DRLevel | null;
  lastEye?: 'LEFT' | 'RIGHT';
  facility?: string;
}

export interface PatientHistoryFilters {
  eye?: 'ALL' | 'LEFT' | 'RIGHT';
  status?: 'ALL' | 'REFERABLE' | 'NON-REFERABLE' | 'UNGRADABLE' | 'PENDING_REVIEW' | 'REVIEWED';
}
