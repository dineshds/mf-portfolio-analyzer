// NAV Caching Service
// Caches NAV data in localStorage to reduce API calls and improve performance

interface CachedNAV {
  nav: number;
  timestamp: number;
  schemeName?: string;
}

interface CachedNAVHistory {
  data: Array<{ date: string; nav: number }>;
  timestamp: number;
}

interface CacheStats {
  hits: number;
  misses: number;
  lastReset: number;
}

// Cache configuration
const CACHE_CONFIG = {
  // Latest NAV cache duration: 15 minutes (NAV updates once daily, so this is safe)
  LATEST_NAV_TTL: 15 * 60 * 1000,
  
  // NAV History cache duration: 1 hour (historical data doesn't change)
  HISTORY_TTL: 60 * 60 * 1000,
  
  // Fund list cache duration: 24 hours
  FUND_LIST_TTL: 24 * 60 * 60 * 1000,
  
  // Cache key prefixes
  PREFIX_LATEST: 'nav_latest_',
  PREFIX_HISTORY: 'nav_history_',
  PREFIX_FUND_LIST: 'nav_fund_list',
  PREFIX_STATS: 'nav_cache_stats',
};

/**
 * Get cache statistics
 */
export function getCacheStats(): CacheStats {
  if (typeof window === 'undefined') {
    return { hits: 0, misses: 0, lastReset: Date.now() };
  }
  
  try {
    const stats = localStorage.getItem(CACHE_CONFIG.PREFIX_STATS);
    if (stats) {
      return JSON.parse(stats);
    }
  } catch (e) {
    // Ignore errors
  }
  
  return { hits: 0, misses: 0, lastReset: Date.now() };
}

/**
 * Update cache statistics
 */
function updateCacheStats(hit: boolean): void {
  if (typeof window === 'undefined') return;
  
  try {
    const stats = getCacheStats();
    if (hit) {
      stats.hits++;
    } else {
      stats.misses++;
    }
    localStorage.setItem(CACHE_CONFIG.PREFIX_STATS, JSON.stringify(stats));
  } catch (e) {
    // Ignore errors
  }
}

/**
 * Check if cached data is still valid
 */
function isCacheValid(timestamp: number, ttl: number): boolean {
  return Date.now() - timestamp < ttl;
}

/**
 * Get cached latest NAV for a scheme
 */
export function getCachedLatestNAV(schemeCode: string): number | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const key = `${CACHE_CONFIG.PREFIX_LATEST}${schemeCode}`;
    const cached = localStorage.getItem(key);
    
    if (cached) {
      const data: CachedNAV = JSON.parse(cached);
      if (isCacheValid(data.timestamp, CACHE_CONFIG.LATEST_NAV_TTL)) {
        updateCacheStats(true);
        return data.nav;
      }
    }
  } catch (e) {
    console.error('Error reading NAV cache:', e);
  }
  
  updateCacheStats(false);
  return null;
}

/**
 * Cache latest NAV for a scheme
 */
export function setCachedLatestNAV(schemeCode: string, nav: number, schemeName?: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    const key = `${CACHE_CONFIG.PREFIX_LATEST}${schemeCode}`;
    const data: CachedNAV = {
      nav,
      timestamp: Date.now(),
      schemeName,
    };
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Error writing NAV cache:', e);
  }
}

/**
 * Get cached NAV history for a scheme
 * Also validates that the cached data includes recent dates (within last 7 days)
 */
export function getCachedNAVHistory(schemeCode: string): Array<{ date: string; nav: number }> | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const key = `${CACHE_CONFIG.PREFIX_HISTORY}${schemeCode}`;
    const cached = localStorage.getItem(key);
    
    if (cached) {
      const data: CachedNAVHistory = JSON.parse(cached);
      
      // Check if cache timestamp is valid
      if (!isCacheValid(data.timestamp, CACHE_CONFIG.HISTORY_TTL)) {
        console.log(`NAV History cache EXPIRED for ${schemeCode} (cached ${Math.round((Date.now() - data.timestamp) / 60000)} min ago)`);
        updateCacheStats(false);
        return null;
      }
      
      // Additional check: ensure the latest date in history is within last 7 days
      // This catches cases where cache has old data
      if (data.data && data.data.length > 0) {
        const latestDate = data.data[data.data.length - 1].date;
        const latestTimestamp = new Date(latestDate).getTime();
        const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
        
        if (latestTimestamp < sevenDaysAgo) {
          console.log(`NAV History cache STALE for ${schemeCode} (latest data from ${latestDate})`);
          // Remove stale cache
          localStorage.removeItem(key);
          updateCacheStats(false);
          return null;
        }
      }
      
      updateCacheStats(true);
      return data.data;
    }
  } catch (e) {
    console.error('Error reading NAV history cache:', e);
  }
  
  updateCacheStats(false);
  return null;
}

