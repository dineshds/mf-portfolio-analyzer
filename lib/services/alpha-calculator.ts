// Alpha Calculation Service
// Calculates alpha (excess return) for each fund in the portfolio

import { Transaction, FundAlphaData, AlphaTimePeriod, AlphaCategory } from "@/types/portfolio";
import { fetchNAVHistoryForPeriod, fetchNAVHistoriesBatch } from "./api";
import { getBenchmarkForFund, BenchmarkInfo } from "./benchmark-mapping";
import { calculateReturns, calculateBeta, calculateAlpha, normalizeGrowth } from "../utils/calculations";
import { subYears, subMonths, subDays, format, startOfYear } from "date-fns";

// Alpha thresholds for categorization
export const ALPHA_THRESHOLDS = {
  OUTPERFORMER: 2,   // Alpha > 2%
  UNDERPERFORMER: -2, // Alpha < -2%
};

/**
 * Get start date based on time period
 */
function getStartDate(period: AlphaTimePeriod): Date {
  const today = new Date();
  
  switch (period) {
    case '1Y':
      return subYears(today, 1);
    case '3Y':
      return subYears(today, 3);
    case '5Y':
      return subYears(today, 5);
    case 'YTD':
      return startOfYear(today);
    default:
      return subYears(today, 1);
  }
}

/**
 * Find the NAV closest to (but not after) a target date
 * This ensures we get the NAV on or just before the target date
 */
function findNAVForDate(history: { date: string; nav: number }[], targetDate: string): { date: string; nav: number } | null {
  if (history.length === 0) return null;
  
  // History is sorted oldest to newest
  // Find the last entry that is <= targetDate
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].date <= targetDate) {
      return history[i];
    }
  }
  
  // If no date is before target, return the first available
  return history[0];
}

/**
 * Calculate alpha for a single fund
 */
