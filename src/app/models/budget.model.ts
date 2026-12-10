export type CurrencyCode = 'DT' | 'EUR' | 'USD';

export interface BudgetConfig {
  id: string;
  userId?: string;
  monthlyLimit: number;
}

export interface ExchangeRatesResponse {
  result: string;
  rates: Record<string, number>;
}
