// API service for fetching mutual fund data from MFapi.in

import { FundData, HistoricalNAV } from "@/types/portfolio";
import { MF_API_BASE_URL } from "../config/constants";
import { parse, parseISO } from "date-fns";
import {
  getCachedLatestNAV,
  setCachedLatestNAV,
  getCachedNAVHistory,
  setCachedNAVHistory,
  prefetchNAVs,
} from "./nav-cache";

// Rate limiting configuration
const RATE_LIMIT = {
  maxConcurrent: 3,        // Max concurrent requests
  delayBetweenBatches: 500, // ms delay between batches
  retryAttempts: 3,         // Number of retry attempts
  retryDelay: 1000,         // Initial retry delay in ms
};

// Simple semaphore for rate limiting
let activeRequests = 0;
const requestQueue: (() => void)[] = [];

async function acquireSlot(): Promise<void> {
  if (activeRequests < RATE_LIMIT.maxConcurrent) {
    activeRequests++;
    return;
  }
  
  return new Promise((resolve) => {
    requestQueue.push(() => {
      activeRequests++;
      resolve();
    });
  });
}

function releaseSlot(): void {
  activeRequests--;
  const next = requestQueue.shift();
  if (next) {
    next();
  }
}

/**
 * Fetch with retry logic and exponential backoff
 */
async function fetchWithRetry(
  url: string,
  attempts: number = RATE_LIMIT.retryAttempts,
  timeoutMs: number = 30000 // Increased to 30 seconds
): Promise<Response> {
  let lastError: Error | null = null;
  
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      await acquireSlot();
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
        console.warn(`Request timeout after ${timeoutMs}ms for ${url}`);
      }, timeoutMs);
      
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      
      releaseSlot();
      
      if (response.ok) {
        return response;
      }
      
      // If rate limited (429), wait longer
      if (response.status === 429) {
        const retryAfter = parseInt(response.headers.get('Retry-After') || '5', 10);
        console.warn(`Rate limited, waiting ${retryAfter}s before retry...`);
        await new Promise(r => setTimeout(r, retryAfter * 1000));
      }
      
      throw new Error(`HTTP ${response.status}`);
    } catch (error: any) {
      releaseSlot();
      lastError = error;
      
      // Don't retry on abort errors (timeout) - just fail gracefully
      if (error.name === 'AbortError') {
        console.warn(`Request aborted for ${url}`);
        throw new Error(`Request timeout for ${url}`);
      }
      
      if (attempt < attempts) {
        const delay = RATE_LIMIT.retryDelay * Math.pow(2, attempt - 1);
        console.warn(`Attempt ${attempt} failed for ${url}, retrying in ${delay}ms...`);
        await new Promise(r => setTimeout(r, delay));
      }
    }
  }
  
  throw lastError || new Error('Fetch failed after retries');
}

/**
 * Fetch fund details and NAV history for a given scheme code
 * This is the raw API call with retry logic
 */
export async function fetchFundDetails(
  schemeCode: string
): Promise<FundData> {
  try {
    const response = await fetchWithRetry(`${MF_API_BASE_URL}/${schemeCode}`);
    const data = await response.json();

    if (data.status !== "SUCCESS") {
      throw new Error("API returned non-success status");
    }

    return data as FundData;
  } catch (error) {
    console.error(`Error fetching fund details for ${schemeCode}:`, error);
    throw error;
  }
}

/**
 * Fetch historical NAV data for a given scheme code
 * Returns data in ISO date format with numeric NAV values
 * Uses caching to avoid repeated API calls
 */
