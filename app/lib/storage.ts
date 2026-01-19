import { AppSettings, CachedData, BillingPeriodBetsResponse } from './types';

const STORAGE_KEYS = {
  API_KEY: 'pinnacle_api_key',
  ARBITRAGE_MARGIN: 'pinnacle_arbitrage_margin',
  API_GAINED_ACCESS: 'pinnacle_api_gained_access',
  BILLING_PERIOD_BETS_CURRENT: 'pinnacle_billing_bets_current',
  BILLING_PERIOD_BETS_PREVIOUS: 'pinnacle_billing_bets_previous',
} as const;

const ONE_HOUR_MS = 60 * 60 * 1000;

export function getSettings(): AppSettings {
  if (typeof window === 'undefined') {
    return { apiKey: '', arbitrageMargin: 2, apiGainedAccess: null };
  }

  const apiKey = localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
  const marginStr = localStorage.getItem(STORAGE_KEYS.ARBITRAGE_MARGIN);
  const arbitrageMargin = marginStr ? parseFloat(marginStr) : 2;
  const apiGainedAccess = localStorage.getItem(STORAGE_KEYS.API_GAINED_ACCESS) || null;

  return { apiKey, arbitrageMargin, apiGainedAccess };
}

export function saveApiKey(apiKey: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.API_KEY, apiKey);
}

export function saveArbitrageMargin(margin: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.ARBITRAGE_MARGIN, margin.toString());
}

export function saveApiGainedAccess(timestamp: string | null): void {
  if (typeof window === 'undefined') return;
  if (timestamp === null) {
    localStorage.removeItem(STORAGE_KEYS.API_GAINED_ACCESS);
  } else {
    localStorage.setItem(STORAGE_KEYS.API_GAINED_ACCESS, timestamp);
  }
}

export function clearSettings(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEYS.API_KEY);
  localStorage.removeItem(STORAGE_KEYS.API_GAINED_ACCESS);
}

export function getCachedBillingPeriodBets(
  period: 'CURRENT' | 'PREVIOUS'
): BillingPeriodBetsResponse | null {
  if (typeof window === 'undefined') return null;

  const key = period === 'CURRENT'
    ? STORAGE_KEYS.BILLING_PERIOD_BETS_CURRENT
    : STORAGE_KEYS.BILLING_PERIOD_BETS_PREVIOUS;

  const cached = localStorage.getItem(key);
  if (!cached) return null;

  try {
    const parsed: CachedData<BillingPeriodBetsResponse> = JSON.parse(cached);
    const age = Date.now() - parsed.timestamp;

    // Return cached data only if less than 1 hour old
    if (age < ONE_HOUR_MS) {
      return parsed.data;
    }

    // Clear stale cache
    localStorage.removeItem(key);
    return null;
  } catch {
    localStorage.removeItem(key);
    return null;
  }
}

export function setCachedBillingPeriodBets(
  period: 'CURRENT' | 'PREVIOUS',
  data: BillingPeriodBetsResponse
): void {
  if (typeof window === 'undefined') return;

  const key = period === 'CURRENT'
    ? STORAGE_KEYS.BILLING_PERIOD_BETS_CURRENT
    : STORAGE_KEYS.BILLING_PERIOD_BETS_PREVIOUS;

  const cached: CachedData<BillingPeriodBetsResponse> = {
    data,
    timestamp: Date.now(),
  };

  localStorage.setItem(key, JSON.stringify(cached));
}

export function getCacheAge(period: 'CURRENT' | 'PREVIOUS'): number | null {
  if (typeof window === 'undefined') return null;

  const key = period === 'CURRENT'
    ? STORAGE_KEYS.BILLING_PERIOD_BETS_CURRENT
    : STORAGE_KEYS.BILLING_PERIOD_BETS_PREVIOUS;

  const cached = localStorage.getItem(key);
  if (!cached) return null;

  try {
    const parsed: CachedData<BillingPeriodBetsResponse> = JSON.parse(cached);
    return Date.now() - parsed.timestamp;
  } catch {
    return null;
  }
}

export function clearBetsCache(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEYS.BILLING_PERIOD_BETS_CURRENT);
  localStorage.removeItem(STORAGE_KEYS.BILLING_PERIOD_BETS_PREVIOUS);
}
