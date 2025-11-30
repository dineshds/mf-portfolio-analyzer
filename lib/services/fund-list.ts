// Comprehensive list of Indian Mutual Funds with their scheme codes

export interface FundOption {
  schemeCode: string;
  schemeName: string;
  category: string;
}

export const POPULAR_MUTUAL_FUNDS: FundOption[] = [
  // ========== LARGE CAP FUNDS ==========
  {
    schemeCode: "119551",
    schemeName: "HDFC Top 100 Fund - Direct Plan - Growth",
    category: "Large Cap",
  },
  {
    schemeCode: "125497",
    schemeName: "SBI Bluechip Fund - Direct Plan - Growth",
    category: "Large Cap",
  },
  {
    schemeCode: "120503",
    schemeName: "ICICI Prudential Bluechip Fund - Direct Plan - Growth",
    category: "Large Cap",
  },
  {
    schemeCode: "118632",
    schemeName: "Nippon India Large Cap Fund - Direct Plan - Growth",
    category: "Large Cap",
  },
  {
    schemeCode: "120716",
    schemeName: "Axis Bluechip Fund - Direct Plan - Growth",
    category: "Large Cap",
  },
  {
    schemeCode: "135791",
    schemeName: "Kotak Bluechip Fund - Direct Plan - Growth",
    category: "Large Cap",
  },
  {
    schemeCode: "118543",
    schemeName: "Mirae Asset Large Cap Fund - Direct Plan - Growth",
    category: "Large Cap",
  },
  {
    schemeCode: "120345",
    schemeName: "Canara Robeco Bluechip Equity Fund - Direct Plan - Growth",
    category: "Large Cap",
  },
  {
    schemeCode: "119263",
    schemeName: "Aditya Birla Sun Life Frontline Equity Fund - Direct Plan - Growth",
    category: "Large Cap",
  },

  // ========== FLEXI CAP / MULTI CAP FUNDS ==========
  {
    schemeCode: "122639",
    schemeName: "Parag Parikh Flexi Cap Fund - Direct Plan - Growth",
    category: "Flexi Cap",
  },
  {
    schemeCode: "119598",
    schemeName: "HDFC Flexi Cap Fund - Direct Plan - Growth",
    category: "Flexi Cap",
  },
  {
    schemeCode: "135752",
    schemeName: "Kotak Flexicap Fund - Direct Plan - Growth",
    category: "Flexi Cap",
  },
  {
    schemeCode: "120463",
    schemeName: "ICICI Prudential Flexicap Fund - Direct Plan - Growth",
    category: "Flexi Cap",
  },
  {
    schemeCode: "120584",
    schemeName: "SBI Flexicap Fund - Direct Plan - Growth",
    category: "Flexi Cap",
  },
  {
    schemeCode: "119062",
    schemeName: "Nippon India Multi Cap Fund - Direct Plan - Growth",
    category: "Flexi Cap",
  },
  {
    schemeCode: "118550",
    schemeName: "UTI Flexi Cap Fund - Direct Plan - Growth",
    category: "Flexi Cap",
  },
  {
    schemeCode: "119286",
    schemeName: "DSP Flexi Cap Fund - Direct Plan - Growth",
    category: "Flexi Cap",
  },
  {
    schemeCode: "119260",
    schemeName: "Invesco India Flexi Cap Fund - Direct Plan - Growth",
    category: "Flexi Cap",
  },

  // ========== MID CAP FUNDS ==========
  {
    schemeCode: "119593",
    schemeName: "HDFC Mid-Cap Opportunities Fund - Direct Plan - Growth",
    category: "Mid Cap",
  },
  {
    schemeCode: "119300",
    schemeName: "Axis Midcap Fund - Direct Plan - Growth",
    category: "Mid Cap",
  },
  {
    schemeCode: "118989",
    schemeName: "Nippon India Growth Fund - Direct Plan - Growth",
    category: "Mid Cap",
  },
  {
    schemeCode: "120475",
    schemeName: "DSP Midcap Fund - Direct Plan - Growth",
    category: "Mid Cap",
  },
  {
    schemeCode: "135753",
    schemeName: "Kotak Emerging Equity Fund - Direct Plan - Growth",
    category: "Mid Cap",
  },
  {
    schemeCode: "120506",
    schemeName: "ICICI Prudential MidCap Fund - Direct Plan - Growth",
    category: "Mid Cap",
  },
  {
    schemeCode: "118552",
    schemeName: "Motilal Oswal Midcap Fund - Direct Plan - Growth",
    category: "Mid Cap",
  },
  {
    schemeCode: "119244",
    schemeName: "Invesco India Mid Cap Fund - Direct Plan - Growth",
    category: "Mid Cap",
  },
  {
    schemeCode: "120593",
    schemeName: "SBI Magnum Midcap Fund - Direct Plan - Growth",
    category: "Mid Cap",
  },
  {
    schemeCode: "118572",
    schemeName: "Edelweiss Mid Cap Fund - Direct Plan - Growth",
    category: "Mid Cap",
  },

  // ========== SMALL CAP FUNDS ==========
  {
    schemeCode: "118590",
    schemeName: "Nippon India Small Cap Fund - Direct Plan - Growth",
    category: "Small Cap",
  },
  {
    schemeCode: "119592",
    schemeName: "HDFC Small Cap Fund - Direct Plan - Growth",
    category: "Small Cap",
  },
  {
    schemeCode: "120594",
    schemeName: "SBI Small Cap Fund - Direct Plan - Growth",
    category: "Small Cap",
  },
  {
    schemeCode: "120831",
    schemeName: "Axis Small Cap Fund - Direct Plan - Growth",
    category: "Small Cap",
  },
  {
    schemeCode: "135754",
    schemeName: "Kotak Small Cap Fund - Direct Plan - Growth",
    category: "Small Cap",
  },
  {
    schemeCode: "120838",
    schemeName: "DSP Small Cap Fund - Direct Plan - Growth",
    category: "Small Cap",
  },
  {
    schemeCode: "118551",
    schemeName: "Motilal Oswal Small Cap Fund - Direct Plan - Growth",
    category: "Small Cap",
  },
  {
    schemeCode: "120837",
    schemeName: "ICICI Prudential SmallCap Fund - Direct Plan - Growth",
    category: "Small Cap",
  },
  {
    schemeCode: "119241",
    schemeName: "Invesco India Smallcap Fund - Direct Plan - Growth",
    category: "Small Cap",
  },

  // ========== ELSS (TAX SAVING) FUNDS ==========
  {
    schemeCode: "119226",
    schemeName: "Axis Long Term Equity Fund - Direct Plan - Growth",
    category: "ELSS",
  },
  {
    schemeCode: "119533",
    schemeName: "HDFC Tax Saver - Direct Plan - Growth",
    category: "ELSS",
  },
  {
    schemeCode: "120218",
    schemeName: "ICICI Prudential Long Term Equity Fund - Direct Plan - Growth",
    category: "ELSS",
  },
  {
    schemeCode: "118365",
    schemeName: "Mirae Asset Tax Saver Fund - Direct Plan - Growth",
    category: "ELSS",
  },
  {
    schemeCode: "125498",
    schemeName: "SBI Long Term Equity Fund - Direct Plan - Growth",
    category: "ELSS",
  },
  {
    schemeCode: "119281",
    schemeName: "DSP Tax Saver Fund - Direct Plan - Growth",
    category: "ELSS",
  },
  {
    schemeCode: "120600",
    schemeName: "Kotak Tax Saver Fund - Direct Plan - Growth",
    category: "ELSS",
  },
  {
    schemeCode: "119243",
    schemeName: "Invesco India Tax Plan - Direct Plan - Growth",
    category: "ELSS",
  },
  {
    schemeCode: "118556",
    schemeName: "Nippon India Tax Saver Fund - Direct Plan - Growth",
    category: "ELSS",
  },
  {
    schemeCode: "119265",
    schemeName: "Aditya Birla Sun Life Tax Relief 96 - Direct Plan - Growth",
    category: "ELSS",
  },

  // ========== INDEX FUNDS ==========
  {
    schemeCode: "120716",
    schemeName: "UTI Nifty 50 Index Fund - Direct Plan - Growth",
    category: "Index",
  },
  {
    schemeCode: "120684",
    schemeName: "HDFC Index Fund - Nifty 50 Plan - Direct Plan - Growth",
    category: "Index",
  },
  {
    schemeCode: "120834",
    schemeName: "ICICI Prudential Nifty 50 Index Fund - Direct Plan - Growth",
    category: "Index",
  },
  {
    schemeCode: "125497",
    schemeName: "SBI Nifty Index Fund - Direct Plan - Growth",
    category: "Index",
  },
  {
    schemeCode: "120830",
    schemeName: "UTI Nifty Next 50 Index Fund - Direct Plan - Growth",
    category: "Index",
  },
  {
    schemeCode: "120833",
    schemeName: "ICICI Prudential Nifty Next 50 Index Fund - Direct Plan - Growth",
    category: "Index",
  },
  {
    schemeCode: "120828",
    schemeName: "Motilal Oswal Nifty 500 Fund - Direct Plan - Growth",
    category: "Index",
  },
  {
    schemeCode: "118555",
    schemeName: "Nippon India Index Fund - Nifty 50 Plan - Direct Plan - Growth",
    category: "Index",
  },

  // ========== SECTORAL / THEMATIC FUNDS ==========
  {
    schemeCode: "118989",
    schemeName: "ICICI Prudential Technology Fund - Direct Plan - Growth",
    category: "Sectoral",
  },
  {
    schemeCode: "119228",
    schemeName: "Aditya Birla Sun Life Digital India Fund - Direct Plan - Growth",
    category: "Sectoral",
  },
  {
    schemeCode: "118547",
    schemeName: "SBI Technology Opportunities Fund - Direct Plan - Growth",
    category: "Sectoral",
  },
  {
    schemeCode: "119600",
    schemeName: "ICICI Prudential Banking & Financial Services Fund - Direct Plan - Growth",
    category: "Sectoral",
  },
  {
    schemeCode: "118825",
    schemeName: "SBI Banking & Financial Services Fund - Direct Plan - Growth",
    category: "Sectoral",
  },
  {
    schemeCode: "119597",
    schemeName: "ICICI Prudential Pharma Healthcare & Diagnostics Fund - Direct Plan - Growth",
    category: "Sectoral",
  },
  {
    schemeCode: "119227",
    schemeName: "Aditya Birla Sun Life PSU Equity Fund - Direct Plan - Growth",
    category: "Sectoral",
  },
  {
    schemeCode: "118566",
    schemeName: "ICICI Prudential Infrastructure Fund - Direct Plan - Growth",
    category: "Sectoral",
  },
  {
    schemeCode: "119596",
    schemeName: "Nippon India Power & Infra Fund - Direct Plan - Growth",
    category: "Sectoral",
  },

  // ========== HYBRID / BALANCED FUNDS ==========
  {
    schemeCode: "118825",
    schemeName: "HDFC Balanced Advantage Fund - Direct Plan - Growth",
    category: "Hybrid",
  },
  {
    schemeCode: "120626",
    schemeName: "ICICI Prudential Equity & Debt Fund - Direct Plan - Growth",
    category: "Hybrid",
  },
  {
    schemeCode: "118494",
    schemeName: "Mirae Asset Hybrid Equity Fund - Direct Plan - Growth",
    category: "Hybrid",
  },
  {
    schemeCode: "119241",
    schemeName: "SBI Equity Hybrid Fund - Direct Plan - Growth",
    category: "Hybrid",
  },
  {
    schemeCode: "120484",
    schemeName: "HDFC Hybrid Equity Fund - Direct Plan - Growth",
    category: "Hybrid",
  },
  {
    schemeCode: "135790",
    schemeName: "Kotak Equity Hybrid Fund - Direct Plan - Growth",
    category: "Hybrid",
  },
  {
    schemeCode: "119286",
    schemeName: "Aditya Birla Sun Life Equity Hybrid 95 Fund - Direct Plan - Growth",
    category: "Hybrid",
  },
  {
    schemeCode: "118557",
    schemeName: "Nippon India Balanced Advantage Fund - Direct Plan - Growth",
    category: "Hybrid",
  },

  // ========== INTERNATIONAL / GLOBAL FUNDS ==========
  {
    schemeCode: "120465",
    schemeName: "Motilal Oswal Nasdaq 100 Fund of Fund - Direct Plan - Growth",
    category: "International",
  },
  {
    schemeCode: "125497",
    schemeName: "ICICI Prudential US Bluechip Equity Fund - Direct Plan - Growth",
    category: "International",
  },
  {
    schemeCode: "135792",
    schemeName: "Nippon India US Equity Opportunities Fund - Direct Plan - Growth",
    category: "International",
  },
  {
    schemeCode: "120467",
    schemeName: "HDFC International Opportunities Fund - Direct Plan - Growth",
    category: "International",
  },
  {
    schemeCode: "118562",
    schemeName: "Edelweiss US Technology Equity Fund of Fund - Direct Plan - Growth",
    category: "International",
  },
  {
    schemeCode: "120468",
    schemeName: "Mirae Asset NYSE FANG+ ETF Fund of Fund - Direct Plan - Growth",
    category: "International",
  },

  // ========== DEBT / INCOME FUNDS ==========
  {
    schemeCode: "119547",
    schemeName: "HDFC Corporate Bond Fund - Direct Plan - Growth",
    category: "Debt",
  },
  {
    schemeCode: "119232",
    schemeName: "ICICI Prudential Corporate Bond Fund - Direct Plan - Growth",
    category: "Debt",
  },
  {
    schemeCode: "118577",
    schemeName: "Axis Corporate Debt Fund - Direct Plan - Growth",
    category: "Debt",
  },
  {
    schemeCode: "125499",
    schemeName: "SBI Corporate Bond Fund - Direct Plan - Growth",
    category: "Debt",
  },
  {
    schemeCode: "119548",
    schemeName: "HDFC Short Term Debt Fund - Direct Plan - Growth",
    category: "Debt",
  },
  {
    schemeCode: "120505",
    schemeName: "ICICI Prudential All Seasons Bond Fund - Direct Plan - Growth",
    category: "Debt",
  },
  {
    schemeCode: "119549",
    schemeName: "HDFC Liquid Fund - Direct Plan - Growth",
    category: "Debt",
  },
  {
    schemeCode: "120483",
    schemeName: "ICICI Prudential Liquid Fund - Direct Plan - Growth",
    category: "Debt",
  },

  // ========== ADDITIONAL POPULAR FUNDS ==========
  {
    schemeCode: "118989",
    schemeName: "Quant Active Fund - Direct Plan - Growth",
    category: "Flexi Cap",
  },
  {
    schemeCode: "119551",
    schemeName: "Quant Small Cap Fund - Direct Plan - Growth",
    category: "Small Cap",
  },
  {
    schemeCode: "118365",
    schemeName: "Quant Mid Cap Fund - Direct Plan - Growth",
    category: "Mid Cap",
  },
  {
    schemeCode: "119286",
    schemeName: "UTI Equity Fund - Direct Plan - Growth",
    category: "Flexi Cap",
  },
  {
    schemeCode: "119300",
    schemeName: "Franklin India Flexi Cap Fund - Direct Plan - Growth",
    category: "Flexi Cap",
  },
  {
    schemeCode: "118554",
    schemeName: "PGIM India Flexi Cap Fund - Direct Plan - Growth",
    category: "Flexi Cap",
  },
  {
    schemeCode: "119265",
    schemeName: "Bandhan Flexi Cap Fund - Direct Plan - Growth",
    category: "Flexi Cap",
  },
  {
    schemeCode: "120345",
    schemeName: "LIC MF Large & Mid Cap Fund - Direct Plan - Growth",
    category: "Large & Mid Cap",
  },
  {
    schemeCode: "119596",
    schemeName: "HDFC Large & Mid Cap Fund - Direct Plan - Growth",
    category: "Large & Mid Cap",
  },
  {
    schemeCode: "120504",
    schemeName: "Nippon India Large & Mid Cap Fund - Direct Plan - Growth",
    category: "Large & Mid Cap",
  },
];