export async function fetchNAVHistory(
  schemeCode: string
): Promise<HistoricalNAV[]> {
  // Check cache first
  const cached = getCachedNAVHistory(schemeCode);
  if (cached) {
    console.log(`NAV History cache HIT for ${schemeCode}`);
    return cached;
  }
  
  console.log(`NAV History cache MISS for ${schemeCode}, fetching...`);
  
  try {
    const fundData = await fetchFundDetails(schemeCode);

    // Convert DD-MM-YYYY to ISO format and parse NAV as number
    const history: HistoricalNAV[] = fundData.data.map((item) => {
      const date = parse(item.date, "dd-MM-yyyy", new Date());
      return {
        date: date.toISOString().split("T")[0], // YYYY-MM-DD format
        nav: parseFloat(item.nav),
      };
    });

    // Sort by date (oldest first)
    const sortedHistory = history.sort((a, b) => a.date.localeCompare(b.date));
    
    // Cache the result
    setCachedNAVHistory(schemeCode, sortedHistory);
    
    // Also cache the latest NAV
    if (fundData.data.length > 0) {
      setCachedLatestNAV(schemeCode, parseFloat(fundData.data[0].nav), fundData.meta?.scheme_name);
    }
    
    return sortedHistory;
  } catch (error) {
    console.error(`Error fetching NAV history for ${schemeCode}:`, error);
    // Return empty array instead of throwing - graceful degradation
    return [];
  }
}

/**
 * Get the latest NAV for a given scheme code
 * Uses caching to avoid repeated API calls (cache TTL: 15 minutes)
 */
export async function fetchLatestNAV(schemeCode: string): Promise<number> {
  // Check cache first
  const cached = getCachedLatestNAV(schemeCode);
  if (cached !== null) {
    console.log(`Latest NAV cache HIT for ${schemeCode}: ${cached}`);
    return cached;
  }
  
  console.log(`Latest NAV cache MISS for ${schemeCode}, fetching...`);
  
  try {
    const fundData = await fetchFundDetails(schemeCode);

    if (fundData.data.length === 0) {
      throw new Error("No NAV data available");
    }

    // MFapi returns data in reverse chronological order, so first item is latest
    const latestNav = parseFloat(fundData.data[0].nav);
    
    // Cache the result
    setCachedLatestNAV(schemeCode, latestNav, fundData.meta?.scheme_name);
    
    return latestNav;
  } catch (error) {
    console.error(`Error fetching latest NAV for ${schemeCode}:`, error);
    throw error;
  }
}

/**
 * Fetch latest NAVs for multiple schemes in parallel with caching
 * Uses rate limiting to avoid overwhelming the API
 */
export async function fetchLatestNAVsBatch(schemeCodes: string[]): Promise<Map<string, number>> {
  return prefetchNAVs(schemeCodes, async (code) => {
    const fundData = await fetchFundDetails(code);
    if (fundData.data.length === 0) {
      throw new Error("No NAV data available");
    }
    return parseFloat(fundData.data[0].nav);
  });
}

/**
 * Fetch NAV history for multiple schemes with rate limiting
 * Returns a map of scheme code to NAV history
 */
export async function fetchNAVHistoriesBatch(
  schemeCodes: string[],
  startDate: string,
  endDate?: string
): Promise<Map<string, HistoricalNAV[]>> {
  const results = new Map<string, HistoricalNAV[]>();
  
  // Process in batches to avoid rate limiting
  const BATCH_SIZE = RATE_LIMIT.maxConcurrent;
  
  for (let i = 0; i < schemeCodes.length; i += BATCH_SIZE) {
    const batch = schemeCodes.slice(i, i + BATCH_SIZE);
    
    const batchPromises = batch.map(async (code) => {
      try {
        const history = await fetchNAVHistoryForPeriod(code, startDate, endDate);
        results.set(code, history);
      } catch (error) {
        console.error(`Failed to fetch history for ${code}:`, error);
        results.set(code, []); // Empty array on failure
      }
    });
    
    await Promise.all(batchPromises);
    
    // Add delay between batches
    if (i + BATCH_SIZE < schemeCodes.length) {
      await new Promise(r => setTimeout(r, RATE_LIMIT.delayBetweenBatches));
    }
  }
  
  return results;
}

