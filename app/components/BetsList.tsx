'use client';

import { StraightBet, BetStatus2 } from '../lib/types';
import { formatUSDT } from '../lib/calculations';

interface BetsListProps {
  bets: StraightBet[];
  loading: boolean;
  cacheAge: number | null;
  onRefresh: () => void;
}

function getBadgeClass(status: BetStatus2): string {
  switch (status) {
    case 'WON':
    case 'HALF_WON_HALF_PUSHED':
      return 'badge-won';
    case 'LOST':
    case 'HALF_LOST_HALF_PUSHED':
      return 'badge-lost';
    case 'REFUNDED':
    case 'CANCELLED':
      return 'badge-refunded';
    default:
      return 'badge-pending';
  }
}

function formatCacheAge(ageMs: number): string {
  const minutes = Math.floor(ageMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes === 1) return '1 minute ago';
  if (minutes < 60) return `${minutes} minutes ago`;
  const hours = Math.floor(minutes / 60);
  if (hours === 1) return '1 hour ago';
  return `${hours} hours ago`;
}

export function BetsList({ bets, loading, cacheAge, onRefresh }: BetsListProps) {
  // Sort bets by placedAt date (most recent first)
  const sortedBets = [...bets].sort(
    (a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime()
  );

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="card-header mb-0">Recent Bets</div>
          {cacheAge !== null && !loading && (
            <p className="text-xs text-[var(--foreground-muted)]">
              Updated {formatCacheAge(cacheAge)}
            </p>
          )}
        </div>
        <button
          className="btn btn-secondary flex items-center gap-2"
          onClick={onRefresh}
          disabled={loading}
        >
          {loading ? (
            <div className="spinner w-4 h-4" />
          ) : (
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
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          )}
          Refresh
        </button>
      </div>

      {loading && sortedBets.length === 0 ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-16 w-full" />
          ))}
        </div>
      ) : sortedBets.length === 0 ? (
        <p className="text-[var(--foreground-muted)] text-center py-8">
          No bets found in this period
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Event</th>
                <th>Type</th>
                <th>Risk</th>
                <th>Status</th>
                <th className="text-right">Win/Loss</th>
              </tr>
            </thead>
            <tbody>
              {sortedBets.map((bet) => (
                <tr key={bet.betId}>
                  <td className="whitespace-nowrap">
                    <div className="text-sm">
                      {new Date(bet.placedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </div>
                    <div className="text-xs text-[var(--foreground-muted)]">
                      {new Date(bet.placedAt).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </td>
                  <td>
                    <div className="text-sm font-medium">
                      {bet.team1 && bet.team2
                        ? `${bet.team1} vs ${bet.team2}`
                        : bet.teamName || 'Unknown Event'}
                    </div>
                    {bet.teamName && bet.team1 && bet.team2 && (
                      <div className="text-xs text-[var(--foreground-muted)]">
                        {bet.teamName}
                        {bet.handicap !== null && bet.handicap !== undefined && ` (${bet.handicap > 0 ? '+' : ''}${bet.handicap})`}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className="text-xs uppercase text-[var(--foreground-muted)]">
                      {bet.betType}
                    </span>
                  </td>
                  <td className="whitespace-nowrap">
                    ${bet.risk.toFixed(2)}
                  </td>
                  <td>
                    <span className={`badge ${getBadgeClass(bet.betStatus2)}`}>
                      {bet.betStatus2}
                    </span>
                  </td>
                  <td className="text-right whitespace-nowrap">
                    {bet.winLoss !== null && bet.winLoss !== undefined ? (
                      <span
                        className={
                          bet.winLoss >= 0
                            ? 'text-[var(--accent-success)]'
                            : 'text-[var(--accent-danger)]'
                        }
                      >
                        {formatUSDT(bet.winLoss)}
                      </span>
                    ) : (
                      <span className="text-[var(--foreground-muted)]">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
