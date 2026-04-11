/**
 * Cache utility with TTL support using AsyncStorage
 * Fix #12: Offline mode with 24h TTL
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

export async function cacheSet<T>(key: string, data: T, ttlMs = DEFAULT_TTL_MS): Promise<void> {
  try {
    const entry: CacheEntry<T> = { data, expiresAt: Date.now() + ttlMs };
    await AsyncStorage.setItem(`cache:${key}`, JSON.stringify(entry));
  } catch (e) {
    console.warn('[Cache] Failed to write:', key, e);
  }
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(`cache:${key}`);
    if (!raw) return null;
    const entry: CacheEntry<T> = JSON.parse(raw);
    if (Date.now() > entry.expiresAt) {
      await AsyncStorage.removeItem(`cache:${key}`);
      return null;
    }
    return entry.data;
  } catch (e) {
    console.warn('[Cache] Failed to read:', key, e);
    return null;
  }
}

export async function cacheClear(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(`cache:${key}`);
  } catch (e) {
    console.warn('[Cache] Failed to clear:', key, e);
  }
}

/**
 * Fetch with cache-first strategy.
 * Loads cached data immediately, then optionally re-fetches when online.
 */
export async function fetchWithCache<T>(
  cacheKey: string,
  fetcher: () => Promise<T>,
  ttlMs = DEFAULT_TTL_MS
): Promise<{ data: T | null; fromCache: boolean }> {
  // Try cache first
  const cached = await cacheGet<T>(cacheKey);
  if (cached !== null) {
    // Refresh in background (fire-and-forget)
    fetcher()
      .then(fresh => cacheSet(cacheKey, fresh, ttlMs))
      .catch(() => {}); // silent — offline is fine
    return { data: cached, fromCache: true };
  }

  // No cache — fetch online
  try {
    const data = await fetcher();
    await cacheSet(cacheKey, data, ttlMs);
    return { data, fromCache: false };
  } catch (e) {
    return { data: null, fromCache: false };
  }
}
