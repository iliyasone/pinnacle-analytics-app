'use client';

import { useState } from 'react';

interface CalendarProps {
  value: string;
  onChange: (date: string) => void;
  maxDate?: string;
}

export function Calendar({ value, onChange, maxDate }: CalendarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [displayMonth, setDisplayMonth] = useState<Date>(() => {
    if (value) {
      return new Date(value + 'T00:00:00');
    }
    return new Date();
  });

  const currentDate = value ? new Date(value + 'T00:00:00') : null;

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const handlePrevMonth = () => {
    setDisplayMonth(new Date(displayMonth.getFullYear(), displayMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setDisplayMonth(new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1));
  };

  const handleSelectDay = (day: number) => {
    const selected = new Date(displayMonth.getFullYear(), displayMonth.getMonth(), day);
    const dateString = selected.toISOString().split('T')[0];
    onChange(dateString);
    setIsOpen(false);
  };

  const daysInMonth = getDaysInMonth(displayMonth);
  const firstDay = getFirstDayOfMonth(displayMonth);
  const days = [];

  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const monthName = displayMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const maxDateObj = maxDate ? new Date(maxDate + 'T00:00:00') : null;

  return (
    <div className="relative">
      <div className="flex gap-2">
        <input
          type="date"
          className="input flex-1"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          max={maxDate}
        />
        <button
          type="button"
          className="px-3 py-2 bg-[var(--background-tertiary)] hover:bg-[var(--background-secondary)] rounded-md transition-colors"
          onClick={() => setIsOpen(!isOpen)}
        >
          📅
        </button>
        {value && (
          <button
            type="button"
            className="px-3 py-2 bg-[var(--background-tertiary)] hover:bg-[var(--background-secondary)] rounded-md transition-colors text-[var(--foreground-muted)]"
            onClick={() => onChange('')}
            title="Clear date"
          >
            ✕
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 bg-[var(--background-secondary)] border border-[var(--border)] rounded-lg shadow-lg p-4 z-50 min-w-64">
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              className="text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
              onClick={handlePrevMonth}
            >
              ←
            </button>
            <span className="font-semibold text-sm">{monthName}</span>
            <button
              type="button"
              className="text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
              onClick={handleNextMonth}
            >
              →
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
              <div key={day} className="text-center text-xs font-medium text-[var(--foreground-muted)]">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} />;
              }

              const isSelected =
                currentDate &&
                currentDate.getFullYear() === displayMonth.getFullYear() &&
                currentDate.getMonth() === displayMonth.getMonth() &&
                currentDate.getDate() === day;

              const isDisabled =
                maxDateObj &&
                new Date(displayMonth.getFullYear(), displayMonth.getMonth(), day) > maxDateObj
                  ? true
                  : false;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => !isDisabled && handleSelectDay(day)}
                  disabled={isDisabled}
                  className={`
                    p-2 text-sm rounded transition-colors
                    ${isSelected
                      ? 'bg-[var(--accent-primary)] text-white'
                      : isDisabled
                        ? 'text-[var(--foreground-muted)] cursor-not-allowed'
                        : 'hover:bg-[var(--background-tertiary)] text-[var(--foreground)]'
                    }
                  `}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
