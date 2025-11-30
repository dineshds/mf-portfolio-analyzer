// AI-Powered Recommendation Engine
// Analyzes portfolio and generates actionable recommendations

import {
  Holding,
  FundCategory,
  AllocationTarget,
  Recommendation,
  RecommendationType,
  PortfolioAllocation,
  RecommendationResult,
  RiskProfile,
  FundAlphaData,
} from "@/types/portfolio";

// ==========================================
// Default Allocation Targets by Risk Profile
// ==========================================

export const ALLOCATION_TARGETS: Record<RiskProfile, AllocationTarget[]> = {
  conservative: [
    { category: 'Large Cap', minPercent: 40, maxPercent: 60, idealPercent: 50 },
    { category: 'Mid Cap', minPercent: 10, maxPercent: 25, idealPercent: 20 },
    { category: 'Small Cap', minPercent: 0, maxPercent: 15, idealPercent: 10 },
    { category: 'Flexi Cap', minPercent: 0, maxPercent: 20, idealPercent: 10 },
    { category: 'Debt', minPercent: 5, maxPercent: 20, idealPercent: 10 },
    { category: 'Hybrid', minPercent: 0, maxPercent: 15, idealPercent: 0 },
    { category: 'ELSS', minPercent: 0, maxPercent: 20, idealPercent: 0 },
    { category: 'Sectoral', minPercent: 0, maxPercent: 10, idealPercent: 0 },
    { category: 'Other', minPercent: 0, maxPercent: 10, idealPercent: 0 },
  ],
  moderate: [
    { category: 'Large Cap', minPercent: 30, maxPercent: 50, idealPercent: 40 },
    { category: 'Mid Cap', minPercent: 20, maxPercent: 40, idealPercent: 30 },
    { category: 'Small Cap', minPercent: 10, maxPercent: 25, idealPercent: 20 },
    { category: 'Flexi Cap', minPercent: 0, maxPercent: 20, idealPercent: 10 },
    { category: 'Debt', minPercent: 0, maxPercent: 10, idealPercent: 0 },
    { category: 'Hybrid', minPercent: 0, maxPercent: 10, idealPercent: 0 },
    { category: 'ELSS', minPercent: 0, maxPercent: 20, idealPercent: 0 },
    { category: 'Sectoral', minPercent: 0, maxPercent: 15, idealPercent: 0 },
    { category: 'Other', minPercent: 0, maxPercent: 10, idealPercent: 0 },
  ],
  aggressive: [
    { category: 'Large Cap', minPercent: 20, maxPercent: 40, idealPercent: 30 },
    { category: 'Mid Cap', minPercent: 25, maxPercent: 45, idealPercent: 35 },
    { category: 'Small Cap', minPercent: 15, maxPercent: 35, idealPercent: 25 },
    { category: 'Flexi Cap', minPercent: 0, maxPercent: 20, idealPercent: 10 },
    { category: 'Debt', minPercent: 0, maxPercent: 5, idealPercent: 0 },
    { category: 'Hybrid', minPercent: 0, maxPercent: 5, idealPercent: 0 },
    { category: 'ELSS', minPercent: 0, maxPercent: 20, idealPercent: 0 },
    { category: 'Sectoral', minPercent: 0, maxPercent: 20, idealPercent: 0 },
    { category: 'Other', minPercent: 0, maxPercent: 10, idealPercent: 0 },
  ],
};

// Categories that are essential for a diversified portfolio
const ESSENTIAL_CATEGORIES: FundCategory[] = ['Large Cap', 'Mid Cap', 'Small Cap'];

// ==========================================
// Category Detection from Fund Name
// ==========================================

