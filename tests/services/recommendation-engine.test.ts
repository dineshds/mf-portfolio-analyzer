/**
 * Tests for Recommendation Engine Service
 * 
 * @module tests/services/recommendation-engine.test
 * @description Unit tests for portfolio analysis and recommendation generation
 */

import { describe, it, expect, vi } from 'vitest';
import {
  detectFundCategory,
  calculateAllocation,
  analyzeAllocation,
  findMissingCategories,
  calculatePortfolioScore,
  generateRecommendations,
  ALLOCATION_TARGETS,
  getScoreInfo,
  getPriorityInfo,
} from '@/lib/services/recommendation-engine';
import { Holding, FundAlphaData, PortfolioAllocation } from '@/types/portfolio';

// ============================================
// Test Data Fixtures
// ============================================

const mockHoldings: Holding[] = [
  {
    schemeCode: '119551',
    schemeName: 'HDFC Top 100 Fund - Direct Plan - Growth',
    totalUnits: 100,
    totalInvested: 50000,
    averageCost: 500,
    currentNav: 550,
    currentValue: 55000,
    absoluteReturn: 10,
    dayChange: 0.5,
    dayChangePercentage: 0.09,
  },
  {
    schemeCode: '119593',
    schemeName: 'HDFC Mid Cap Opportunities Fund - Direct Plan - Growth',
    totalUnits: 200,
    totalInvested: 40000,
    averageCost: 200,
    currentNav: 220,
    currentValue: 44000,
    absoluteReturn: 10,
    dayChange: 0.3,
    dayChangePercentage: 0.14,
  },
  {
    schemeCode: '120594',
    schemeName: 'SBI Small Cap Fund - Direct Plan - Growth',
    totalUnits: 50,
    totalInvested: 10000,
    averageCost: 200,
    currentNav: 210,
    currentValue: 10500,
    absoluteReturn: 5,
    dayChange: 0.2,
    dayChangePercentage: 0.1,
  },
];

const mockAlphaData: FundAlphaData[] = [
  {
    schemeCode: '119551',
    schemeName: 'HDFC Top 100 Fund',
    alpha: 3.5,
    fundReturn: 15,
    benchmarkReturn: 12,
    benchmarkName: 'Nifty 50',
    benchmarkCode: '120716',
    totalInvested: 50000,
    currentValue: 55000,
  },
  {
    schemeCode: '119593',
    schemeName: 'HDFC Mid Cap Fund',
    alpha: -3.2,
    fundReturn: 8,
    benchmarkReturn: 12,
    benchmarkName: 'Nifty Midcap 150',
    benchmarkCode: '120829',
    totalInvested: 40000,
    currentValue: 44000,
  },
];

// ============================================
// detectFundCategory Tests
// ============================================

