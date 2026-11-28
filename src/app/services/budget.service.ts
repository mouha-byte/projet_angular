import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, catchError, map, of, tap } from 'rxjs';
import { BudgetConfig, CurrencyCode, ExchangeRatesResponse } from '../models/budget.model';
import { AuthService } from './auth.service';

const FALLBACK_RATES: Record<CurrencyCode, number> = {
  MAD: 1,
  EUR: 0.092,
  USD: 0.1,
};

/**
 * Service partagé gérant le budget mensuel propre à chaque utilisateur (/budgets)
 * et les taux de change via l'API publique open.er-api.com.
 */
@Injectable({
  providedIn: 'root',
})
export class BudgetService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly budgetsUrl = 'http://localhost:3000/budgets';
  private readonly ratesUrl = 'https://open.er-api.com/v6/latest/MAD';

  private currentBudgetId = '1';
  private readonly limitSubject = new BehaviorSubject<number>(12000);
  private readonly currencySubject = new BehaviorSubject<CurrencyCode>('MAD');
  private readonly ratesSubject = new BehaviorSubject<Record<CurrencyCode, number>>(FALLBACK_RATES);

  readonly monthlyLimit$ = this.limitSubject.asObservable();
  readonly currency$ = this.currencySubject.asObservable();
  readonly rates$ = this.ratesSubject.asObservable();

  loadBudget(): Observable<BudgetConfig> {
    const userId = this.auth.currentUser?.id;
    if (!userId) {
      return of({ id: '1', monthlyLimit: 12000 });
    }

    return this.http.get<BudgetConfig[]>(this.budgetsUrl).pipe(
      map(
        (list) =>
          list.find((b) => String(b.userId) === String(userId)) ?? {
            id: '1',
            userId,
            monthlyLimit: 5000,
          },
      ),
      tap((cfg) => {
        this.currentBudgetId = cfg.id;
        this.limitSubject.next(cfg.monthlyLimit);
      }),
      catchError(() => of({ id: this.currentBudgetId, monthlyLimit: this.limitSubject.value })),
    );
  }

  updateMonthlyLimit(monthlyLimit: number): Observable<BudgetConfig> {
    return this.http
      .patch<BudgetConfig>(`${this.budgetsUrl}/${this.currentBudgetId}`, { monthlyLimit })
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
