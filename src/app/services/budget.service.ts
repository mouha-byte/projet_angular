import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, catchError, map, of, tap } from 'rxjs';
import { BudgetConfig, CurrencyCode, ExchangeRatesResponse } from '../models/budget.model';

const FALLBACK_RATES: Record<CurrencyCode, number> = {
  MAD: 1,
  EUR: 0.092,
  USD: 0.1,
};

/**
 * Service partagé combinant l'API locale JSON Server (/budgets)
 * et une API publique externe de taux de change (open.er-api.com).
 */
@Injectable({
  providedIn: 'root',
})
export class BudgetService {
  private readonly http = inject(HttpClient);
  private readonly budgetUrl = 'http://localhost:3000/budgets/1';
  private readonly ratesUrl = 'https://open.er-api.com/v6/latest/MAD';

  private readonly limitSubject = new BehaviorSubject<number>(5500);
  private readonly currencySubject = new BehaviorSubject<CurrencyCode>('MAD');
  private readonly ratesSubject = new BehaviorSubject<Record<CurrencyCode, number>>(FALLBACK_RATES);

  readonly monthlyLimit$ = this.limitSubject.asObservable();
  readonly currency$ = this.currencySubject.asObservable();
  readonly rates$ = this.ratesSubject.asObservable();

  loadBudget(): Observable<BudgetConfig> {
    return this.http.get<BudgetConfig>(this.budgetUrl).pipe(
      tap((cfg) => this.limitSubject.next(cfg.monthlyLimit)),
      catchError(() => of({ id: '1', monthlyLimit: this.limitSubject.value })),
    );
  }

  updateMonthlyLimit(monthlyLimit: number): Observable<BudgetConfig> {
    return this.http
      .patch<BudgetConfig>(this.budgetUrl, { monthlyLimit })
      .pipe(tap((cfg) => this.limitSubject.next(cfg.monthlyLimit)));
  }

  loadExchangeRates(): Observable<Record<CurrencyCode, number>> {
    return this.http.get<ExchangeRatesResponse>(this.ratesUrl).pipe(
      map((res) => ({
        MAD: 1,
        EUR: res.rates['EUR'] ?? FALLBACK_RATES.EUR,
        USD: res.rates['USD'] ?? FALLBACK_RATES.USD,
      })),
      tap((rates) => this.ratesSubject.next(rates)),
      catchError(() => of(FALLBACK_RATES)),
    );
  }

  setCurrency(currency: CurrencyCode): void {
    this.currencySubject.next(currency);
  }
}