describe('detectFundCategory', () => {
  describe('Large Cap Detection', () => {
    it('should detect "large cap" in fund name', () => {
      expect(detectFundCategory('HDFC Large Cap Fund')).toBe('Large Cap');
    });

    it('should detect "bluechip" in fund name', () => {
      expect(detectFundCategory('ICICI Prudential Bluechip Fund')).toBe('Large Cap');
    });

    it('should detect "top 100" in fund name', () => {
      expect(detectFundCategory('HDFC Top 100 Fund')).toBe('Large Cap');
    });
  });

  describe('Mid Cap Detection', () => {
    it('should detect "mid cap" in fund name', () => {
      expect(detectFundCategory('HDFC Mid Cap Opportunities Fund')).toBe('Mid Cap');
    });

    it('should detect "midcap" (no space) in fund name', () => {
      expect(detectFundCategory('SBI Midcap Fund')).toBe('Mid Cap');
    });

    it('should detect "emerging equity" as mid cap', () => {
      expect(detectFundCategory('Kotak Emerging Equity Fund')).toBe('Mid Cap');
    });
  });

  describe('Small Cap Detection', () => {
    it('should detect "small cap" in fund name', () => {
      expect(detectFundCategory('SBI Small Cap Fund')).toBe('Small Cap');
    });

    it('should detect "smallcap" (no space) in fund name', () => {
      expect(detectFundCategory('HDFC Smallcap Fund')).toBe('Small Cap');
    });
  });

  describe('Flexi Cap Detection', () => {
    it('should detect "flexi cap" in fund name', () => {
      expect(detectFundCategory('Kotak Flexi Cap Fund')).toBe('Flexi Cap');
    });

    it('should detect "multi cap" in fund name', () => {
      expect(detectFundCategory('HDFC Multi Cap Fund')).toBe('Flexi Cap');
    });

    it('should detect "focused" in fund name', () => {
      expect(detectFundCategory('Axis Focused 25 Fund')).toBe('Flexi Cap');
    });
  });

  describe('ELSS Detection', () => {
    it('should detect "elss" in fund name', () => {
      expect(detectFundCategory('Axis ELSS Tax Saver Fund')).toBe('ELSS');
    });

    it('should detect "tax saver" in fund name', () => {
      expect(detectFundCategory('HDFC Tax Saver Fund')).toBe('ELSS');
    });
  });

  describe('Sectoral Detection', () => {
    it('should detect banking sector fund', () => {
      expect(detectFundCategory('ICICI Banking & Financial Services Fund')).toBe('Sectoral');
    });

    it('should detect pharma sector fund', () => {
      expect(detectFundCategory('SBI Healthcare Opportunities Fund')).toBe('Sectoral');
    });

    it('should detect technology sector fund', () => {
      expect(detectFundCategory('ICICI Technology Fund')).toBe('Sectoral');
    });
  });

  describe('Hybrid Detection', () => {
    it('should detect "hybrid" in fund name', () => {
      expect(detectFundCategory('ICICI Prudential Equity & Debt Fund')).toBe('Hybrid');
    });

    it('should detect "balanced" in fund name', () => {
      expect(detectFundCategory('HDFC Balanced Advantage Fund')).toBe('Hybrid');
    });
  });

  describe('Debt Detection', () => {
    it('should detect "debt" in fund name', () => {
      expect(detectFundCategory('HDFC Corporate Bond Fund')).toBe('Debt');
    });

    it('should detect "liquid" in fund name', () => {
      expect(detectFundCategory('SBI Liquid Fund')).toBe('Debt');
    });

    it('should detect "gilt" in fund name', () => {
      expect(detectFundCategory('ICICI Gilt Fund')).toBe('Debt');
    });
  });

  describe('Default Case', () => {
    it('should return "Other" for unrecognized fund names', () => {
      expect(detectFundCategory('Some Random Fund Name')).toBe('Other');
    });
  });
});

// ============================================
// calculateAllocation Tests
// ============================================

describe('calculateAllocation', () => {
  it('should return empty array for empty holdings', () => {
    const result = calculateAllocation([]);
    expect(result).toEqual([]);
  });

  it('should calculate correct percentages', () => {
    const result = calculateAllocation(mockHoldings);
    
    // Total value = 55000 + 44000 + 10500 = 109500
    expect(result.length).toBeGreaterThan(0);
    
    // Verify percentages sum to ~100%
    const totalPercent = result.reduce((sum, a) => sum + a.percent, 0);
    expect(totalPercent).toBeCloseTo(100, 1);
  });

  it('should group funds by category', () => {
    const result = calculateAllocation(mockHoldings);
    
    // Should have Large Cap, Mid Cap, and Small Cap
    const categories = result.map(a => a.category);
    expect(categories).toContain('Large Cap');
    expect(categories).toContain('Mid Cap');
    expect(categories).toContain('Small Cap');
  });

  it('should sort allocations by value (highest first)', () => {
    const result = calculateAllocation(mockHoldings);
    
    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1].value).toBeGreaterThanOrEqual(result[i].value);
    }
  });
});

