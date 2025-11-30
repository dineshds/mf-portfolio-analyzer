// Financial calculations for portfolio analytics

import { Transaction, HistoricalNAV, GrowthPoint } from "@/types/portfolio";
import { XIRR_MAX_ITERATIONS, XIRR_TOLERANCE, RISK_FREE_RATE } from "../config/constants";
import { parseISO, differenceInDays } from "date-fns";

/**
 * Calculate XIRR (Extended Internal Rate of Return) using Newton-Raphson method
 * @param transactions Array of transactions with dates and amounts
 * @param currentValue Current value of the portfolio
 * @returns XIRR as a percentage (e.g., 15.5 for 15.5%)
 */
export function calculateXIRR(
  transactions: Transaction[],
  currentValue: number
): number {
  if (transactions.length === 0) {
    return 0;
  }

  // Convert transactions to cash flows
  const cashFlows: { date: Date; amount: number }[] = transactions.map((t) => ({
    date: parseISO(t.date),
    amount: -t.amount, // Negative for investment
  }));

  // Add current value as final cash flow
  cashFlows.push({
    date: new Date(),
    amount: currentValue,
  });

  // Sort by date
  cashFlows.sort((a, b) => a.date.getTime() - b.date.getTime());

  const firstDate = cashFlows[0].date;

  // Helper function to calculate NPV for a given rate
  const calculateNPV = (rate: number): number => {
    return cashFlows.reduce((sum, cf) => {
      const years = differenceInDays(cf.date, firstDate) / 365.0;
      return sum + cf.amount / Math.pow(1 + rate, years);
    }, 0);
  };

  // Helper function to calculate derivative of NPV
  const calculateDerivative = (rate: number): number => {
    return cashFlows.reduce((sum, cf) => {
      const years = differenceInDays(cf.date, firstDate) / 365.0;
      return sum - (years * cf.amount) / Math.pow(1 + rate, years + 1);
    }, 0);
  };

  // Newton-Raphson iteration
  let rate = 0.1; // Initial guess: 10%

  for (let i = 0; i < XIRR_MAX_ITERATIONS; i++) {
    const npv = calculateNPV(rate);
    const derivative = calculateDerivative(rate);

    if (Math.abs(derivative) < 1e-10) {
      break;
    }

    const newRate = rate - npv / derivative;

    if (Math.abs(newRate - rate) < XIRR_TOLERANCE) {
      return newRate * 100; // Convert to percentage
    }

    rate = newRate;
  }

  return rate * 100; // Convert to percentage
}

/**
 * Calculate absolute return percentage
 * @param invested Total amount invested
 * @param current Current value
 * @returns Return percentage (e.g., 25.5 for 25.5%)
 */
export function calculateAbsoluteReturn(
  invested: number,
  current: number
): number {
  if (invested === 0) {
    return 0;
  }
  return ((current - invested) / invested) * 100;
}

/**
 * Calculate portfolio growth over time
 * @param transactions User's transactions
 * @param navHistory NAV history for the fund
 * @returns Array of growth points with dates and values
 */
export function calculatePortfolioGrowth(
  transactions: Transaction[],
  navHistory: HistoricalNAV[]
): GrowthPoint[] {
  if (transactions.length === 0 || navHistory.length === 0) {
    return [];
  }

  // Sort transactions by date
  const sortedTransactions = [...transactions].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  // Find the earliest transaction date
  const startDate = sortedTransactions[0].date;

  // Filter NAV history from start date
  const relevantHistory = navHistory.filter((nav) => nav.date >= startDate);

  // Calculate portfolio value for each date
  const growth: GrowthPoint[] = [];

  for (const navPoint of relevantHistory) {
    // Calculate total units held up to this date
    let totalUnits = 0;
    for (const transaction of sortedTransactions) {
      if (transaction.date <= navPoint.date) {
        totalUnits += transaction.units;
      }
    }

    const portfolioValue = totalUnits * navPoint.nav;

    growth.push({
      date: navPoint.date,
      portfolio: portfolioValue,
      benchmark: 0, // To be filled by benchmark calculation
    });
  }

  return growth;
}

/**
 * Calculate Beta (volatility relative to market)
 * @param portfolioReturns Array of portfolio returns
 * @param marketReturns Array of market returns
 * @returns Beta value
 */
export function calculateBeta(
  portfolioReturns: number[],
  marketReturns: number[]
): number {
  if (
    portfolioReturns.length === 0 ||
    marketReturns.length === 0 ||
    portfolioReturns.length !== marketReturns.length
  ) {
    return 0;
  }

  const n = portfolioReturns.length;

  // Calculate means
  const portfolioMean =
    portfolioReturns.reduce((sum, r) => sum + r, 0) / n;
  const marketMean = marketReturns.reduce((sum, r) => sum + r, 0) / n;

  // Calculate covariance and variance
  let covariance = 0;
  let marketVariance = 0;

  for (let i = 0; i < n; i++) {
    const portfolioDiff = portfolioReturns[i] - portfolioMean;
    const marketDiff = marketReturns[i] - marketMean;

    covariance += portfolioDiff * marketDiff;
    marketVariance += marketDiff * marketDiff;
  }

  covariance /= n;
  marketVariance /= n;

  if (marketVariance === 0) {
    return 0;
  }

  return covariance / marketVariance;
}

/**
 * Calculate Alpha (excess return over expected return)
 * @param portfolioReturn Total portfolio return (as percentage)
 * @param marketReturn Total market return (as percentage)
 * @param beta Portfolio beta
 * @param riskFreeRate Risk-free rate (default 6.5%)
 * @returns Alpha value (as percentage)
 */
export function calculateAlpha(
  portfolioReturn: number,
  marketReturn: number,
  beta: number,
  riskFreeRate: number = RISK_FREE_RATE * 100
): number {
  // Alpha = Portfolio Return - (Risk Free Rate + Beta * (Market Return - Risk Free Rate))
  const expectedReturn = riskFreeRate + beta * (marketReturn - riskFreeRate);
  return portfolioReturn - expectedReturn;
}

/**
 * Calculate returns from price series
 * @param prices Array of prices (NAV values)
 * @returns Array of returns (percentage changes)
 */
export function calculateReturns(prices: number[]): number[] {
  const returns: number[] = [];

  for (let i = 1; i < prices.length; i++) {
    const returnValue = ((prices[i] - prices[i - 1]) / prices[i - 1]) * 100;
    returns.push(returnValue);
  }

  return returns;
}

/**
 * Normalize growth data to start from 100
 * @param values Array of values
 * @returns Normalized values starting from 100
 */
export function normalizeGrowth(values: number[]): number[] {
  if (values.length === 0) {
    return [];
  }

  const firstValue = values[0];
  if (firstValue === 0) {
    return values.map(() => 100);
  }

  return values.map((value) => (value / firstValue) * 100);
}

/**
 * Calculate annualized return from absolute return
 * @param absoluteReturn Absolute return percentage
 * @param years Number of years
 * @returns Annualized return percentage
 */
export function calculateAnnualizedReturn(
  absoluteReturn: number,
  years: number
): number {
  if (years === 0) {
    return 0;
  }

  const multiplier = 1 + absoluteReturn / 100;
  return (Math.pow(multiplier, 1 / years) - 1) * 100;
}