export function detectFundCategory(fundName: string): FundCategory {
  const name = fundName.toLowerCase();
  
  // Small Cap detection (check first - more specific)
  if (
    name.includes('small cap') ||
    name.includes('smallcap') ||
    name.includes('small-cap') ||
    name.includes('emerging businesses')
  ) {
    return 'Small Cap';
  }
  
  // Mid Cap detection
  if (
    name.includes('mid cap') ||
    name.includes('midcap') ||
    name.includes('mid-cap') ||
    name.includes('emerging equity') ||
    /\bmid\s*cap\b/i.test(fundName)
  ) {
    return 'Mid Cap';
  }
  
  // Large Cap detection
  if (
    name.includes('large cap') ||
    name.includes('largecap') ||
    name.includes('large-cap') ||
    name.includes('bluechip') ||
    name.includes('blue chip') ||
    name.includes('top 100') ||
    name.includes('top100') ||
    name.includes('frontline')
  ) {
    return 'Large Cap';
  }
  
  // Flexi Cap / Multi Cap detection
  if (
    name.includes('flexi cap') ||
    name.includes('flexicap') ||
    name.includes('flexi-cap') ||
    name.includes('multi cap') ||
    name.includes('multicap') ||
    name.includes('multi-cap') ||
    name.includes('focused')
  ) {
    return 'Flexi Cap';
  }
  
  // ELSS detection
  if (
    name.includes('elss') ||
    name.includes('tax saver') ||
    name.includes('tax saving') ||
    name.includes('taxsaver')
  ) {
    return 'ELSS';
  }
  
  // Sectoral/Thematic detection
  if (
    name.includes('banking') ||
    name.includes('pharma') ||
    name.includes('healthcare') ||
    name.includes('technology') ||
    name.includes('infrastructure') ||
    name.includes('consumption') ||
    name.includes('manufacturing') ||
    name.includes('sectoral') ||
    name.includes('thematic') ||
    name.includes('psu') ||
    name.includes('mnc')
  ) {
    return 'Sectoral';
  }
  
  // Hybrid detection
  if (
    name.includes('hybrid') ||
    name.includes('balanced') ||
    name.includes('equity & debt') ||
    name.includes('aggressive hybrid') ||
    name.includes('conservative hybrid') ||
    name.includes('dynamic asset')
  ) {
    return 'Hybrid';
  }
  
  // Debt detection
  if (
    name.includes('debt') ||
    name.includes('bond') ||
    name.includes('gilt') ||
    name.includes('liquid') ||
    name.includes('money market') ||
    name.includes('overnight') ||
    name.includes('ultra short') ||
    name.includes('short term') ||
    name.includes('medium term') ||
    name.includes('long term') ||
    name.includes('corporate bond') ||
    name.includes('credit risk')
  ) {
    return 'Debt';
  }
  
  // Large & Mid Cap
  if (
    name.includes('large & mid') ||
    name.includes('large and mid') ||
    name.includes('large&mid')
  ) {
    return 'Flexi Cap'; // Treat as Flexi Cap for allocation purposes
  }
  
  return 'Other';
}

// ==========================================
// Allocation Analysis
// ==========================================

export function calculateAllocation(holdings: Holding[]): PortfolioAllocation[] {
  const totalValue = holdings.reduce((sum, h) => sum + h.currentValue, 0);
  
  if (totalValue === 0) {
    return [];
  }
  
  // Group holdings by category
  const categoryMap = new Map<FundCategory, { value: number; funds: Array<{ code: string; name: string; value: number }> }>();
  
  for (const holding of holdings) {
    const category = detectFundCategory(holding.schemeName);
    
    if (!categoryMap.has(category)) {
      categoryMap.set(category, { value: 0, funds: [] });
    }
    
    const entry = categoryMap.get(category)!;
    entry.value += holding.currentValue;
    entry.funds.push({
      code: holding.schemeCode,
      name: holding.schemeName,
      value: holding.currentValue,
    });
  }
  
  // Convert to array with percentages
  const allocations: PortfolioAllocation[] = [];
  
  for (const [category, data] of categoryMap) {
    allocations.push({
      category,
      value: data.value,
      percent: (data.value / totalValue) * 100,
      funds: data.funds.sort((a, b) => b.value - a.value),
    });
  }
  
  // Sort by value (highest first)
  allocations.sort((a, b) => b.value - a.value);
  
  return allocations;
}

// ==========================================
// Analyze Allocation vs Targets
// ==========================================