/**
 * Get NAV for a specific date (or closest date before)
 */
export async function fetchNAVForDate(
  schemeCode: string,
  targetDate: string
): Promise<number | null> {
  try {
    const history = await fetchNAVHistory(schemeCode);
    
    if (history.length === 0) {
      return null;
    }
    
    const target = parseISO(targetDate);

    // Find the NAV on or before the target date
    for (let i = history.length - 1; i >= 0; i--) {
      const itemDate = parseISO(history[i].date);
      if (itemDate <= target) {
        return history[i].nav;
      }
    }

    return null;
  } catch (error) {
    console.error(
      `Error fetching NAV for ${schemeCode} on ${targetDate}:`,
      error
    );
    return null;
  }
}

/**
 * Fetch NAV history for a specific time period
 * Returns empty array on failure (graceful degradation)
 */
export async function fetchNAVHistoryForPeriod(
  schemeCode: string,
  startDate: string,
  endDate?: string
): Promise<HistoricalNAV[]> {
  try {
    const history = await fetchNAVHistory(schemeCode);
    
    if (history.length === 0) {
      return [];
    }
    
    const start = parseISO(startDate);
    const end = endDate ? parseISO(endDate) : new Date();

    return history.filter((item) => {
      const itemDate = parseISO(item.date);
      return itemDate >= start && itemDate <= end;
    });
  } catch (error) {
    console.error(
      `Error fetching NAV history for period ${startDate} to ${endDate}:`,
      error
    );
    // Return empty array instead of throwing - graceful degradation
    return [];
  }
}

/**
 * Get fund name from scheme code
 */
export async function getFundName(schemeCode: string): Promise<string> {
  try {
    const fundData = await fetchFundDetails(schemeCode);
    return fundData.meta.scheme_name;
  } catch (error) {
    console.error(`Error fetching fund name for ${schemeCode}:`, error);
    return "Unknown Fund";
  }
}

/**
 * Fetch all available mutual funds from AMFI via Next.js API route
 * This avoids CORS issues by proxying through our backend
 * Returns a comprehensive list of all Indian mutual funds
 * Data format from AMFI: Scheme Code;ISIN Div Payout/ISIN Growth;ISIN Div Reinvestment;Scheme Name;Net Asset Value;Date
 */
export async function fetchAllFundsFromAMFI(): Promise<Array<{
  schemeCode: string;
  schemeName: string;
  category: string;
}>> {
  try {
    // Use our Next.js API route to avoid CORS issues
    const response = await fetch('/api/amfi', {
      // Add timeout for client-side
      signal: AbortSignal.timeout(30000), // 30 seconds
    });
    
    if (!response.ok) {
      // Try to get error message from response
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Failed to fetch from AMFI API (${response.status})`);
    }
    
    const text = await response.text();
    
    const funds: Array<{
      schemeCode: string;
      schemeName: string;
      category: string;
    }> = [];
    
    const lines = text.split('\n');
    let currentCategory = '';
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Skip empty lines
      if (!line) continue;
      
      // Check if this is a category header (doesn't start with a number)
      if (!/^\d/.test(line) && line.length > 0 && !line.includes(';')) {
        currentCategory = line;
        continue;
      }
      
      // Parse fund data (semicolon-separated)
      const parts = line.split(';');
      
      // Valid fund lines have at least 5 parts
      if (parts.length >= 5) {
        const schemeCode = parts[0].trim();
        const schemeName = parts[3].trim();
        
        // Only add if we have valid data
        if (schemeCode && schemeName && schemeName !== '-' && /^\d+$/.test(schemeCode)) {
          funds.push({
            schemeCode,
            schemeName,
            category: currentCategory || 'Other',
          });
        }
      }
    }
    
    console.log(`Fetched ${funds.length} funds from AMFI`);
    return funds;
  } catch (error) {
    console.error('Error fetching funds from AMFI:', error);
    throw error;
  }
}
