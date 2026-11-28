export type CurrencyCode = 'MAD' | 'EUR' | 'USD';

export interface BudgetConfig {
  id: string;
  userId?: string;
  monthlyLimit: number;
}

export interface ExchangeRatesResponse {
  result: string;
  rates: Record<string, number>;
}
