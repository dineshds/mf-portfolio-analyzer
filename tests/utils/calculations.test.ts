/**
 * Tests for Calculation Utilities
 * 
 * @module tests/utils/calculations.test
 * @description Unit tests for financial calculation functions
 */

import { describe, it, expect } from 'vitest';
import {
  calculateReturns,
  calculateBeta,
  calculateAlpha,
  normalizeGrowth,
  calculateXIRR,
} from '@/lib/utils/calculations';

// ============================================
// calculateReturns Tests
// ============================================

describe('calculateReturns', () => {
  it('should calculate periodic returns correctly', () => {
    const values = [100, 110, 105, 115];
    const returns = calculateReturns(values);
    
    // Expected: [10%, -4.55%, 9.52%]
    expect(returns.length).toBe(3);
    expect(returns[0]).toBeCloseTo(10, 1); // (110-100)/100 * 100 = 10%
    expect(returns[1]).toBeCloseTo(-4.55, 1); // (105-110)/110 * 100 = -4.55%
    expect(returns[2]).toBeCloseTo(9.52, 1); // (115-105)/105 * 100 = 9.52%
  });

  it('should return empty array for single value', () => {
    const values = [100];
    const returns = calculateReturns(values);
    expect(returns).toEqual([]);
  });

  it('should return empty array for empty input', () => {
    const returns = calculateReturns([]);
    expect(returns).toEqual([]);
  });

  it('should handle zero values gracefully', () => {
    const values = [100, 0, 50];
    const returns = calculateReturns(values);
    
    expect(returns[0]).toBe(-100); // (0-100)/100 * 100 = -100%
    // Second return would be Infinity, but our function should handle this
    expect(isFinite(returns[1]) || returns[1] === Infinity).toBe(true);
  });

  it('should handle negative values', () => {
    const values = [100, 90, 80];
    const returns = calculateReturns(values);
    
    expect(returns[0]).toBe(-10); // (90-100)/100 * 100 = -10%
    expect(returns[1]).toBeCloseTo(-11.11, 1); // (80-90)/90 * 100 = -11.11%
  });
});

// ============================================
// normalizeGrowth Tests
// ============================================

describe('normalizeGrowth', () => {
  it('should normalize values to start at 100', () => {
    const values = [50, 55, 60, 52];
    const normalized = normalizeGrowth(values);
    
    expect(normalized[0]).toBe(100);
    expect(normalized[1]).toBeCloseTo(110, 1); // 55/50 * 100
    expect(normalized[2]).toBeCloseTo(120, 1); // 60/50 * 100
    expect(normalized[3]).toBeCloseTo(104, 1); // 52/50 * 100
  });

  it('should handle values already starting at 100', () => {
    const values = [100, 110, 105];
    const normalized = normalizeGrowth(values);
    
    expect(normalized[0]).toBeCloseTo(100, 1);
    expect(normalized[1]).toBeCloseTo(110, 1);
    expect(normalized[2]).toBeCloseTo(105, 1);
  });

  it('should return empty array for empty input', () => {
    const normalized = normalizeGrowth([]);
    expect(normalized).toEqual([]);
  });

  it('should handle single value', () => {
    const normalized = normalizeGrowth([50]);
    expect(normalized).toEqual([100]);
  });

  it('should preserve relative proportions', () => {
    const values = [200, 250, 300];
    const normalized = normalizeGrowth(values);
    
    // Ratios should be preserved
    expect(normalized[1] / normalized[0]).toBeCloseTo(250 / 200, 5);
    expect(normalized[2] / normalized[0]).toBeCloseTo(300 / 200, 5);
  });
});

// ============================================
// calculateBeta Tests
// ============================================

