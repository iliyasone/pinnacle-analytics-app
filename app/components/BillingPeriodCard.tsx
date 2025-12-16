'use client';

import {
  formatCurrency,
  getTurnoverProgress,
  getRemainingTurnover,
  calculatePotentialCharge,
  getDaysRemaining,
  REQUIRED_TURNOVER,
} from '../lib/calculations';

interface BillingPeriodCardProps {
  turnover: number;
  winLoss: number;
  periodStart: string;
  periodEnd: string;
  billingDay: number;
  loading: boolean;
}

export function BillingPeriodCard({
  turnover,
  winLoss,
  periodStart,
  periodEnd,
  billingDay,
  loading,
}: BillingPeriodCardProps) {
  if (loading) {
    return (
      <div className="card">
        <div className="card-header">Billing Period</div>
        <div className="skeleton h-4 w-48 mb-4" />
        <div className="skeleton h-8 w-full mb-4" />
        <div className="skeleton h-4 w-32" />
      </div>
    );
  }

  const progress = getTurnoverProgress(turnover);
  const remaining = getRemainingTurnover(turnover);
  const daysRemaining = getDaysRemaining(billingDay);
  const potentialCharge = calculatePotentialCharge(winLoss);
  const isTurnoverMet = remaining === 0;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-2">
        <div className="card-header mb-0">Billing Period Turnover</div>
        <span className="text-xs text-[var(--foreground-muted)]">
          Day {billingDay} of each month
        </span>
      </div>

      <p className="text-sm text-[var(--foreground-muted)] mb-4">
        {formatDate(periodStart)} — {formatDate(periodEnd)} ({daysRemaining} days remaining)
      </p>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-medium">{formatCurrency(turnover)}</span>
          <span className="text-[var(--foreground-muted)]">
            {formatCurrency(REQUIRED_TURNOVER)} required
          </span>
        </div>
        <div className="progress-bar">
          <div
            className={`progress-bar-fill ${isTurnoverMet ? 'success' : ''}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-[var(--foreground-muted)] mt-1">
          <span>{progress.toFixed(1)}% complete</span>
          {!isTurnoverMet && (
            <span>{formatCurrency(remaining)} remaining</span>
          )}
        </div>
      </div>

      {/* Period P&L */}
      <div className="flex items-center justify-between py-3 border-t border-[var(--border-light)]">
        <span className="text-sm text-[var(--foreground-muted)]">Period P&amp;L</span>
        <span className={`font-medium ${winLoss >= 0 ? 'text-[var(--accent-success)]' : 'text-[var(--accent-danger)]'}`}>
          {winLoss >= 0 ? '+' : ''}{formatCurrency(winLoss)}
        </span>
      </div>

      {/* Potential charge warning */}
      {!isTurnoverMet && (
        <div className="py-3 border-t border-[var(--border-light)]">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--foreground-muted)]">
              Charge if turnover not met
            </span>
            <span className="font-medium text-[var(--accent-warning)]">
              {formatCurrency(potentialCharge)}
            </span>
          </div>
          <p className="text-xs text-[var(--foreground-muted)] mt-1">
            Formula: min($5,000, $5,000 + P&amp;L)
          </p>
        </div>
      )}

      {isTurnoverMet && (
        <div className="py-3 border-t border-[var(--border-light)]">
          <p className="text-sm text-[var(--accent-success)] flex items-center gap-2">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Turnover requirement met for this period
          </p>
        </div>
      )}
    </div>
  );
}
