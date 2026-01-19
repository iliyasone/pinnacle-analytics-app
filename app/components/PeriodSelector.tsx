'use client';

import { BillingPeriodSelector } from '../lib/types';
import { useState } from 'react';
import { Calendar } from './Calendar';

interface PeriodSelectorProps {
  selectedPeriod: BillingPeriodSelector;
  onPeriodChange: (period: BillingPeriodSelector, fromDate?: string, toDate?: string) => void;
  customFromDate?: string;
  customToDate?: string;
}

export function PeriodSelector({
  selectedPeriod,
  onPeriodChange,
  customFromDate = '',
  customToDate = '',
}: PeriodSelectorProps) {
  const [fromDate, setFromDate] = useState(customFromDate);
  const [toDate, setToDate] = useState(customToDate);

  const handleCustomSearch = () => {
    if (!fromDate || !toDate) {
      alert('Please select both start and end dates');
      return;
    }
    onPeriodChange('CUSTOM', fromDate, toDate);
  };

  return (
    <div className="flex flex-col gap-4">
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
        <button
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            selectedPeriod === 'CUSTOM'
              ? 'bg-[var(--background-secondary)] text-[var(--foreground)]'
              : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
          }`}
          onClick={() => onPeriodChange('CUSTOM')}
        >
          Custom
        </button>
      </div>

      {selectedPeriod === 'CUSTOM' && (
        <div className="card p-4 bg-[var(--background-secondary)]">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-2">From Date</label>
              <Calendar value={fromDate} onChange={setFromDate} maxDate={toDate} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">To Date</label>
              <Calendar value={toDate} onChange={setToDate} />
            </div>
          </div>
          <button
            className="btn btn-primary w-full"
            onClick={handleCustomSearch}
          >
            Search Custom Period
          </button>
        </div>
      )}
    </div>
  );
}
