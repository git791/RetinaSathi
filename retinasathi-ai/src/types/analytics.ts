/**
 * NetraMitra — Analytics Types
 */

export interface ValidationMetrics {
  accuracy: number;
  sensitivity: number;
  specificity: number;
  targetSensitivity: number;
  targetSpecificity: number;
  dataset: string;
}

export interface QualityGateMetrics {
  totalReceived: number;
  good: number;
  borderline: number;
  enhanced: number; // usually equals borderline
  ungradable: number;
}

export interface AnalyticsSummary {
  totalScreenings: number;
  referableCases: number;
  pendingReviews: number;
  ungradableImages: number;
  clinicalReviewsCompleted: number;

  drDistribution: Record<number, number>; // DR Level -> Count
  referralDistribution: { referable: number; nonReferable: number; ungradable: number };
  
  qualityGate: QualityGateMetrics;

  reviewActivity: {
    pending: number;
    inReview: number;
    completed: number;
    completionRate: number; // 0-1
  };

  agreement: {
    agreed: number;
    overridden: number;
    unableToGrade: number;
    totalCompleted: number;
  };

  overrides: Array<{
    screeningId: string;
    aiGrade: number;
    clinicianGrade: number;
    diff: number;
  }>;

  confidenceDistribution: {
    '<70%': number;
    '70-79%': number;
    '80-89%': number;
    '90-100%': number;
  };

  recentActivity: import('./review').ReviewCase[];
}