export function analyzeAllocation(
  allocations: PortfolioAllocation[],
  targets: AllocationTarget[],
  totalValue: number
): Recommendation[] {
  const recommendations: Recommendation[] = [];
  
  // Create a map for quick lookup
  const allocationMap = new Map<FundCategory, PortfolioAllocation>();
  for (const alloc of allocations) {
    allocationMap.set(alloc.category, alloc);
  }
  
  for (const target of targets) {
    const current = allocationMap.get(target.category);
    const currentPercent = current?.percent || 0;
    
    // Check for over-allocation
    if (currentPercent > target.maxPercent) {
      const excessPercent = currentPercent - target.idealPercent;
      const excessAmount = (excessPercent / 100) * totalValue;
      
      recommendations.push({
        id: `over_${target.category.replace(/\s+/g, '_').toLowerCase()}`,
        type: 'over_allocation',
        priority: excessPercent > 15 ? 'high' : excessPercent > 10 ? 'medium' : 'low',
        title: `${target.category} Over-Allocation`,
        description: `Your ${target.category} allocation is ${currentPercent.toFixed(1)}%, which exceeds the recommended maximum of ${target.maxPercent}%. Consider reducing by ${formatCurrency(excessAmount)}.`,
        actionable: true,
        category: target.category,
        currentPercent,
        targetPercent: target.idealPercent,
        amountToAdjust: -excessAmount,
      });
    }
    
    // Check for under-allocation (only for essential categories)
    if (currentPercent < target.minPercent && ESSENTIAL_CATEGORIES.includes(target.category)) {
      const deficitPercent = target.idealPercent - currentPercent;
      const deficitAmount = (deficitPercent / 100) * totalValue;
      
      recommendations.push({
        id: `under_${target.category.replace(/\s+/g, '_').toLowerCase()}`,
        type: 'under_allocation',
        priority: deficitPercent > 15 ? 'high' : deficitPercent > 10 ? 'medium' : 'low',
        title: `${target.category} Under-Allocation`,
        description: `Your ${target.category} allocation is only ${currentPercent.toFixed(1)}%, below the recommended minimum of ${target.minPercent}%. Consider adding ${formatCurrency(deficitAmount)}.`,
        actionable: true,
        category: target.category,
        currentPercent,
        targetPercent: target.idealPercent,
        amountToAdjust: deficitAmount,
      });
    }
  }
  
  return recommendations;
}

// ==========================================
// Find Missing Categories
// ==========================================

export function findMissingCategories(
  allocations: PortfolioAllocation[],
  suggestedFunds?: Array<{ code: string; name: string; return1Y: number; category?: string }>
): Recommendation[] {
  const recommendations: Recommendation[] = [];
  const existingCategories = new Set(allocations.map(a => a.category));
  
  for (const category of ESSENTIAL_CATEGORIES) {
    if (!existingCategories.has(category)) {
      // Find suggested funds for this category
      const categoryFunds = suggestedFunds?.filter(f => 
        f.category === category || detectFundCategory(f.name) === category
      ).slice(0, 3) || [];
      
      recommendations.push({
        id: `missing_${category.replace(/\s+/g, '_').toLowerCase()}`,
        type: 'missing_category',
        priority: 'medium',
        title: `No ${category} Funds`,
        description: `Your portfolio doesn't have any ${category} funds. Adding ${category} exposure can improve diversification.`,
        actionable: true,
        category,
        currentPercent: 0,
        suggestedFunds: categoryFunds.length > 0 ? categoryFunds : undefined,
      });
    }
  }
  
  return recommendations;
}

// ==========================================
// Find Better Alternatives for Underperformers
// ==========================================

export function findBetterAlternatives(
  alphaData: FundAlphaData[],
  topFundsByCategory: Map<FundCategory, Array<{ code: string; name: string; return1Y: number }>>
): Recommendation[] {
  const recommendations: Recommendation[] = [];
  
  // Find underperformers (negative alpha)
  const underperformers = alphaData.filter(f => f.alpha < -2);
  
  for (const fund of underperformers) {
    const category = detectFundCategory(fund.schemeName);
    const topFunds = topFundsByCategory.get(category) || [];
    
    // Filter out the current fund and get top 3
    const alternatives = topFunds
      .filter(f => f.code !== fund.schemeCode)
      .filter(f => f.name.toLowerCase().includes('direct')) // Prefer Direct plans
      .slice(0, 3);
    
    if (alternatives.length > 0 && alternatives[0].return1Y > fund.fundReturn + 2) {
      recommendations.push({
        id: `alternative_${fund.schemeCode}`,
        type: 'better_alternative',
        priority: fund.alpha < -5 ? 'high' : 'medium',
        title: `Better Alternative Available`,
        description: `${truncateName(fund.schemeName, 30)} has underperformed its benchmark by ${Math.abs(fund.alpha).toFixed(1)}%. Consider switching to a better-performing fund in the same category.`,
        actionable: true,
        category,
        currentFund: {
          code: fund.schemeCode,
          name: fund.schemeName,
          return1Y: fund.fundReturn,
          alpha: fund.alpha,
        },
        suggestedFunds: alternatives,
      });
    }
  }
  
  return recommendations;
}

