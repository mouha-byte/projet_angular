import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, catchError, finalize, map, tap, throwError } from 'rxjs';
import { Expense } from '../models/expense.model';
import { AuthService } from './auth.service';

/**
 * Service partagé gérant les dépenses via JSON Server (HttpClient)
 * filtrées par utilisateur connecté et diffusées via BehaviorSubject.
 */
@Injectable({
  providedIn: 'root',
})
export class ExpenseService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly apiUrl = 'http://localhost:3000/expenses';

  private readonly expensesSubject = new BehaviorSubject<Expense[]>([]);
  private readonly loadingSubject = new BehaviorSubject<boolean>(false);
  private readonly errorSubject = new BehaviorSubject<string>('');

  readonly expenses$ = this.expensesSubject.asObservable();
  readonly loading$ = this.loadingSubject.asObservable();
  readonly error$ = this.errorSubject.asObservable();

  loadExpenses(): Observable<Expense[]> {
    this.loadingSubject.next(true);
    this.errorSubject.next('');
    const userId = this.auth.currentUser?.id;

    return this.http.get<Expense[]>(this.apiUrl).pipe(
      map((items) => (userId ? items.filter((e) => String(e.userId) === String(userId)) : items)),
      tap((items) => this.expensesSubject.next(items)),
      catchError((err) => {
        this.errorSubject.next(
          'Impossible de contacter JSON Server (http://localhost:3000). Lancez "npm start".',
        );
        return throwError(() => err);
      }),
      finalize(() => this.loadingSubject.next(false)),
    );
  }

  clearExpenses(): void {
    this.expensesSubject.next([]);
  }

  getExpenseById(id: string): Observable<Expense> {
    return this.http.get<Expense>(`${this.apiUrl}/${id}`);
  }

  addExpense(payload: Omit<Expense, 'id'>): Observable<Expense> {
    const userId = this.auth.currentUser?.id;
    const body = userId ? { ...payload, userId } : payload;
    return this.http.post<Expense>(this.apiUrl, body).pipe(
      tap((created) => {
        this.expensesSubject.next([...this.expensesSubject.value, created]);
      }),
    );
  }

  updateExpense(id: string, changes: Partial<Expense>): Observable<Expense> {
    return this.http.patch<Expense>(`${this.apiUrl}/${id}`, changes).pipe(
      tap((updated) => {
        const next = this.expensesSubject.value.map((e) => (e.id === id ? updated : e));
        this.expensesSubject.next(next);
      }),
    );
  }

  deleteExpense(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        const next = this.expensesSubject.value.filter((e) => e.id !== id);
        this.expensesSubject.next(next);
      }),
    );
  }
}