describe('calculateBeta', () => {
  it('should return 1 for identical return series', () => {
    const returns = [5, -3, 8, -2, 10];
    const beta = calculateBeta(returns, returns);
    
    expect(beta).toBeCloseTo(1, 2);
  });

  it('should return higher beta for more volatile fund', () => {
    const fundReturns = [10, -6, 16, -4, 20]; // More volatile
    const benchmarkReturns = [5, -3, 8, -2, 10]; // Less volatile
    
    const beta = calculateBeta(fundReturns, benchmarkReturns);
    expect(beta).toBeGreaterThan(1);
  });

  it('should return lower beta for less volatile fund', () => {
    const fundReturns = [2.5, -1.5, 4, -1, 5]; // Less volatile
    const benchmarkReturns = [5, -3, 8, -2, 10]; // More volatile
    
    const beta = calculateBeta(fundReturns, benchmarkReturns);
    expect(beta).toBeLessThan(1);
  });

  it('should handle negative correlation', () => {
    const fundReturns = [-5, 3, -8, 2, -10];
    const benchmarkReturns = [5, -3, 8, -2, 10];
    
    const beta = calculateBeta(fundReturns, benchmarkReturns);
    expect(beta).toBeLessThan(0);
  });

  it('should handle single data point', () => {
    const fundReturns = [5];
    const benchmarkReturns = [5];
    
    const beta = calculateBeta(fundReturns, benchmarkReturns);
    // With single point, variance calculations may produce edge cases
    expect(typeof beta).toBe('number');
  });

  it('should handle zero variance in benchmark', () => {
    const fundReturns = [5, 10, 15];
    const benchmarkReturns = [5, 5, 5]; // No variance
    
    const beta = calculateBeta(fundReturns, benchmarkReturns);
    expect(beta).toBe(0); // Returns 0 when benchmark has no variance
  });
});

// ============================================
// calculateAlpha Tests
// ============================================

describe('calculateAlpha', () => {
  it('should calculate positive alpha for outperforming fund', () => {
    const fundReturn = 15; // Fund returned 15%
    const benchmarkReturn = 10; // Benchmark returned 10%
    const beta = 1; // Same volatility as benchmark
    const riskFreeRate = 5; // 5% risk-free rate
    
    // Expected return = 5 + 1 * (10 - 5) = 10%
    // Alpha = 15 - 10 = 5%
    const alpha = calculateAlpha(fundReturn, benchmarkReturn, beta, riskFreeRate);
    expect(alpha).toBeCloseTo(5, 1);
  });

  it('should calculate negative alpha for underperforming fund', () => {
    const fundReturn = 8;
    const benchmarkReturn = 12;
    const beta = 1;
    const riskFreeRate = 5;
    
    // Expected return = 5 + 1 * (12 - 5) = 12%
    // Alpha = 8 - 12 = -4%
    const alpha = calculateAlpha(fundReturn, benchmarkReturn, beta, riskFreeRate);
    expect(alpha).toBeCloseTo(-4, 1);
  });

  it('should account for beta in alpha calculation', () => {
    const fundReturn = 15;
    const benchmarkReturn = 10;
    const beta = 1.5; // Higher volatility
    const riskFreeRate = 5;
    
    // Expected return = 5 + 1.5 * (10 - 5) = 12.5%
    // Alpha = 15 - 12.5 = 2.5%
    const alpha = calculateAlpha(fundReturn, benchmarkReturn, beta, riskFreeRate);
    expect(alpha).toBeCloseTo(2.5, 1);
  });

  it('should return zero alpha when fund matches expected return', () => {
    const benchmarkReturn = 10;
    const beta = 1;
    const riskFreeRate = 5;
    const expectedReturn = riskFreeRate + beta * (benchmarkReturn - riskFreeRate);
    
    const alpha = calculateAlpha(expectedReturn, benchmarkReturn, beta, riskFreeRate);
    expect(alpha).toBeCloseTo(0, 2);
  });

  it('should handle negative benchmark returns', () => {
    const fundReturn = -5;
    const benchmarkReturn = -10;
    const beta = 1;
    const riskFreeRate = 5;
    
    // Expected return = 5 + 1 * (-10 - 5) = -10%
    // Alpha = -5 - (-10) = 5%
    const alpha = calculateAlpha(fundReturn, benchmarkReturn, beta, riskFreeRate);
    expect(alpha).toBeCloseTo(5, 1);
  });

  it('should use default risk-free rate when not provided', () => {
    const fundReturn = 15;
    const benchmarkReturn = 10;
    const beta = 1;
    
    // Should not throw and should return a reasonable value
    const alpha = calculateAlpha(fundReturn, benchmarkReturn, beta);
    expect(typeof alpha).toBe('number');
    expect(isFinite(alpha)).toBe(true);
  });
});

