'use client';

import { useState } from 'react';
import {
  formatCurrency,
  calculateInternalArbitrageCost,
  calculateExternalArbitrageCost,
  getRemainingTurnover,
} from '../lib/calculations';

interface ArbitrageEstimatesProps {
  turnover: number;
  winLoss: number;
  arbitrageMargin: number;
  loading: boolean;
}

export function ArbitrageEstimates({
  turnover,
  winLoss,
  arbitrageMargin,
  loading,
}: ArbitrageEstimatesProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const remainingTurnover = getRemainingTurnover(turnover);

  // Hide by default if turnover is met
  if (remainingTurnover === 0 && !isExpanded) {
    return (
      <div className="card">
        <button
          className="collapse-trigger w-full justify-center"
          onClick={() => setIsExpanded(true)}
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>View arbitrage estimates</span>
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="card">
        <div className="card-header">Arbitrage Estimates</div>
        <div className="skeleton h-20 w-full" />
      </div>
    );
  }

  const internalCost = calculateInternalArbitrageCost(remainingTurnover, arbitrageMargin);
  const externalCost = calculateExternalArbitrageCost(winLoss, arbitrageMargin);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="card-header mb-0">Arbitrage Estimates</div>
        <span className="text-xs text-[var(--foreground-muted)]">
          {arbitrageMargin}% margin
        </span>
      </div>

      {remainingTurnover === 0 && (
        <button
          className="collapse-trigger mb-4"
          onClick={() => setIsExpanded(false)}
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 15l7-7 7 7"
            />
          </svg>
          <span>Hide estimates</span>
        </button>
      )}

      {/* Internal Arbitrage */}
      <div className="mb-4 p-3 rounded-lg bg-[var(--background-tertiary)]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Internal Arbitrage</span>
          <span className="font-medium">{formatCurrency(internalCost)}</span>
        </div>
        <p className="text-xs text-[var(--foreground-muted)] mb-2">
          Place opposing bets within the same account to complete turnover.
        </p>
        <p className="text-xs text-[var(--accent-primary)]">
          We may pay this cost and continue using this account next month.
        </p>
        {remainingTurnover > 0 && (
          <p className="text-xs text-[var(--foreground-muted)] mt-2">
            Remaining turnover: {formatCurrency(remainingTurnover)} × {arbitrageMargin}%
          </p>
        )}
      </div>

      {/* External Arbitrage */}
      <div className="p-3 rounded-lg bg-[var(--background-tertiary)]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">External Arbitrage</span>
          <span className="font-medium text-[var(--accent-warning)]">
            {formatCurrency(externalCost)}
          </span>
        </div>
        <p className="text-xs text-[var(--foreground-muted)] mb-2">
          Use an external bookmaker for arbitrage. May be cheaper with large losses.
        </p>
        <p className="text-xs text-[var(--accent-danger)]">
          We may pay this cost, but we will lose API access next month.
        </p>
        <p className="text-xs text-[var(--foreground-muted)] mt-2">
          max($0, $5,000 + P&amp;L) × {arbitrageMargin}% = max($0, {formatCurrency(5000 + winLoss)}) × {arbitrageMargin}%                                                                                                                       </p>
      </div>
    </div>
  );
}
