import {
  ClientBalanceResponse,
  AccountInfoResponse,
  BillingPeriodBetsResponse,
  BillingPeriodSelector,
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
  period: BillingPeriodSelector = 'CURRENT'
): Promise<BillingPeriodBetsResponse> {
  return fetchApi<BillingPeriodBetsResponse>('/billing_period_bets', apiKey, {
    method: 'POST',
    body: JSON.stringify({ period }),
  });
}

export { ApiError };
