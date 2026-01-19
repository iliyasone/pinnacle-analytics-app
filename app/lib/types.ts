// API Response Types

export interface BalanceData {
  availableBalance: number;
  outstandingTransactions: number;
  givenCredit?: number;
  currency: string;
}

export interface ClientBalanceResponse {
  data: BalanceData;
}

export interface AccountInfoResponse {
  account_name: string | null;
  base_api_url: string | null;
}

export type BetStatus = 'ACCEPTED' | 'CANCELLED' | 'LOSE' | 'PENDING_ACCEPTANCE' | 'REFUNDED' | 'NOT_ACCEPTED' | 'WON' | 'REJECTED';
export type BetStatus2 = 'ACCEPTED' | 'CANCELLED' | 'LOST' | 'PENDING_ACCEPTANCE' | 'REFUNDED' | 'NOT_ACCEPTED' | 'WON' | 'REJECTED' | 'HALF_WON_HALF_PUSHED' | 'HALF_LOST_HALF_PUSHED';
export type BetTypeFull = 'MONEYLINE' | 'TEAM_TOTAL_POINTS' | 'SPREAD' | 'TOTAL_POINTS' | 'SPECIAL' | 'PARLAY' | 'TEASER' | 'MANUAL';
export type OddsFormat = 'AMERICAN' | 'DECIMAL' | 'HONGKONG' | 'INDONESIAN' | 'MALAY';

export interface CancellationDetails {
  key: string;
  value: string;
}

export interface CancellationReason {
  code: string;
  details: CancellationDetails[];
}

export interface StraightBet {
  betId: number;
  wagerNumber: number;
  placedAt: string;
  betStatus: BetStatus;
  betStatus2: BetStatus2;
  betType: BetTypeFull;
  win: number;
  risk: number;
  oddsFormat: OddsFormat;
  updateSequence: number;
  price: number;
  isLive: boolean;
  eventStartTime: string;
  winLoss?: number | null;
  customerCommission?: number | null;
  cancellationReason?: CancellationReason;
  sportId?: number;
  leagueId?: number;
  eventId?: number;
  handicap?: number | null;
  teamName?: string;
  side?: 'OVER' | 'UNDER' | null;
  team1?: string;
  team2?: string;
  periodNumber?: number;
  team1Score?: number | null;
  team2Score?: number | null;
  ftTeam1Score?: number | null;
  ftTeam2Score?: number | null;
  resultingUnit?: string;
}

export interface BetsResponseModel {
  moreAvailable: boolean;
  pageSize: number;
  fromRecord: number;
  toRecord: number;
  straightBets: StraightBet[];
  parlayBets: unknown[];
  teaserBets: unknown[];
  specialBets: unknown[];
  manualBets: unknown[];
}

export interface BillingPeriodBetsResponse {
  billing_period_day: number;
  period_start: string;
  period_end: string;
  bets: BetsResponseModel;
}

export type BillingPeriodSelector = 'CURRENT' | 'PREVIOUS' | 'CUSTOM';

// Cache types
export interface CachedData<T> {
  data: T;
  timestamp: number;
}

// App state types
export interface AppSettings {
  apiKey: string;
  arbitrageMargin: number; // percentage, default 2
  apiGainedAccess?: string | null; // ISO 8601 timestamp or null
}

// Statuses that count towards turnover
export const TURNOVER_STATUSES: BetStatus2[] = ['ACCEPTED', 'WON', 'LOST', 'REFUNDED', 'HALF_LOST_HALF_PUSHED', 'HALF_WON_HALF_PUSHED'];