export async function calculateFundAlpha(
  schemeCode: string,
  schemeName: string,
  category: string | undefined,
  transactions: Transaction[],
  period: AlphaTimePeriod
): Promise<FundAlphaData | null> {
  try {
    const startDate = getStartDate(period);
    const endDate = new Date();
    const startDateStr = format(startDate, 'yyyy-MM-dd');
    const endDateStr = format(endDate, 'yyyy-MM-dd');
    
    // Add a 10-day buffer before start date to handle weekends/holidays
    // This ensures we can find the NAV closest to the actual start date
    const bufferStartDate = subDays(startDate, 10);
    const bufferStartDateStr = format(bufferStartDate, 'yyyy-MM-dd');
    
    // Get benchmark for this fund
    const benchmark = getBenchmarkForFund(schemeCode, category || '', schemeName);
    
    // Fetch NAV history for both fund and benchmark (with buffer for start date)
    const [fundHistory, benchmarkHistory] = await Promise.all([
      fetchNAVHistoryForPeriod(schemeCode, bufferStartDateStr, endDateStr),
      fetchNAVHistoryForPeriod(benchmark.schemeCode, bufferStartDateStr, endDateStr),
    ]);
    
    if (fundHistory.length < 2 || benchmarkHistory.length < 2) {
      console.warn(`Insufficient data for ${schemeName}`);
      return null;
    }
    
    // ============================================
    // STEP 1: Calculate ACTUAL fund return
    // Use the fund's own NAV data, finding the closest NAV to the start date
    // This matches how MoneyControl/ValueResearch calculate returns
    // ============================================
    const fundStartNAV = findNAVForDate(fundHistory, startDateStr);
    const fundEndNAV = fundHistory[fundHistory.length - 1]; // Latest NAV
    
    // Debug logging
    console.log(`[${schemeName}] Period: ${period}, Target start: ${startDateStr}, End: ${endDateStr}`);
    console.log(`[${schemeName}] Fund history range: ${fundHistory[0]?.date} to ${fundHistory[fundHistory.length-1]?.date} (${fundHistory.length} points)`);
    console.log(`[${schemeName}] Found start NAV: ${fundStartNAV?.date} = ${fundStartNAV?.nav}`);
    console.log(`[${schemeName}] Found end NAV: ${fundEndNAV?.date} = ${fundEndNAV?.nav}`);
    
    let actualFundReturn = 0;
    if (fundStartNAV && fundEndNAV && fundStartNAV.nav > 0) {
      actualFundReturn = ((fundEndNAV.nav - fundStartNAV.nav) / fundStartNAV.nav) * 100;
      console.log(`[${schemeName}] Calculated return: (${fundEndNAV.nav} - ${fundStartNAV.nav}) / ${fundStartNAV.nav} * 100 = ${actualFundReturn.toFixed(2)}%`);
    }
    
    // ============================================
    // STEP 2: Calculate benchmark return using same date range
    // Find benchmark NAV closest to the fund's start date
    // ============================================
    const benchmarkStartNAV = findNAVForDate(benchmarkHistory, fundStartNAV?.date || startDateStr);
    const benchmarkEndNAV = benchmarkHistory[benchmarkHistory.length - 1];
    
    let actualBenchmarkReturn = 0;
    if (benchmarkStartNAV && benchmarkEndNAV && benchmarkStartNAV.nav > 0) {
      actualBenchmarkReturn = ((benchmarkEndNAV.nav - benchmarkStartNAV.nav) / benchmarkStartNAV.nav) * 100;
    }
    
    // ============================================
    // STEP 3: Calculate Alpha and Beta using common dates
    // For statistical measures, we need aligned time series
    // ============================================
    const fundByDate = new Map(fundHistory.map(h => [h.date, h.nav]));
    const benchmarkByDate = new Map(benchmarkHistory.map(h => [h.date, h.nav]));
    
    // Find common dates for beta calculation
    const commonDates = fundHistory
      .filter(h => benchmarkByDate.has(h.date))
      .map(h => h.date)
      .sort();
    
    let beta = 1; // Default beta
    let alpha = actualFundReturn - actualBenchmarkReturn; // Simple alpha as fallback
    
    if (commonDates.length >= 10) { // Need enough data points for meaningful beta
      const fundValues = commonDates.map(d => fundByDate.get(d)!);
      const benchmarkValues = commonDates.map(d => benchmarkByDate.get(d)!);
      
      // Normalize to start at 100
      const normalizedFund = normalizeGrowth(fundValues);
      const normalizedBenchmark = normalizeGrowth(benchmarkValues);
      
      // Calculate periodic returns for beta
      const fundReturns = calculateReturns(normalizedFund);
      const benchmarkReturns = calculateReturns(normalizedBenchmark);
      
      // Calculate beta
      beta = calculateBeta(fundReturns, benchmarkReturns);
      
      // Calculate alpha using CAPM formula with actual returns
      // Alpha = Actual Return - Expected Return
      // Expected Return = Risk-free Rate + Beta * (Benchmark Return - Risk-free Rate)
      const riskFreeRate = 6.5; // Annual risk-free rate
      alpha = calculateAlpha(actualFundReturn, actualBenchmarkReturn, beta, riskFreeRate);
    }
    
    // Calculate investment values
    const fundTransactions = transactions.filter(t => t.schemeCode === schemeCode);
    const totalInvested = fundTransactions.reduce((sum, t) => sum + t.amount, 0);
    const totalUnits = fundTransactions.reduce((sum, t) => sum + t.units, 0);
    const currentNav = fundEndNAV?.nav || 0;
    const currentValue = totalUnits * currentNav;
    
    // Log for debugging
    console.log(`${schemeName}: Start NAV (${fundStartNAV?.date}): ${fundStartNAV?.nav}, End NAV (${fundEndNAV?.date}): ${fundEndNAV?.nav}, Return: ${actualFundReturn.toFixed(2)}%`);
    
    return {
      schemeCode,
      schemeName,
      category,
      alpha,
      fundReturn: actualFundReturn,
      benchmarkReturn: actualBenchmarkReturn,
      benchmarkName: benchmark.name,
      benchmarkCode: benchmark.schemeCode,
      totalInvested,
      currentValue,
    };
  } catch (error) {
    console.error(`Error calculating alpha for ${schemeName}:`, error);
    return null;
  }
}

/**
 * Calculate alpha for all funds in the portfolio
 * OPTIMIZED: Batch fetches all NAV histories upfront to avoid redundant API calls
 */