// ==========================================
// Calculate Portfolio Health Score
// ==========================================

export function calculatePortfolioScore(
  allocations: PortfolioAllocation[],
  targets: AllocationTarget[],
  alphaData: FundAlphaData[]
): number {
  let score = 100;
  
  // Deduct points for allocation issues
  const allocationMap = new Map<FundCategory, number>();
  for (const alloc of allocations) {
    allocationMap.set(alloc.category, alloc.percent);
  }
  
  for (const target of targets) {
    const current = allocationMap.get(target.category) || 0;
    
    if (current > target.maxPercent) {
      score -= Math.min(15, (current - target.maxPercent) * 0.5);
    } else if (current < target.minPercent && ESSENTIAL_CATEGORIES.includes(target.category)) {
      score -= Math.min(15, (target.minPercent - current) * 0.5);
    }
  }
  
  // Deduct points for missing essential categories
  const existingCategories = new Set(allocations.map(a => a.category));
  for (const category of ESSENTIAL_CATEGORIES) {
    if (!existingCategories.has(category)) {
      score -= 10;
    }
  }
  
  // Deduct points for underperforming funds
  const underperformers = alphaData.filter(f => f.alpha < -2);
  score -= Math.min(20, underperformers.length * 5);
  
  // Bonus for outperformers
  const outperformers = alphaData.filter(f => f.alpha > 2);
  score += Math.min(10, outperformers.length * 2);
  
  return Math.max(0, Math.min(100, Math.round(score)));
}

// ==========================================
// Main Entry Point: Generate All Recommendations
// ==========================================

export async function generateRecommendations(
  holdings: Holding[],
  alphaData: FundAlphaData[],
  riskProfile: RiskProfile = 'moderate',
  topFundsByCategory?: Map<FundCategory, Array<{ code: string; name: string; return1Y: number }>>
): Promise<RecommendationResult> {
  const totalValue = holdings.reduce((sum, h) => sum + h.currentValue, 0);
  const targets = ALLOCATION_TARGETS[riskProfile];
  
  // Calculate current allocation
  const allocations = calculateAllocation(holdings);
  
  // Generate recommendations
  const allocationRecs = analyzeAllocation(allocations, targets, totalValue);
  const missingRecs = findMissingCategories(allocations);
  const alternativeRecs = topFundsByCategory 
    ? findBetterAlternatives(alphaData, topFundsByCategory)
    : [];
  
  // Combine and sort by priority
  const allRecommendations = [...allocationRecs, ...missingRecs, ...alternativeRecs];
  
  // Sort: high priority first, then medium, then low
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  allRecommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  
  // Calculate portfolio score
  const portfolioScore = calculatePortfolioScore(allocations, targets, alphaData);
  
  return {
    allocations,
    recommendations: allRecommendations,
    portfolioScore,
    generatedAt: new Date().toISOString(),
  };
}

// ==========================================
// Helper Functions
// ==========================================

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.abs(value));
}

function truncateName(name: string, maxLength: number): string {
  if (name.length <= maxLength) return name;
  return name.substring(0, maxLength - 3) + '...';
}

// ==========================================
// Get Score Color and Label
// ==========================================

export function getScoreInfo(score: number): { color: string; label: string; bgColor: string } {
  if (score >= 80) {
    return { color: 'text-green-600', label: 'Excellent', bgColor: 'bg-green-100' };
  } else if (score >= 60) {
    return { color: 'text-blue-600', label: 'Good', bgColor: 'bg-blue-100' };
  } else if (score >= 40) {
    return { color: 'text-yellow-600', label: 'Fair', bgColor: 'bg-yellow-100' };
  } else {
    return { color: 'text-red-600', label: 'Needs Attention', bgColor: 'bg-red-100' };
  }
}

// ==========================================
// Get Priority Color
// ==========================================

export function getPriorityInfo(priority: 'high' | 'medium' | 'low'): { color: string; bgColor: string; icon: string } {
  switch (priority) {
    case 'high':
      return { color: 'text-red-600', bgColor: 'bg-red-100', icon: '🔴' };
    case 'medium':
      return { color: 'text-yellow-600', bgColor: 'bg-yellow-100', icon: '🟡' };
    case 'low':
      return { color: 'text-blue-600', bgColor: 'bg-blue-100', icon: '🔵' };
  }
}

