import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, map, switchMap, throwError } from 'rxjs';
import { BudgetConfig } from '../models/budget.model';
import { User } from '../models/user.model';

const STORAGE_KEY = 'budgetzen_user';

/** Service d'authentification léger s'appuyant sur JSON Server (/users et /budgets). */
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000';

  private readonly userSubject = new BehaviorSubject<User | null>(this.readStoredUser());
  readonly currentUser$ = this.userSubject.asObservable();

  get currentUser(): User | null {
    return this.userSubject.value;
  }

  login(email: string, password: string): Observable<User> {
    const cleanEmail = email.trim().toLowerCase();
    return this.http
      .get<User[]>(`${this.apiUrl}/users?email=${encodeURIComponent(cleanEmail)}`)
      .pipe(
        map((users) => {
          const found = users.find((u) => String(u.password) === password);
          if (!found) {
            throw new Error('Email ou mot de passe incorrect.');
          }
          const safeUser: User = { id: found.id, name: found.name, email: found.email };
          this.saveUser(safeUser);
          return safeUser;
        }),
      );
  }

  register(name: string, email: string, password: string, monthlyLimit: number): Observable<User> {
    const cleanEmail = email.trim().toLowerCase();
    return this.http.get<User[]>(`${this.apiUrl}/users?email=${encodeURIComponent(cleanEmail)}`).pipe(
      switchMap((existing) => {
        if (existing.length > 0) {
          return throwError(() => new Error('Un compte existe déjà avec cet email.'));
        }
        return this.http
          .post<User>(`${this.apiUrl}/users`, {
            name: name.trim(),
            email: cleanEmail,
            password,
          })
          .pipe(
            switchMap((created) =>
              this.http
                .post<BudgetConfig>(`${this.apiUrl}/budgets`, {
                  userId: created.id,
                  monthlyLimit,
                })
                .pipe(
                  map(() => {
                    const safeUser: User = { id: created.id, name: created.name, email: created.email };
                    this.saveUser(safeUser);
                    return safeUser;
                  }),
                ),
            ),
          );
      }),
    );
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.userSubject.next(null);
  }

  private saveUser(user: User): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    this.userSubject.next(user);
  }

  private readStoredUser(): User | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }
}
