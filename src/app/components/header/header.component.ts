import { AsyncPipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Subscription, map } from 'rxjs';
import { CurrencyCode } from '../../models/budget.model';
import { AuthService } from '../../services/auth.service';
import { BudgetService } from '../../services/budget.service';
import { ExpenseService } from '../../services/expense.service';
import { ModalService } from '../../services/modal.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, AsyncPipe],
  template: `
    <header class="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div class="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <a routerLink="/expenses" class="flex items-center gap-2.5">
          <span
            class="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-sm font-bold text-white shadow-xs"
          >
            BZ
          </span>
          <div>
            <span class="text-base font-bold tracking-tight text-slate-900">BudgetZen</span>
            <span class="hidden text-xs text-slate-500 sm:block">Suivi &amp; conversion multi-devises</span>
          </div>
        </a>

        @if (currentUser$ | async; as user) {
          <nav class="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <a
              routerLink="/expenses"
              routerLinkActive="bg-teal-50 text-teal-700"
              [routerLinkActiveOptions]="{ exact: true }"
              class="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              Dépenses
              <span
                class="ml-1 inline-flex items-center rounded-full bg-teal-100 px-2 py-0.5 text-xs font-semibold text-teal-800"
              >
                {{ count$ | async }}
              </span>
            </a>

            <a
              routerLink="/statistiques"
              routerLinkActive="bg-teal-50 text-teal-700"
              class="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              Statistiques
            </a>

            <a
              routerLink="/budget"
              routerLinkActive="bg-teal-50 text-teal-700"
              class="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              Budget
            </a>

            <select
              aria-label="Devise d'affichage"
              [value]="currency$ | async"
              (change)="onCurrencyChange($any($event.target).value)"
              class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-teal-500 focus:outline-none"
            >
              <option value="MAD">MAD (DH)</option>
              <option value="EUR">EUR (€)</option>
              <option value="USD">USD ($)</option>
            </select>

            <button
              type="button"
              (click)="modalService.openAdd()"
              class="rounded-lg bg-teal-600 px-3.5 py-1.5 text-sm font-medium text-white shadow-xs transition hover:bg-teal-700"
            >
              + Ajouter
            </button>

            <span class="hidden rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 md:inline-block">
              {{ user.name }}
            </span>

            <button
              type="button"
              (click)="onLogout()"
              class="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Déconnexion
            </button>
          </nav>
        } @else {
          <a
            routerLink="/login"
            class="rounded-lg bg-teal-600 px-3.5 py-1.5 text-sm font-medium text-white shadow-xs hover:bg-teal-700"
          >
            Connexion
          </a>
        }
      </div>
    </header>
  `,
})
export class HeaderComponent implements OnInit, OnDestroy {
  private readonly auth = inject(AuthService);
  private readonly expenseService = inject(ExpenseService);
  private readonly budgetService = inject(BudgetService);
  private readonly router = inject(Router);
  readonly modalService = inject(ModalService);

  private readonly sub = new Subscription();

  readonly currentUser$ = this.auth.currentUser$;
  readonly count$ = this.expenseService.expenses$.pipe(map((list) => list.length));
  readonly currency$ = this.budgetService.currency$;

  ngOnInit(): void {
    this.budgetService.loadExchangeRates().subscribe({ error: () => void 0 });

    this.sub.add(
      this.auth.currentUser$.subscribe((user) => {
        if (user) {
          this.expenseService.loadExpenses().subscribe({ error: () => void 0 });
          this.budgetService.loadBudget().subscribe({ error: () => void 0 });
        } else {
          this.expenseService.clearExpenses();
        }
      }),
    );
  }

  onCurrencyChange(code: CurrencyCode): void {
    this.budgetService.setCurrency(code);
  }

  onLogout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
