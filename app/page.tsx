'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  ApiKeyModal,
  BalanceCard,
  PnLCard,
  BillingPeriodCard,
  ArbitrageEstimates,
  BetsList,
  SettingsPanel,
  Header,
  PeriodSelector,
} from './components';
import {
  getSettings,
  saveApiKey,
  saveArbitrageMargin,
  clearSettings,
  getCachedBillingPeriodBets,
  setCachedBillingPeriodBets,
  getCacheAge,
  clearBetsCache,
} from './lib/storage';
import {
  getClientBalance,
  getAccountInfo,
  getBillingPeriodBets,
  ApiError,
} from './lib/api';
import {
  BalanceData,
  AccountInfoResponse,
  BillingPeriodBetsResponse,
  BillingPeriodSelector,
  StraightBet,
} from './lib/types';
import {
  calculateTurnover,
  calculateWinLoss,
  calculateTodayPnL,
  calculateWeekPnL,
  getAllBets,
} from './lib/calculations';

export default function Home() {
  // Auth state
  const [apiKey, setApiKey] = useState<string>('');
  const [arbitrageMargin, setArbitrageMargin] = useState<number>(5);
  const [isInitialized, setIsInitialized] = useState(false);

  // UI state
  const [showSettings, setShowSettings] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<BillingPeriodSelector>('CURRENT');
  const [error, setError] = useState<string | null>(null);

  // Data state
  const [balance, setBalance] = useState<BalanceData | null>(null);
  const [accountInfo, setAccountInfo] = useState<AccountInfoResponse | null>(null);
  const [billingData, setBillingData] = useState<BillingPeriodBetsResponse | null>(null);

  // Loading states
  const [loadingBalance, setLoadingBalance] = useState(false);
  const [loadingBets, setLoadingBets] = useState(false);

  // Cache age
  const [cacheAge, setCacheAge] = useState<number | null>(null);

  // Initialize settings from localStorage
  useEffect(() => {
    const settings = getSettings();
    setApiKey(settings.apiKey);
    setArbitrageMargin(settings.arbitrageMargin);
    setIsInitialized(true);
  }, []);

  // Fetch balance and account info on page load
  const fetchBalanceAndAccountInfo = useCallback(async () => {
    if (!apiKey) return;

    setLoadingBalance(true);
    setError(null);

    try {
      const [balanceRes, accountRes] = await Promise.all([
        getClientBalance(apiKey),
        getAccountInfo(apiKey),
      ]);

      setBalance(balanceRes.data);
      setAccountInfo(accountRes);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401 || err.status === 403) {
          setError('Invalid API key. Please check your settings.');
        } else {
          setError(`API Error: ${err.message}`);
        }
      } else {
        setError('Failed to connect to the server');
      }
    } finally {
      setLoadingBalance(false);
    }
  }, [apiKey]);

  // Fetch billing period bets
  const fetchBillingBets = useCallback(async (force: boolean = false) => {
    if (!apiKey) return;

    // Check cache first (unless forced refresh)
    if (!force) {
      const cached = getCachedBillingPeriodBets(selectedPeriod);
      if (cached) {
        setBillingData(cached);
        setCacheAge(getCacheAge(selectedPeriod));
        return;
      }
    }

    setLoadingBets(true);

    try {
      const data = await getBillingPeriodBets(apiKey, selectedPeriod);
      setBillingData(data);
      setCachedBillingPeriodBets(selectedPeriod, data);
      setCacheAge(0);
    } catch (err) {
      if (err instanceof ApiError) {
        console.error('Failed to fetch bets:', err.message);
      }
    } finally {
      setLoadingBets(false);
    }
  }, [apiKey, selectedPeriod]);

  // Initial data fetch
  useEffect(() => {
    if (apiKey && isInitialized) {
      fetchBalanceAndAccountInfo();
      fetchBillingBets();
    }
  }, [apiKey, isInitialized, fetchBalanceAndAccountInfo, fetchBillingBets]);

  // Update cache age periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const age = getCacheAge(selectedPeriod);
      setCacheAge(age);
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [selectedPeriod]);

  // Handle period change
  const handlePeriodChange = useCallback((period: BillingPeriodSelector) => {
    setSelectedPeriod(period);
    // Check if we have cached data for this period
    const cached = getCachedBillingPeriodBets(period);
    if (cached) {
      setBillingData(cached);
      setCacheAge(getCacheAge(period));
    } else {
      setBillingData(null);
    }
  }, []);

  // Fetch data when period changes
  useEffect(() => {
    if (apiKey && isInitialized) {
      fetchBillingBets();
    }
  }, [selectedPeriod]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle API key submit
  const handleApiKeySubmit = (key: string) => {
    saveApiKey(key);
    setApiKey(key);
  };

  // Handle settings changes
  const handleApiKeyChange = (key: string) => {
    saveApiKey(key);
    setApiKey(key);
    clearBetsCache();
    setBillingData(null);
  };

  const handleArbitrageMarginChange = (margin: number) => {
    saveArbitrageMargin(margin);
    setArbitrageMargin(margin);
  };

  const handleLogout = () => {
    clearSettings();
    clearBetsCache();
    setApiKey('');
    setBalance(null);
    setAccountInfo(null);
    setBillingData(null);
    setShowSettings(false);
  };

  // Handle bets refresh
  const handleRefreshBets = () => {
    fetchBillingBets(true);
  };

  // Calculate derived values
  const bets: StraightBet[] = billingData ? getAllBets(billingData) : [];
  const turnover = calculateTurnover(bets);
  const winLoss = calculateWinLoss(bets);
  const todayPnL = calculateTodayPnL(bets);
  const weekPnL = calculateWeekPnL(bets);

  // Show loading while initializing
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  // Show API key modal if not authenticated
  if (!apiKey) {
    return <ApiKeyModal onSubmit={handleApiKeySubmit} />;
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header
        accountName={accountInfo?.account_name || null}
        onSettingsClick={() => setShowSettings(true)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error banner */}
        {error && (
          <div className="mb-6 p-4 bg-[rgba(248,81,73,0.1)] border border-[var(--accent-danger)] rounded-lg">
            <p className="text-[var(--accent-danger)]">{error}</p>
            <button
              className="text-sm text-[var(--accent-primary)] hover:underline mt-2"
              onClick={() => setShowSettings(true)}
            >
              Check settings
            </button>
          </div>
        )}

        {/* Period selector */}
        <div className="mb-6">
          <PeriodSelector
            selectedPeriod={selectedPeriod}
            onPeriodChange={handlePeriodChange}
          />
        </div>

        {/* Top row: Balance and PnL */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <BalanceCard balance={balance} loading={loadingBalance} />
          <PnLCard todayPnL={todayPnL} weekPnL={weekPnL} loading={loadingBets} />
        </div>

        {/* Middle row: Billing period and Arbitrage */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <BillingPeriodCard
            turnover={turnover}
            winLoss={winLoss}
            periodStart={billingData?.period_start || ''}
            periodEnd={billingData?.period_end || ''}
            billingDay={billingData?.billing_period_day || 0}
            loading={loadingBets}
          />
          <ArbitrageEstimates
            turnover={turnover}
            winLoss={winLoss}
            arbitrageMargin={arbitrageMargin}
            loading={loadingBets}
          />
        </div>

        {/* Bets list */}
        <BetsList
          bets={bets}
          loading={loadingBets}
          cacheAge={cacheAge}
          onRefresh={handleRefreshBets}
        />
      </main>

      {/* Settings panel */}
      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        apiKey={apiKey}
        arbitrageMargin={arbitrageMargin}
        onApiKeyChange={handleApiKeyChange}
        onArbitrageMarginChange={handleArbitrageMarginChange}
        onLogout={handleLogout}
      />
    </div>
  );
}
