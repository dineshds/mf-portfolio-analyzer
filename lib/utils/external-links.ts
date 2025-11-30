// External Links Utility
// Generates URLs to external sources for fund verification

/**
 * Generate Value Research search link for a fund
 * Value Research uses their own internal IDs, so we use search
 */
export function getValueResearchLink(schemeCode: string, schemeName?: string): string {
  // Use the fund name for search if available, otherwise use scheme code
  const searchTerm = schemeName || schemeCode;
  const encodedSearch = encodeURIComponent(searchTerm);
  return `https://www.valueresearchonline.com/funds/selector/category/1/equity/?end-type=1&tab=snapshot&search=${encodedSearch}`;
}

/**
 * Generate MoneyControl search link for a fund
 * Uses Google site search for more reliable results
 */
export function getMoneyControlLink(schemeName: string): string {
  // Use Google to search within MoneyControl - more reliable than their internal search
  const searchQuery = `site:moneycontrol.com mutual fund ${schemeName}`;
  const encodedQuery = encodeURIComponent(searchQuery);
  return `https://www.google.com/search?q=${encodedQuery}`;
}

/**
 * Generate Groww fund page link
 * Groww uses a slug-based URL format
 */
export function getGrowwLink(schemeName: string): string {
  // Convert fund name to URL slug
  const slug = schemeName
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
  return `https://groww.in/mutual-funds/${slug}`;
}

/**
 * Generate ET Money fund page link
 */
export function getETMoneyLink(schemeCode: string): string {
  return `https://www.etmoney.com/mutual-funds/${schemeCode}`;
}

/**
 * Generate Morningstar India link
 */
export function getMorningstarLink(schemeName: string): string {
  const encodedName = encodeURIComponent(schemeName);
  return `https://www.morningstar.in/mutualfunds/search.aspx?search=${encodedName}`;
}

/**
 * Generate AMFI India link (official source)
 */
export function getAMFILink(schemeCode: string): string {
  return `https://www.amfiindia.com/nav-history-download?mf=${schemeCode}`;
}

/**
 * Get all verification links for a fund
 */
export function getAllVerificationLinks(schemeCode: string, schemeName: string): {
  name: string;
  url: string;
  shortName: string;
}[] {
  return [
    {
      name: "Value Research",
      shortName: "VR",
      url: getValueResearchLink(schemeCode, schemeName),
    },
    {
      name: "MoneyControl",
      shortName: "MC",
      url: getMoneyControlLink(schemeName),
    },
    {
      name: "Morningstar",
      shortName: "MS",
      url: getMorningstarLink(schemeName),
    },
    {
      name: "AMFI India",
      shortName: "AMFI",
      url: getAMFILink(schemeCode),
    },
  ];
}