export async function calculatePortfolioAlphas(
  transactions: Transaction[],
  period: AlphaTimePeriod
): Promise<FundAlphaData[]> {
  const startTime = performance.now();
  
  const startDate = getStartDate(period);
  const endDate = new Date();
  const startDateStr = format(startDate, 'yyyy-MM-dd');
  const endDateStr = format(endDate, 'yyyy-MM-dd');
  
  // Add a 10-day buffer before start date to handle weekends/holidays
  const bufferStartDate = subDays(startDate, 10);
  const bufferStartDateStr = format(bufferStartDate, 'yyyy-MM-dd');

  // Group transactions by scheme code
  const schemeGroups = transactions.reduce((acc, txn) => {
    if (!acc[txn.schemeCode]) {
      acc[txn.schemeCode] = {
        schemeName: txn.schemeName,
        category: txn.category,
        transactions: [],
      };
    }
    acc[txn.schemeCode].transactions.push(txn);
    return acc;
  }, {} as Record<string, { schemeName: string; category?: string; transactions: Transaction[] }>);

  const schemeCodes = Object.keys(schemeGroups);
  console.log(`Calculating alpha for ${schemeCodes.length} funds...`);

  // OPTIMIZATION 1: Collect all unique scheme codes (funds + benchmarks)
  const allSchemeCodes = new Set<string>(schemeCodes);
  const fundBenchmarks = new Map<string, BenchmarkInfo>();
  
  for (const schemeCode of schemeCodes) {
    const group = schemeGroups[schemeCode];
    const benchmark = getBenchmarkForFund(schemeCode, group.category || '', group.schemeName);
    fundBenchmarks.set(schemeCode, benchmark);
    allSchemeCodes.add(benchmark.schemeCode); // Add benchmark to fetch list
  }

  const uniqueBenchmarks = allSchemeCodes.size - schemeCodes.length;
  console.log(`Fetching NAV history for ${allSchemeCodes.size} unique schemes (${schemeCodes.length} funds + ${uniqueBenchmarks} benchmarks)...`);

  // OPTIMIZATION 2: Batch fetch ALL NAV histories at once
  const allHistories = await fetchNAVHistoriesBatch(
    Array.from(allSchemeCodes),
    bufferStartDateStr,
    endDateStr
  );

  const fetchTime = performance.now();
  console.log(`Fetched ${allHistories.size} NAV histories in ${((fetchTime - startTime) / 1000).toFixed(2)}s. Calculating alphas...`);

  // OPTIMIZATION 3: Calculate alphas using pre-fetched data (no more API calls)
  const results: FundAlphaData[] = [];

  for (const schemeCode of schemeCodes) {
    const group = schemeGroups[schemeCode];
    const benchmark = fundBenchmarks.get(schemeCode)!;
    
    const fundHistory = allHistories.get(schemeCode) || [];
    const benchmarkHistory = allHistories.get(benchmark.schemeCode) || [];

    if (fundHistory.length < 2 || benchmarkHistory.length < 2) {
      console.warn(`Insufficient data for ${group.schemeName}`);
      continue;
    }

    // Calculate actual fund return
    const fundStartNAV = findNAVForDate(fundHistory, startDateStr);
    const fundEndNAV = fundHistory[fundHistory.length - 1];

    let actualFundReturn = 0;
    if (fundStartNAV && fundEndNAV && fundStartNAV.nav > 0) {
      actualFundReturn = ((fundEndNAV.nav - fundStartNAV.nav) / fundStartNAV.nav) * 100;
    }
    
    // Debug logging for Kotak Flexicap
    if (group.schemeName.toLowerCase().includes('kotak') && group.schemeName.toLowerCase().includes('flexi')) {
      console.log(`=== DEBUG: ${group.schemeName} (${schemeCode}) ===`);
      console.log(`Period: ${period}, Target start date: ${startDateStr}`);
      console.log(`Fund history: ${fundHistory.length} points, from ${fundHistory[0]?.date} to ${fundHistory[fundHistory.length-1]?.date}`);
      console.log(`Start NAV: ${fundStartNAV?.date} = ₹${fundStartNAV?.nav}`);
      console.log(`End NAV: ${fundEndNAV?.date} = ₹${fundEndNAV?.nav}`);
      console.log(`Calculated Return: (${fundEndNAV?.nav} - ${fundStartNAV?.nav}) / ${fundStartNAV?.nav} * 100 = ${actualFundReturn.toFixed(4)}%`);
      console.log(`==========================================`);
    }

    // Calculate benchmark return
    const benchmarkStartNAV = findNAVForDate(benchmarkHistory, fundStartNAV?.date || startDateStr);
    const benchmarkEndNAV = benchmarkHistory[benchmarkHistory.length - 1];

    let actualBenchmarkReturn = 0;
    if (benchmarkStartNAV && benchmarkEndNAV && benchmarkStartNAV.nav > 0) {
      actualBenchmarkReturn = ((benchmarkEndNAV.nav - benchmarkStartNAV.nav) / benchmarkStartNAV.nav) * 100;
    }

    // Calculate beta using common dates
    const fundByDate = new Map(fundHistory.map(h => [h.date, h.nav]));
    const benchmarkByDate = new Map(benchmarkHistory.map(h => [h.date, h.nav]));
    const commonDates = fundHistory.filter(h => benchmarkByDate.has(h.date)).map(h => h.date).sort();

    let beta = 1;
    let alpha = actualFundReturn - actualBenchmarkReturn;

    if (commonDates.length >= 10) {
      const fundValues = commonDates.map(d => fundByDate.get(d)!);
      const benchmarkValues = commonDates.map(d => benchmarkByDate.get(d)!);
      const normalizedFund = normalizeGrowth(fundValues);
      const normalizedBenchmark = normalizeGrowth(benchmarkValues);
      const fundReturns = calculateReturns(normalizedFund);
      const benchmarkReturns = calculateReturns(normalizedBenchmark);
      beta = calculateBeta(fundReturns, benchmarkReturns);
      alpha = calculateAlpha(actualFundReturn, actualBenchmarkReturn, beta, 6.5);
    }

    // Calculate investment values
    const fundTransactions = transactions.filter(t => t.schemeCode === schemeCode);
    const totalInvested = fundTransactions.reduce((sum, t) => sum + t.amount, 0);
    const totalUnits = fundTransactions.reduce((sum, t) => sum + t.units, 0);
    const currentNav = fundEndNAV?.nav || 0;

    results.push({
      schemeCode,
      schemeName: group.schemeName,
      category: group.category,
      alpha,
      fundReturn: actualFundReturn,
      benchmarkReturn: actualBenchmarkReturn,
      benchmarkName: benchmark.name,
      benchmarkCode: benchmark.schemeCode,
      dataAsOfDate: fundEndNAV?.date,
      startDate: fundStartNAV?.date,
      totalInvested,
      currentValue: totalUnits * currentNav,
    });
  }

  results.sort((a, b) => b.alpha - a.alpha);
  
  const totalTime = performance.now();
  console.log(`Successfully calculated alpha for ${results.length}/${schemeCodes.length} funds in ${((totalTime - startTime) / 1000).toFixed(2)}s`);

  return results;
}

