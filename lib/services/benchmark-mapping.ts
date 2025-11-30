// Benchmark mapping for mutual fund performance analysis
// Maps fund categories to appropriate benchmark indices

export interface BenchmarkInfo {
  schemeCode: string;
  name: string;
  description: string;
}

// Available benchmark indices on MFapi.in
export const BENCHMARK_INDICES: Record<string, BenchmarkInfo> = {
  // Equity Indices
  NIFTY_50: {
    schemeCode: "120716",
    name: "Nifty 50",
    description: "Top 50 large cap companies",
  },
  NIFTY_NEXT_50: {
    schemeCode: "120830",
    name: "Nifty Next 50",
    description: "Next 50 large cap companies (51-100)",
  },
  NIFTY_500: {
    schemeCode: "120828",
    name: "Nifty 500",
    description: "Broad market index covering 500+ companies",
  },
  NIFTY_MIDCAP_150: {
    schemeCode: "120829",
    name: "Nifty Midcap 150",
    description: "Mid cap benchmark index",
  },
  NIFTY_SMALLCAP_250: {
    schemeCode: "120835",
    name: "Nifty Smallcap 250",
    description: "Small cap benchmark index",
  },
  BSE_SENSEX: {
    schemeCode: "120684",
    name: "BSE Sensex",
    description: "BSE 30 companies benchmark",
  },
};

// Specific fund to benchmark mapping (for known popular funds)
export const SPECIFIC_FUND_BENCHMARKS: Record<string, string> = {
  // HDFC Funds
  "119551": "NIFTY_50", // HDFC Top 100 → Nifty 50
  "119593": "NIFTY_MIDCAP_150", // HDFC Mid Cap → Nifty Midcap 150
  "119592": "NIFTY_SMALLCAP_250", // HDFC Small Cap → Nifty Smallcap 250
  "119598": "NIFTY_500", // HDFC Flexi Cap → Nifty 500

  // SBI Funds
  "125497": "NIFTY_50", // SBI Bluechip → Nifty 50
  "120593": "NIFTY_MIDCAP_150", // SBI Midcap Direct → Nifty Midcap 150
  "119528": "NIFTY_MIDCAP_150", // SBI Midcap Regular → Nifty Midcap 150
  "120594": "NIFTY_SMALLCAP_250", // SBI Small Cap → Nifty Smallcap 250
  "120584": "NIFTY_500", // SBI Flexi Cap → Nifty 500

  // ICICI Prudential
  "120503": "NIFTY_50", // ICICI Bluechip → Nifty 50
  "120506": "NIFTY_MIDCAP_150", // ICICI Midcap Direct → Nifty Midcap 150
  "100040": "NIFTY_MIDCAP_150", // ICICI Midcap Regular → Nifty Midcap 150
  "120837": "NIFTY_SMALLCAP_250", // ICICI Smallcap → Nifty Smallcap 250

  // Axis Funds
  "120716": "NIFTY_50", // Axis Bluechip → Nifty 50
  "119300": "NIFTY_MIDCAP_150", // Axis Midcap Direct → Nifty Midcap 150
  "112618": "NIFTY_MIDCAP_150", // Axis Midcap Regular → Nifty Midcap 150
  "120831": "NIFTY_SMALLCAP_250", // Axis Small Cap → Nifty Smallcap 250

  // Nippon India
  "118632": "NIFTY_50", // Nippon Large Cap → Nifty 50
  "118989": "NIFTY_MIDCAP_150", // Nippon Growth (Mid Cap) Direct → Nifty Midcap 150
  "100493": "NIFTY_MIDCAP_150", // Nippon Growth (Mid Cap) Regular → Nifty Midcap 150
  "118590": "NIFTY_SMALLCAP_250", // Nippon Small Cap → Nifty Smallcap 250

  // Kotak Funds
  "135753": "NIFTY_MIDCAP_150", // Kotak Emerging Equity (Mid Cap) → Nifty Midcap 150
  "135791": "NIFTY_50", // Kotak Bluechip → Nifty 50

  // DSP Funds
  "120475": "NIFTY_MIDCAP_150", // DSP Midcap Direct → Nifty Midcap 150
  "112144": "NIFTY_MIDCAP_150", // DSP Midcap Regular → Nifty Midcap 150

  // Motilal Oswal
  "118552": "NIFTY_MIDCAP_150", // Motilal Oswal Midcap → Nifty Midcap 150

  // Invesco
  "119244": "NIFTY_MIDCAP_150", // Invesco India Mid Cap → Nifty Midcap 150

  // Edelweiss
  "118572": "NIFTY_MIDCAP_150", // Edelweiss Mid Cap → Nifty Midcap 150
};

/**
 * Get benchmark based on fund category (from AMFI data)
 */
