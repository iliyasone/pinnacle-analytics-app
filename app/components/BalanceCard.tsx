'use client';

import { BalanceData } from '../lib/types';
import { formatCurrency } from '../lib/calculations';

interface BalanceCardProps {
  balance: BalanceData | null;
  loading: boolean;
}

const DANGER_THRESHOLD = 5000;
const WARNING_THRESHOLD = 6000;

export function BalanceCard({ balance, loading }: BalanceCardProps) {
  if (loading) {
    return (
      <div className="card">
        <div className="card-header">Current Balance</div>
        <div className="skeleton h-10 w-40 mb-2" />
        <div className="skeleton h-4 w-32" />
      </div>
    );
  }

  if (!balance) {
    return (
      <div className="card">
        <div className="card-header">Current Balance</div>
        <p className="text-[var(--foreground-muted)]">Unable to load balance</p>
      </div>
    );
  }

  const availableBalance = balance.availableBalance;
  const isDanger = availableBalance < DANGER_THRESHOLD;
  const isWarning = !isDanger && availableBalance < WARNING_THRESHOLD;

  return (
    <div className="card">
      <div className="card-header">Current Balance</div>
      <div className="flex items-center gap-3">
        <span className="text-3xl font-bold">
          {formatCurrency(availableBalance, balance.currency)}
        </span>
        {isDanger && (
          <span className="warning-indicator danger" title="Balance below $5,000 - Critical!">
            !
          </span>
        )}
        {isWarning && (
          <span className="warning-indicator warning" title="Balance below $6,000 - Warning">
            !
          </span>
        )}
      </div>
      {balance.outstandingTransactions !== 0 && (
        <p className="text-sm text-[var(--foreground-muted)] mt-2">
          Outstanding: {formatCurrency(balance.outstandingTransactions, balance.currency)}
        </p>
      )}
      {isDanger && (
        <p className="text-sm text-[var(--accent-danger)] mt-2">
          Balance is critically low. Deposit required within 24 hours of notice to maintain API access.
        </p>
      )}
      {isWarning && (
        <p className="text-sm text-[var(--accent-warning)] mt-2">
          Balance is approaching minimum threshold ($5,000).
        </p>
      )}
    </div>
  );
}
