'use client';

import { BillingPeriodSelector } from '../lib/types';

interface PeriodSelectorProps {
  selectedPeriod: BillingPeriodSelector;
  onPeriodChange: (period: BillingPeriodSelector) => void;
}

export function PeriodSelector({ selectedPeriod, onPeriodChange }: PeriodSelectorProps) {
  return (
    <div className="flex gap-2 p-1 bg-[var(--background-tertiary)] rounded-lg w-fit">
      <button
        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
          selectedPeriod === 'CURRENT'
            ? 'bg-[var(--background-secondary)] text-[var(--foreground)]'
            : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
        }`}
        onClick={() => onPeriodChange('CURRENT')}
      >
        Current Period
      </button>
      <button
        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
          selectedPeriod === 'PREVIOUS'
            ? 'bg-[var(--background-secondary)] text-[var(--foreground)]'
            : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
        }`}
        onClick={() => onPeriodChange('PREVIOUS')}
      >
        Previous Period
      </button>
    </div>
  );
}
