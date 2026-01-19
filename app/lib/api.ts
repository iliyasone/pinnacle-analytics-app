import {
  ClientBalanceResponse,
  AccountInfoResponse,
  BillingPeriodBetsResponse,
  BillingPeriodSelector,
  BetsResponseModel,
} from './types';

const getBackendUrl = (): string => {
  const url = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!url) {
    throw new Error('BACKEND_URL environment variable is not set');
  }
  return url.endsWith('/') ? url.slice(0, -1) : url;
};

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(
  endpoint: string,
  apiKey: string,
  options: RequestInit = {}
): Promise<T> {
  const backendUrl = getBackendUrl();
  const url = `${backendUrl}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new ApiError(response.status, errorText || `HTTP ${response.status}`);
  }

  return response.json();
}

export async function getClientBalance(apiKey: string): Promise<ClientBalanceResponse> {
  return fetchApi<ClientBalanceResponse>('/get_client_balance', apiKey, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export async function getAccountInfo(apiKey: string): Promise<AccountInfoResponse> {
  return fetchApi<AccountInfoResponse>('/account_info', apiKey, {
    method: 'GET',
  });
}

export async function getBillingPeriodBets(
  apiKey: string,
  period: BillingPeriodSelector = 'CURRENT',
  apiGainedAccess?: string | null
): Promise<BillingPeriodBetsResponse> {
  const body: { period: BillingPeriodSelector; api_gained_access?: string | null } = { period };
  if (apiGainedAccess !== undefined && apiGainedAccess !== null) {
    // Convert YYYY-MM-DD to ISO format: YYYY-MM-DDTHH:mm:ssZ
    body.api_gained_access = apiGainedAccess.match(/^\d{4}-\d{2}-\d{2}$/)
      ? `${apiGainedAccess}T00:00:00Z`
      : apiGainedAccess;
  }
  return fetchApi<BillingPeriodBetsResponse>('/billing_period_bets', apiKey, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function getBets(
  apiKey: string,
  options?: {
    days?: number;
    from_date?: string;
    to_date?: string;
  }
): Promise<BetsResponseModel> {
  const body: Record<string, unknown> = {};

  if (options) {
    if (options.days !== undefined) {
      body.days = options.days;
    }
    if (options.from_date) {
      // Convert YYYY-MM-DD to ISO format: YYYY-MM-DDTHH:mm:ssZ
      body.from_date = options.from_date.match(/^\d{4}-\d{2}-\d{2}$/)
        ? `${options.from_date}T00:00:00Z`
        : options.from_date;
    }
    if (options.to_date) {
      // Convert YYYY-MM-DD to ISO format: YYYY-MM-DDTHH:mm:ssZ
      body.to_date = options.to_date.match(/^\d{4}-\d{2}-\d{2}$/)
        ? `${options.to_date}T23:59:59Z`
        : options.to_date;
    }
  }

  return fetchApi<BetsResponseModel>('/get_bets', apiKey, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export { ApiError };