export function getBenchmarkForCategory(category: string): BenchmarkInfo {
  const categoryLower = category.toLowerCase();

  // Large Cap funds
  if (
    categoryLower.includes("large cap") ||
    categoryLower.includes("bluechip") ||
    categoryLower.includes("blue chip") ||
    categoryLower.includes("top 100") ||
    categoryLower.includes("largecap")
  ) {
    return BENCHMARK_INDICES.NIFTY_50;
  }

  // Mid Cap funds (expanded detection)
  if (
    categoryLower.includes("mid cap") ||
    categoryLower.includes("midcap") ||
    categoryLower.includes("mid-cap") ||
    categoryLower.includes("mid cap fund") ||
    /\bmid\s*cap\b/i.test(category) // Word boundary check
  ) {
    return BENCHMARK_INDICES.NIFTY_MIDCAP_150;
  }

  // Small Cap funds
  if (
    categoryLower.includes("small cap") ||
    categoryLower.includes("smallcap") ||
    categoryLower.includes("small-cap")
  ) {
    return BENCHMARK_INDICES.NIFTY_SMALLCAP_250;
  }

  // Flexi Cap / Multi Cap funds (use broad market index)
  if (
    categoryLower.includes("flexi cap") ||
    categoryLower.includes("flexicap") ||
    categoryLower.includes("multi cap") ||
    categoryLower.includes("multicap") ||
    categoryLower.includes("diversified")
  ) {
    return BENCHMARK_INDICES.NIFTY_500;
  }

  // Large & Mid Cap funds
  if (
    categoryLower.includes("large & mid") ||
    categoryLower.includes("large and mid") ||
    categoryLower.includes("large&mid")
  ) {
    return BENCHMARK_INDICES.NIFTY_500;
  }

  // ELSS (typically large cap focused)
  if (
    categoryLower.includes("elss") ||
    categoryLower.includes("tax saver") ||
    categoryLower.includes("tax saving")
  ) {
    return BENCHMARK_INDICES.NIFTY_50;
  }

  // Index funds - use Nifty 500 as general benchmark
  if (categoryLower.includes("index")) {
    return BENCHMARK_INDICES.NIFTY_500;
  }

  // Sectoral/Thematic funds - use Nifty 500 as default
  if (
    categoryLower.includes("sector") ||
    categoryLower.includes("thematic") ||
    categoryLower.includes("banking") ||
    categoryLower.includes("pharma") ||
    categoryLower.includes("technology") ||
    categoryLower.includes("infrastructure")
  ) {
    return BENCHMARK_INDICES.NIFTY_500;
  }

  // Hybrid funds - use Nifty 50 as equity benchmark
  if (
    categoryLower.includes("hybrid") ||
    categoryLower.includes("balanced") ||
    categoryLower.includes("equity & debt")
  ) {
    return BENCHMARK_INDICES.NIFTY_50;
  }

  // Default to Nifty 50 for equity funds
  return BENCHMARK_INDICES.NIFTY_50;
}

/**
 * Get benchmark based on fund name (alternative/fallback approach)
 */
export function getBenchmarkFromFundName(fundName: string): BenchmarkInfo {
  const nameLower = fundName.toLowerCase();

  // Small Cap detection (check first as it's most specific)
  if (
    nameLower.includes("small cap") ||
    nameLower.includes("smallcap") ||
    nameLower.includes("small-cap") ||
    nameLower.includes("small cap fund")
  ) {
    return BENCHMARK_INDICES.NIFTY_SMALLCAP_250;
  }

  // Mid Cap detection (expanded patterns)
  if (
    nameLower.includes("mid cap") ||
    nameLower.includes("midcap") ||
    nameLower.includes("mid-cap") ||
    nameLower.includes("midcap opportunities") ||
    nameLower.includes("magnum midcap") ||
    nameLower.includes("mid cap fund") ||
    nameLower.includes("emerging equity") || // Kotak uses this name for mid cap
    nameLower.includes("midcap fund") ||
    /\bmid\s*cap\b/i.test(fundName) // Word boundary check for "mid cap"
  ) {
    return BENCHMARK_INDICES.NIFTY_MIDCAP_150;
  }

  // Large Cap detection
  if (
    nameLower.includes("large cap") ||
    nameLower.includes("bluechip") ||
    nameLower.includes("blue chip") ||
    nameLower.includes("top 100") ||
    nameLower.includes("large cap fund")
  ) {
    return BENCHMARK_INDICES.NIFTY_50;
  }

  // Flexi/Multi Cap detection
  if (
    nameLower.includes("flexi") ||
    nameLower.includes("multi cap") ||
    nameLower.includes("multicap") ||
    nameLower.includes("flexicap")
  ) {
    return BENCHMARK_INDICES.NIFTY_500;
  }

  // Large & Mid Cap detection
  if (
    nameLower.includes("large & mid") ||
    nameLower.includes("large and mid") ||
    nameLower.includes("large&mid")
  ) {
    return BENCHMARK_INDICES.NIFTY_500;
  }

  // Default
  return BENCHMARK_INDICES.NIFTY_50;
}

/**
 * Get appropriate benchmark for a fund (hybrid approach)
 * Uses specific mapping first, then category, then name-based detection
 */
export function getBenchmarkForFund(
  schemeCode: string,
  category: string,
  fundName: string
): BenchmarkInfo {
  // 1. First try specific fund mapping (most accurate)
  const specificBenchmarkKey = SPECIFIC_FUND_BENCHMARKS[schemeCode];
  if (specificBenchmarkKey && BENCHMARK_INDICES[specificBenchmarkKey]) {
    return BENCHMARK_INDICES[specificBenchmarkKey];
  }

  // 2. Try category-based mapping (from AMFI data)
  if (category && category.trim() !== "") {
    const categoryBenchmark = getBenchmarkForCategory(category);
    if (categoryBenchmark) {
      return categoryBenchmark;
    }
  }

  // 3. Fall back to name-based detection
  if (fundName && fundName.trim() !== "") {
    return getBenchmarkFromFundName(fundName);
  }

  // 4. Default to Nifty 50
  return BENCHMARK_INDICES.NIFTY_50;
}

/**
 * Get benchmark for entire portfolio (uses broad market index)
 */
export function getBenchmarkForPortfolio(): BenchmarkInfo {
  return BENCHMARK_INDICES.NIFTY_500; // Nifty 500 for diversified portfolio
}