/**
 * Cache NAV history for a scheme
 */
export function setCachedNAVHistory(schemeCode: string, history: Array<{ date: string; nav: number }>): void {
  if (typeof window === 'undefined') return;
  
  try {
    const key = `${CACHE_CONFIG.PREFIX_HISTORY}${schemeCode}`;
    const data: CachedNAVHistory = {
      data: history,
      timestamp: Date.now(),
    };
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Error writing NAV history cache:', e);
  }
}

/**
 * Get multiple cached NAVs at once (for batch operations)
 */
export function getCachedNAVsBatch(schemeCodes: string[]): Map<string, number> {
  const results = new Map<string, number>();
  
  for (const code of schemeCodes) {
    const nav = getCachedLatestNAV(code);
    if (nav !== null) {
      results.set(code, nav);
    }
  }
  
  return results;
}

/**
 * Prefetch and cache NAVs for multiple schemes in parallel
 * Returns a map of scheme code to NAV
 */
export async function prefetchNAVs(
  schemeCodes: string[],
  fetchFn: (code: string) => Promise<number>
): Promise<Map<string, number>> {
  const results = new Map<string, number>();
  const toFetch: string[] = [];
  
  // First, check cache for all schemes
  for (const code of schemeCodes) {
    const cached = getCachedLatestNAV(code);
    if (cached !== null) {
      results.set(code, cached);
    } else {
      toFetch.push(code);
    }
  }
  
  console.log(`NAV Cache: ${results.size} hits, ${toFetch.length} misses`);
  
  // Fetch missing NAVs in parallel (with concurrency limit)
  if (toFetch.length > 0) {
    const BATCH_SIZE = 5; // Fetch 5 at a time to avoid overwhelming the API
    
    for (let i = 0; i < toFetch.length; i += BATCH_SIZE) {
      const batch = toFetch.slice(i, i + BATCH_SIZE);
      const promises = batch.map(async (code) => {
        try {
          const nav = await fetchFn(code);
          setCachedLatestNAV(code, nav);
          results.set(code, nav);
        } catch (error) {
          console.error(`Failed to fetch NAV for ${code}:`, error);
        }
      });
      
      await Promise.all(promises);
    }
  }
  
  return results;
}

/**
 * Clear all NAV caches
 */
export function clearNAVCache(): void {
  if (typeof window === 'undefined') return;
  
  try {
    const keysToRemove: string[] = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (
        key.startsWith(CACHE_CONFIG.PREFIX_LATEST) ||
        key.startsWith(CACHE_CONFIG.PREFIX_HISTORY) ||
        key === CACHE_CONFIG.PREFIX_FUND_LIST
      )) {
        keysToRemove.push(key);
      }
    }
    
    keysToRemove.forEach(key => localStorage.removeItem(key));
    
    // Reset stats
    localStorage.setItem(CACHE_CONFIG.PREFIX_STATS, JSON.stringify({
      hits: 0,
      misses: 0,
      lastReset: Date.now(),
    }));
    
    console.log(`Cleared ${keysToRemove.length} cached NAV entries`);
  } catch (e) {
    console.error('Error clearing NAV cache:', e);
  }
}

/**
 * Get cache size information
 */
export function getCacheInfo(): {
  entryCount: number;
  approximateSize: string;
  stats: CacheStats;
} {
  if (typeof window === 'undefined') {
    return { entryCount: 0, approximateSize: '0 KB', stats: getCacheStats() };
  }
  
  let entryCount = 0;
  let totalSize = 0;
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && (
      key.startsWith(CACHE_CONFIG.PREFIX_LATEST) ||
      key.startsWith(CACHE_CONFIG.PREFIX_HISTORY)
    )) {
      entryCount++;
      const value = localStorage.getItem(key);
      if (value) {
        totalSize += key.length + value.length;
      }
    }
  }
  
  const sizeInKB = (totalSize * 2) / 1024; // UTF-16 = 2 bytes per char
  
  return {
    entryCount,
    approximateSize: `${sizeInKB.toFixed(2)} KB`,
    stats: getCacheStats(),
  };
}

/**
 * Warm up cache by prefetching NAVs for given scheme codes
 * Call this on app startup with the user's portfolio schemes
 */
export async function warmUpCache(
  schemeCodes: string[],
  fetchFn: (code: string) => Promise<number>
): Promise<void> {
  console.log(`Warming up NAV cache for ${schemeCodes.length} schemes...`);
  const startTime = Date.now();
  
  await prefetchNAVs(schemeCodes, fetchFn);
  
  const elapsed = Date.now() - startTime;
  console.log(`Cache warm-up completed in ${elapsed}ms`);
}

