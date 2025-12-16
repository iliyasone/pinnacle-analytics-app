import { StraightBet, BillingPeriodBetsResponse, TURNOVER_STATUSES } from './types';

const REQUIRED_TURNOVER = 50000;
const MIN_CHARGE = 5000;

// Get all bets from the billing period response
export function getAllBets(betsResponse: BillingPeriodBetsResponse): StraightBet[] {
  return betsResponse.bets.straightBets || [];
}

// Calculate turnover (sum of risk for qualifying bets)
export function calculateTurnover(bets: StraightBet[]): number {
  return bets
    .filter(bet => TURNOVER_STATUSES.includes(bet.betStatus2))
    .reduce((sum, bet) => sum + bet.risk, 0);
}

// Calculate total win/loss
export function calculateWinLoss(bets: StraightBet[]): number {
  return bets
    .filter(bet => TURNOVER_STATUSES.includes(bet.betStatus2))
    .reduce((sum, bet) => sum + (bet.winLoss || 0), 0);
}

// Calculate PnL for today
export function calculateTodayPnL(bets: StraightBet[]): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return bets
    .filter(bet => {
      const betDate = new Date(bet.placedAt);
      betDate.setHours(0, 0, 0, 0);
      return betDate.getTime() === today.getTime() && TURNOVER_STATUSES.includes(bet.betStatus2);
    })
    .reduce((sum, bet) => sum + (bet.winLoss || 0), 0);
}

// Calculate PnL for current week (Monday to Sunday)
export function calculateWeekPnL(bets: StraightBet[]): number {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  monday.setHours(0, 0, 0, 0);

  return bets
    .filter(bet => {
      const betDate = new Date(bet.placedAt);
      return betDate >= monday && TURNOVER_STATUSES.includes(bet.betStatus2);
    })
    .reduce((sum, bet) => sum + (bet.winLoss || 0), 0);
}

// Get remaining turnover needed
export function getRemainingTurnover(currentTurnover: number): number {
  return Math.max(0, REQUIRED_TURNOVER - currentTurnover);
}

// Calculate turnover progress percentage
export function getTurnoverProgress(currentTurnover: number): number {
  return Math.min(100, (currentTurnover / REQUIRED_TURNOVER) * 100);
}

// Calculate potential charge if turnover not met
// Formula: min($5,000, $5,000 + P&L) - losses reduce the charge
export function calculatePotentialCharge(winLoss: number): number {
  return Math.max(0, Math.min(MIN_CHARGE, MIN_CHARGE + winLoss));
}

// Calculate internal arbitrage cost
// Formula: remaining_turnover × margin
export function calculateInternalArbitrageCost(
  remainingTurnover: number,
  marginPercent: number
): number {
  return remainingTurnover * (marginPercent / 100);
}

// Calculate external arbitrage cost (burn account)
// Formula: max(0, 5,000 + winLoss) × margin 
export function calculateExternalArbitrageCost(
  winLoss: number,
  marginPercent: number
): number {
  return Math.max(0, MIN_CHARGE + winLoss) * (marginPercent / 100);
}

// Format currency
export function formatCurrency(value: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

// Format USDT (for bet display)
export function formatUSDT(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)} USDT`;
}

// Get days remaining in billing period
// Calculate based on billing_period_day since API period_end may not be accurate
export function getDaysRemaining(billingDay: number): number {
  const now = new Date();
  const currentDay = now.getDate();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  let endDate: Date;
  if (currentDay < billingDay) {
    // End date is this month
    endDate = new Date(currentYear, currentMonth, billingDay);
  } else {
    // End date is next month
    endDate = new Date(currentYear, currentMonth + 1, billingDay);
  }

  const diff = endDate.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export { REQUIRED_TURNOVER, MIN_CHARGE };