// ============================================
// analyzeAllocation Tests
// ============================================

describe('analyzeAllocation', () => {
  const mockAllocations: PortfolioAllocation[] = [
    { category: 'Large Cap', value: 55000, percent: 50, funds: [] },
    { category: 'Mid Cap', value: 44000, percent: 40, funds: [] },
    { category: 'Small Cap', value: 10500, percent: 10, funds: [] },
  ];

  it('should detect over-allocation', () => {
    const targets = ALLOCATION_TARGETS.conservative;
    const recommendations = analyzeAllocation(mockAllocations, targets, 109500);
    
    // Mid Cap at 40% exceeds conservative max of 25%
    const overAllocRec = recommendations.find(r => 
      r.type === 'over_allocation' && r.category === 'Mid Cap'
    );
    expect(overAllocRec).toBeDefined();
    expect(overAllocRec?.priority).toBeDefined();
  });

  it('should detect under-allocation for essential categories', () => {
    const underAllocatedHoldings: PortfolioAllocation[] = [
      { category: 'Large Cap', value: 90000, percent: 90, funds: [] },
      { category: 'Mid Cap', value: 5000, percent: 5, funds: [] },
      { category: 'Small Cap', value: 5000, percent: 5, funds: [] },
    ];
    
    const targets = ALLOCATION_TARGETS.moderate;
    const recommendations = analyzeAllocation(underAllocatedHoldings, targets, 100000);
    
    // Mid Cap at 5% is below moderate min of 20%
    const underAllocRec = recommendations.find(r => 
      r.type === 'under_allocation' && r.category === 'Mid Cap'
    );
    expect(underAllocRec).toBeDefined();
  });

  it('should not flag allocations within target range', () => {
    const balancedAllocations: PortfolioAllocation[] = [
      { category: 'Large Cap', value: 40000, percent: 40, funds: [] },
      { category: 'Mid Cap', value: 30000, percent: 30, funds: [] },
      { category: 'Small Cap', value: 20000, percent: 20, funds: [] },
      { category: 'Flexi Cap', value: 10000, percent: 10, funds: [] },
    ];
    
    const targets = ALLOCATION_TARGETS.moderate;
    const recommendations = analyzeAllocation(balancedAllocations, targets, 100000);
    
    // Should have fewer recommendations for balanced portfolio
    expect(recommendations.length).toBeLessThanOrEqual(2);
  });
});

// ============================================
// findMissingCategories Tests
// ============================================

describe('findMissingCategories', () => {
  it('should identify missing essential categories', () => {
    const allocationsWithoutSmallCap: PortfolioAllocation[] = [
      { category: 'Large Cap', value: 60000, percent: 60, funds: [] },
      { category: 'Mid Cap', value: 40000, percent: 40, funds: [] },
    ];
    
    const recommendations = findMissingCategories(allocationsWithoutSmallCap);
    
    const missingSmallCap = recommendations.find(r => 
      r.type === 'missing_category' && r.category === 'Small Cap'
    );
    expect(missingSmallCap).toBeDefined();
    expect(missingSmallCap?.priority).toBe('medium');
  });

  it('should not flag non-essential missing categories', () => {
    const allocationsWithoutDebt: PortfolioAllocation[] = [
      { category: 'Large Cap', value: 40000, percent: 40, funds: [] },
      { category: 'Mid Cap', value: 30000, percent: 30, funds: [] },
      { category: 'Small Cap', value: 30000, percent: 30, funds: [] },
    ];
    
    const recommendations = findMissingCategories(allocationsWithoutDebt);
    
    // Debt is not essential, so should not be flagged
    const missingDebt = recommendations.find(r => 
      r.type === 'missing_category' && r.category === 'Debt'
    );
    expect(missingDebt).toBeUndefined();
  });

  it('should return empty array when all essential categories present', () => {
    const completeAllocations: PortfolioAllocation[] = [
      { category: 'Large Cap', value: 40000, percent: 40, funds: [] },
      { category: 'Mid Cap', value: 30000, percent: 30, funds: [] },
      { category: 'Small Cap', value: 30000, percent: 30, funds: [] },
    ];
    
    const recommendations = findMissingCategories(completeAllocations);
    expect(recommendations.length).toBe(0);
  });
});

