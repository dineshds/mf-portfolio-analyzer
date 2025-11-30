// Core data types for the Mutual Fund Portfolio Tracker

export interface Transaction {
  id: string;
  schemeCode: string;
  schemeName: string;
  category?: string; // Fund category (e.g., "Large Cap", "Mid Cap", etc.)
  date: string; // ISO date string (YYYY-MM-DD)
  nav: number; // Net Asset Value at time of purchase
  units: number; // Number of units purchased
  amount: number; // Total amount invested
}

export interface Holding {
  schemeCode: string;
  schemeName: string;
  totalUnits: number;
  totalInvested: number;
  averageCost: number; // Average cost per unit
  currentNav: number;
  currentValue: number;
  absoluteReturn: number; // Percentage return
  dayChange: number; // Change from previous day
  dayChangePercentage: number;
}

export interface PortfolioMetrics {
  totalInvested: number;
  currentValue: number;
  absoluteReturn: number; // Percentage
  absoluteReturnAmount: number; // Absolute amount
  xirr: number; // Extended Internal Rate of Return (percentage)
  dayChange: number;
  dayChangePercentage: number;
}

export interface FundData {
  meta: {
    fund_house: string;
    scheme_type: string;
    scheme_category: string;
    scheme_code: string;
    scheme_name: string;
  };
  data: Array<{
    date: string; // DD-MM-YYYY format
    nav: string; // NAV as string
  }>;
  status: string;
}

export interface HistoricalNAV {
  date: string; // ISO format for easier manipulation
  nav: number;
}

export interface SearchResult {
  schemeCode: string;
  schemeName: string;
}

export interface GrowthPoint {
  date: string;
  portfolio: number; // Normalized growth value
  benchmark: number; // Normalized growth value
}

export interface AlphaBetaMetrics {
  alpha: number;
  beta: number;
  portfolioReturn: number;
  benchmarkReturn: number;
}

export type TimePeriod = "1Y" | "3Y" | "5Y" | "MAX";

// CAS Import types
export interface ParsedTransaction {
  schemeName: string;
  schemeCode?: string;
  folioNumber?: string;
  date: string;
  type: "Purchase" | "Redemption" | "Switch In" | "Switch Out" | "Dividend Reinvestment";
  units: number;
  nav: number;
  amount: number;
  isDuplicate?: boolean;
  category?: string; // Fund category
}

export interface ImportResult {
  success: boolean;
  imported: number;
  skipped: number;
  errors: string[];
  transactions?: Transaction[];
}

// Alpha Analysis types
export interface FundAlphaData {
  schemeCode: string;
  schemeName: string;
  category?: string;
  alpha: number;
  fundReturn: number;
  benchmarkReturn: number;
  benchmarkName: string;
  benchmarkCode: string;
  totalInvested: number;
  currentValue: number;
  dataAsOfDate?: string; // The date of the latest NAV data used
  startDate?: string;    // The start date used for calculation
}

export type AlphaCategory = 'outperformer' | 'neutral' | 'underperformer';

export type AlphaTimePeriod = '1Y' | '3Y' | '5Y' | 'YTD';

// ==========================================
// AI Recommendations Types
// ==========================================

// Fund categories for allocation analysis
export type FundCategory = 
  | 'Large Cap' 
  | 'Mid Cap' 
  | 'Small Cap' 
  | 'Flexi Cap' 
  | 'ELSS' 
  | 'Sectoral' 
  | 'Debt' 
  | 'Hybrid' 
  | 'Other';

// Ideal allocation targets (configurable)
export interface AllocationTarget {
  category: FundCategory;
  minPercent: number;
  maxPercent: number;
  idealPercent: number;
}

// Recommendation types
export type RecommendationType = 
  | 'over_allocation' 
  | 'under_allocation' 
  | 'missing_category' 
  | 'better_alternative'
  | 'underperformer_alert';

export interface Recommendation {
  id: string;
  type: RecommendationType;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionable: boolean;
  
  // For allocation recommendations
  category?: FundCategory;
  currentPercent?: number;
  targetPercent?: number;
  amountToAdjust?: number;
  
  // For fund alternatives
  currentFund?: { code: string; name: string; return1Y: number; alpha?: number };
  suggestedFunds?: Array<{ code: string; name: string; return1Y: number; category?: string }>;
}

export interface PortfolioAllocation {
  category: FundCategory;
  value: number;
  percent: number;
  funds: Array<{ code: string; name: string; value: number }>;
}

export interface RecommendationResult {
  allocations: PortfolioAllocation[];
  recommendations: Recommendation[];
  portfolioScore: number; // 0-100 health score
  generatedAt: string;
}

// Risk profile for allocation targets
export type RiskProfile = 'conservative' | 'moderate' | 'aggressive';


