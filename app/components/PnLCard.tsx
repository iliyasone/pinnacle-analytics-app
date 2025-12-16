'use client';

import { formatCurrency } from '../lib/calculations';

interface PnLCardProps {
  todayPnL: number;
  weekPnL: number;
  loading: boolean;
}

function PnLValue({ value, loading }: { value: number; loading: boolean }) {
  if (loading) {
    return <div className="skeleton h-8 w-24" />;
  }

  const isPositive = value >= 0;
  const colorClass = isPositive ? 'text-[var(--accent-success)]' : 'text-[var(--accent-danger)]';

  return (
    <span className={`text-2xl font-bold ${colorClass}`}>
      {isPositive ? '+' : ''}{formatCurrency(value)}
    </span>
  );
}

export function PnLCard({ todayPnL, weekPnL, loading }: PnLCardProps) {
  return (
    <div className="card">
      <div className="grid grid-cols-2 gap-6">
        <div>
          <div className="card-header">Today&apos;s P&amp;L</div>
          <PnLValue value={todayPnL} loading={loading} />
        </div>
        <div>
          <div className="card-header">This Week&apos;s P&amp;L</div>
          <PnLValue value={weekPnL} loading={loading} />
        </div>
      </div>
    </div>
  );
}
