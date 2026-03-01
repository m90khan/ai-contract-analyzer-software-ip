export type RiskSeverity = 'low' | 'medium' | 'high';

export interface RiskItem {
  clause: string;
  reason: string;
  severity: RiskSeverity;
}

export interface AnalysisResult {
  risks: RiskItem[];
  payment_terms: string;
  ip_ownership: string;
  termination: string;
  unfair_clauses: string[];
  overall_risk_score: number;
  confidence: number;
}
