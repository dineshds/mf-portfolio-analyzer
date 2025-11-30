// Fund cache service for managing AMFI fund data with localStorage caching

import { FundOption } from "../services/fund-list";
import { fetchAllFundsFromAMFI } from "../services/api";

const CACHE_KEY = "amfi_funds_cache";
const CACHE_TIMESTAMP_KEY = "amfi_funds_timestamp";
const ONE_DAY_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Get cached funds if available and not expired
 */
export function getCachedFunds(): FundOption[] | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const cached = localStorage.getItem(CACHE_KEY);
    const timestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY);

    if (!cached || !timestamp) {
      return null;
    }

    const now = Date.now();
    const cacheAge = now - parseInt(timestamp);

    // Check if cache is still valid (less than 1 day old)
    if (cacheAge > ONE_DAY_MS) {
      console.log("Cache expired, needs refresh");
      return null;
    }

    const funds = JSON.parse(cached) as FundOption[];
    console.log(`Using cached funds: ${funds.length} funds`);
    return funds;
  } catch (error) {
    console.error("Error reading cache:", error);
    return null;
  }
}

/**
 * Save funds to cache
 */
export function saveFundsToCache(funds: FundOption[]): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(funds));
    localStorage.setItem(CACHE_TIMESTAMP_KEY, Date.now().toString());
    console.log(`Cached ${funds.length} funds`);
  } catch (error) {
    console.error("Error saving to cache:", error);
  }
}

/**
 * Clear the cache
 */
export function clearFundsCache(): void {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.removeItem(CACHE_KEY);
  localStorage.removeItem(CACHE_TIMESTAMP_KEY);
  console.log("Cache cleared");
}

/**
 * Get cache age in milliseconds
 */
export function getCacheAge(): number | null {
  if (typeof window === "undefined") {
    return null;
  }

  const timestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY);
  if (!timestamp) {
    return null;
  }

  return Date.now() - parseInt(timestamp);
}

/**
 * Get cache timestamp as readable date
 */
export function getCacheDate(): Date | null {
  if (typeof window === "undefined") {
    return null;
  }

  const timestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY);
  if (!timestamp) {
    return null;
  }

  return new Date(parseInt(timestamp));
}

/**
 * Fetch funds with caching strategy
 * 1. Check cache first
 * 2. If cache is valid, return cached data
 * 3. If cache is expired or missing, fetch from AMFI
 * 4. Save to cache and return
 */
export async function getFundsWithCache(): Promise<FundOption[]> {
  // Try cache first
  const cached = getCachedFunds();
  if (cached && cached.length > 0) {
    return cached;
  }

  // Fetch from AMFI
  console.log("Fetching fresh data from AMFI...");
  const funds = await fetchAllFundsFromAMFI();

  // Save to cache
  saveFundsToCache(funds);

  return funds;
}

/**
 * Force refresh funds from AMFI (ignore cache)
 */
export async function refreshFundsFromAMFI(): Promise<FundOption[]> {
  console.log("Force refreshing funds from AMFI...");
  clearFundsCache();
  
  const funds = await fetchAllFundsFromAMFI();
  saveFundsToCache(funds);
  
  return funds;
}