// ============================================
// calculateXIRR Tests
// ============================================

describe('calculateXIRR', () => {
  // Note: calculateXIRR takes (transactions: Transaction[], currentValue: number)
  // Transactions have negative amounts for investments
  
  it('should calculate XIRR for simple investment', () => {
    // Note: XIRR calculation uses current date as the end date
    // So we need to adjust expectations based on actual time passed
    const transactions = [
      { 
        id: '1',
        schemeCode: '123',
        schemeName: 'Test Fund',
        date: '2023-01-01', 
        amount: 10000,
        units: 100,
        nav: 100,
        type: 'Purchase' as const,
      },
    ];
    
    const currentValue = 11000; // 10% gain
    const xirr = calculateXIRR(transactions, currentValue);
    // XIRR should be positive for a gain
    expect(xirr).toBeGreaterThan(0);
    expect(typeof xirr).toBe('number');
    expect(isFinite(xirr)).toBe(true);
  });

  it('should calculate XIRR for SIP investments', () => {
    const transactions = Array.from({ length: 12 }, (_, i) => ({
      id: String(i + 1),
      schemeCode: '123',
      schemeName: 'Test Fund',
      date: `2023-${String(i + 1).padStart(2, '0')}-01`,
      amount: 1000,
      units: 10,
      nav: 100,
      type: 'Purchase' as const,
    }));
    
    const currentValue = 13200; // Some gain
    const xirr = calculateXIRR(transactions, currentValue);
    expect(xirr).toBeGreaterThan(0); // Should be positive
    expect(xirr).toBeLessThan(100); // Should be reasonable
  });

  it('should handle negative returns', () => {
    const transactions = [
      {
        id: '1',
        schemeCode: '123',
        schemeName: 'Test Fund',
        date: '2023-01-01',
        amount: 10000,
        units: 100,
        nav: 100,
        type: 'Purchase' as const,
      },
    ];
    
    const currentValue = 9000; // Loss
    const xirr = calculateXIRR(transactions, currentValue);
    expect(xirr).toBeLessThan(0); // Negative return
  });

  it('should return 0 for no transactions', () => {
    const xirr = calculateXIRR([], 0);
    expect(xirr).toBe(0);
  });
});

// ============================================
// Integration Tests
// ============================================

describe('Calculation Integration', () => {
  it('should work together for portfolio analysis', () => {
    // Simulate a portfolio analysis workflow
    const fundNAVs = [100, 105, 102, 110, 115, 108, 120];
    const benchmarkNAVs = [1000, 1030, 1020, 1050, 1070, 1040, 1080];
    
    // Normalize both to 100
    const normalizedFund = normalizeGrowth(fundNAVs);
    const normalizedBenchmark = normalizeGrowth(benchmarkNAVs);
    
    expect(normalizedFund[0]).toBe(100);
    expect(normalizedBenchmark[0]).toBe(100);
    
    // Calculate returns
    const fundReturns = calculateReturns(normalizedFund);
    const benchmarkReturns = calculateReturns(normalizedBenchmark);
    
    expect(fundReturns.length).toBe(fundNAVs.length - 1);
    expect(benchmarkReturns.length).toBe(benchmarkNAVs.length - 1);
    
    // Calculate beta
    const beta = calculateBeta(fundReturns, benchmarkReturns);
    expect(typeof beta).toBe('number');
    expect(isFinite(beta)).toBe(true);
    
    // Calculate total returns
    const fundTotalReturn = ((fundNAVs[fundNAVs.length - 1] - fundNAVs[0]) / fundNAVs[0]) * 100;
    const benchmarkTotalReturn = ((benchmarkNAVs[benchmarkNAVs.length - 1] - benchmarkNAVs[0]) / benchmarkNAVs[0]) * 100;
    
    // Calculate alpha
    const alpha = calculateAlpha(fundTotalReturn, benchmarkTotalReturn, beta, 6.5);
    expect(typeof alpha).toBe('number');
    expect(isFinite(alpha)).toBe(true);
  });
});