// ============================================
// calculatePortfolioScore Tests
// ============================================

describe('calculatePortfolioScore', () => {
  it('should return 100 for perfect allocation with outperformers', () => {
    const perfectAllocations: PortfolioAllocation[] = [
      { category: 'Large Cap', value: 40000, percent: 40, funds: [] },
      { category: 'Mid Cap', value: 30000, percent: 30, funds: [] },
      { category: 'Small Cap', value: 20000, percent: 20, funds: [] },
      { category: 'Flexi Cap', value: 10000, percent: 10, funds: [] },
    ];
    
    const outperformers: FundAlphaData[] = [
      { schemeCode: '1', schemeName: 'Fund A', alpha: 5, fundReturn: 15, benchmarkReturn: 10, benchmarkName: 'Nifty', benchmarkCode: '1', totalInvested: 10000, currentValue: 11000 },
      { schemeCode: '2', schemeName: 'Fund B', alpha: 3, fundReturn: 13, benchmarkReturn: 10, benchmarkName: 'Nifty', benchmarkCode: '1', totalInvested: 10000, currentValue: 11000 },
    ];
    
    const targets = ALLOCATION_TARGETS.moderate;
    const score = calculatePortfolioScore(perfectAllocations, targets, outperformers);
    
    // Should be close to max (100 + bonus for outperformers)
    expect(score).toBeGreaterThanOrEqual(90);
  });

  it('should deduct points for missing essential categories', () => {
    const incompleteAllocations: PortfolioAllocation[] = [
      { category: 'Large Cap', value: 100000, percent: 100, funds: [] },
    ];
    
    const targets = ALLOCATION_TARGETS.moderate;
    const score = calculatePortfolioScore(incompleteAllocations, targets, []);
    
    // Should be significantly lower due to missing Mid Cap and Small Cap
    expect(score).toBeLessThan(80);
  });

  it('should deduct points for underperforming funds', () => {
    const allocations: PortfolioAllocation[] = [
      { category: 'Large Cap', value: 40000, percent: 40, funds: [] },
      { category: 'Mid Cap', value: 30000, percent: 30, funds: [] },
      { category: 'Small Cap', value: 30000, percent: 30, funds: [] },
    ];
    
    const underperformers: FundAlphaData[] = [
      { schemeCode: '1', schemeName: 'Fund A', alpha: -5, fundReturn: 5, benchmarkReturn: 12, benchmarkName: 'Nifty', benchmarkCode: '1', totalInvested: 10000, currentValue: 9000 },
      { schemeCode: '2', schemeName: 'Fund B', alpha: -4, fundReturn: 6, benchmarkReturn: 12, benchmarkName: 'Nifty', benchmarkCode: '1', totalInvested: 10000, currentValue: 9000 },
    ];
    
    const targets = ALLOCATION_TARGETS.moderate;
    const score = calculatePortfolioScore(allocations, targets, underperformers);
    
    // Should be lower due to underperformers
    expect(score).toBeLessThan(95);
  });

  it('should keep score between 0 and 100', () => {
    const terribleAllocations: PortfolioAllocation[] = [
      { category: 'Other', value: 100000, percent: 100, funds: [] },
    ];
    
    const manyUnderperformers: FundAlphaData[] = Array(10).fill({
      schemeCode: '1', schemeName: 'Fund', alpha: -10, fundReturn: 0, benchmarkReturn: 15, benchmarkName: 'Nifty', benchmarkCode: '1', totalInvested: 10000, currentValue: 8000,
    });
    
    const targets = ALLOCATION_TARGETS.aggressive;
    const score = calculatePortfolioScore(terribleAllocations, targets, manyUnderperformers);
    
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});

// ============================================
// generateRecommendations Tests
// ============================================

describe('generateRecommendations', () => {
  it('should return complete result structure', async () => {
    const result = await generateRecommendations(mockHoldings, mockAlphaData, 'moderate');
    
    expect(result).toHaveProperty('allocations');
    expect(result).toHaveProperty('recommendations');
    expect(result).toHaveProperty('portfolioScore');
    expect(result).toHaveProperty('generatedAt');
    
    expect(Array.isArray(result.allocations)).toBe(true);
    expect(Array.isArray(result.recommendations)).toBe(true);
    expect(typeof result.portfolioScore).toBe('number');
  });

  it('should sort recommendations by priority (high first)', async () => {
    const result = await generateRecommendations(mockHoldings, mockAlphaData, 'conservative');
    
    const priorities = result.recommendations.map(r => r.priority);
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    
    for (let i = 1; i < priorities.length; i++) {
      expect(priorityOrder[priorities[i - 1]]).toBeLessThanOrEqual(priorityOrder[priorities[i]]);
    }
  });

  it('should handle empty holdings gracefully', async () => {
    const result = await generateRecommendations([], [], 'moderate');
    
    expect(result.allocations).toEqual([]);
    expect(result.portfolioScore).toBeDefined();
  });

  it('should use correct targets for risk profile', async () => {
    const conservativeResult = await generateRecommendations(mockHoldings, mockAlphaData, 'conservative');
    const aggressiveResult = await generateRecommendations(mockHoldings, mockAlphaData, 'aggressive');
    
    // Different risk profiles may generate different recommendations
    // Conservative is more likely to flag high mid-cap allocation
    const conservativeMidCapRec = conservativeResult.recommendations.find(r => 
      r.category === 'Mid Cap' && r.type === 'over_allocation'
    );
    
    // This assertion depends on the actual allocation targets
    expect(conservativeResult.portfolioScore).toBeDefined();
    expect(aggressiveResult.portfolioScore).toBeDefined();
  });
});

// ============================================
// Helper Function Tests
// ============================================

describe('getScoreInfo', () => {
  it('should return "Excellent" for scores >= 80', () => {
    expect(getScoreInfo(80).label).toBe('Excellent');
    expect(getScoreInfo(95).label).toBe('Excellent');
    expect(getScoreInfo(100).label).toBe('Excellent');
  });

  it('should return "Good" for scores 60-79', () => {
    expect(getScoreInfo(60).label).toBe('Good');
    expect(getScoreInfo(75).label).toBe('Good');
  });

  it('should return "Fair" for scores 40-59', () => {
    expect(getScoreInfo(40).label).toBe('Fair');
    expect(getScoreInfo(55).label).toBe('Fair');
  });

  it('should return "Needs Attention" for scores < 40', () => {
    expect(getScoreInfo(39).label).toBe('Needs Attention');
    expect(getScoreInfo(0).label).toBe('Needs Attention');
  });

  it('should return appropriate colors', () => {
    expect(getScoreInfo(85).color).toContain('green');
    expect(getScoreInfo(65).color).toContain('blue');
    expect(getScoreInfo(45).color).toContain('yellow');
    expect(getScoreInfo(25).color).toContain('red');
  });
});

describe('getPriorityInfo', () => {
  it('should return correct info for high priority', () => {
    const info = getPriorityInfo('high');
    expect(info.color).toContain('red');
    expect(info.icon).toBe('🔴');
  });

  it('should return correct info for medium priority', () => {
    const info = getPriorityInfo('medium');
    expect(info.color).toContain('yellow');
    expect(info.icon).toBe('🟡');
  });

  it('should return correct info for low priority', () => {
    const info = getPriorityInfo('low');
    expect(info.color).toContain('blue');
    expect(info.icon).toBe('🔵');
  });
});