/**
 * Categorize a fund based on its alpha
 */
export function categorizeByAlpha(alpha: number): AlphaCategory {
  if (alpha > ALPHA_THRESHOLDS.OUTPERFORMER) {
    return 'outperformer';
  } else if (alpha < ALPHA_THRESHOLDS.UNDERPERFORMER) {
    return 'underperformer';
  } else {
    return 'neutral';
  }
}

/**
 * Group funds by alpha category
 */
export function groupByAlphaCategory(funds: FundAlphaData[]): {
  outperformers: FundAlphaData[];
  neutral: FundAlphaData[];
  underperformers: FundAlphaData[];
} {
  const outperformers: FundAlphaData[] = [];
  const neutral: FundAlphaData[] = [];
  const underperformers: FundAlphaData[] = [];
  
  for (const fund of funds) {
    const category = categorizeByAlpha(fund.alpha);
    switch (category) {
      case 'outperformer':
        outperformers.push(fund);
        break;
      case 'neutral':
        neutral.push(fund);
        break;
      case 'underperformer':
        underperformers.push(fund);
        break;
    }
  }
  
  // Sort each group by alpha (descending)
  outperformers.sort((a, b) => b.alpha - a.alpha);
  neutral.sort((a, b) => b.alpha - a.alpha);
  underperformers.sort((a, b) => b.alpha - a.alpha);
  
  return { outperformers, neutral, underperformers };
}

/**
 * Calculate summary statistics for alpha data
 */
export function calculateAlphaSummary(funds: FundAlphaData[]): {
  averageAlpha: number;
  bestPerformer: FundAlphaData | null;
  worstPerformer: FundAlphaData | null;
  outperformerCount: number;
  underperformerCount: number;
} {
  if (funds.length === 0) {
    return {
      averageAlpha: 0,
      bestPerformer: null,
      worstPerformer: null,
      outperformerCount: 0,
      underperformerCount: 0,
    };
  }
  
  const averageAlpha = funds.reduce((sum, f) => sum + f.alpha, 0) / funds.length;
  const sortedByAlpha = [...funds].sort((a, b) => b.alpha - a.alpha);
  const bestPerformer = sortedByAlpha[0];
  const worstPerformer = sortedByAlpha[sortedByAlpha.length - 1];
  
  const { outperformers, underperformers } = groupByAlphaCategory(funds);
  
  return {
    averageAlpha,
    bestPerformer,
    worstPerformer,
    outperformerCount: outperformers.length,
    underperformerCount: underperformers.length,
  };
}