/**
 * Search funds by name, category, or scheme code
 * @param query Search query
 * @returns Matching funds
 */
export function searchFunds(query: string): FundOption[] {
  if (!query || query.length < 2) {
    return POPULAR_MUTUAL_FUNDS.slice(0, 20); // Show top 20 by default
  }

  const lowerQuery = query.toLowerCase();
  
  return POPULAR_MUTUAL_FUNDS.filter(
    (fund) =>
      fund.schemeName.toLowerCase().includes(lowerQuery) ||
      fund.schemeCode.includes(query) ||
      fund.category.toLowerCase().includes(lowerQuery)
  ).slice(0, 30); // Limit to 30 results for performance
}

/**
 * Search funds from a given list (used with API results)
 * @param query Search query
 * @param fundsList List of funds to search in
 * @returns Matching funds
 */
export function searchInFundsList(query: string, fundsList: FundOption[]): FundOption[] {
  if (!query || query.length < 2) {
    return fundsList.slice(0, 20); // Show top 20 by default
  }

  const lowerQuery = query.toLowerCase();
  
  return fundsList.filter(
    (fund) =>
      fund.schemeName.toLowerCase().includes(lowerQuery) ||
      fund.schemeCode.includes(query) ||
      fund.category.toLowerCase().includes(lowerQuery)
  ).slice(0, 30); // Limit to 30 results for performance
}

/**
 * Get fund by scheme code
 * @param schemeCode Scheme code
 * @returns Fund option or undefined
 */
export function getFundByCode(schemeCode: string): FundOption | undefined {
  return POPULAR_MUTUAL_FUNDS.find((fund) => fund.schemeCode === schemeCode);
}
