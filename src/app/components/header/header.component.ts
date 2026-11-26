import { AsyncPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { map } from 'rxjs';
import { CurrencyCode } from '../../models/budget.model';
import { BudgetService } from '../../services/budget.service';
import { ExpenseService } from '../../services/expense.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, AsyncPipe],
  template: `
    <header class="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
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

        <nav class="flex flex-wrap items-center gap-2 sm:gap-3">
          <a
            routerLink="/expenses"
            routerLinkActive="bg-teal-50 text-teal-700"
            [routerLinkActiveOptions]="{ exact: true }"
            class="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          >
            Dépenses
            <span
              class="ml-1.5 inline-flex items-center rounded-full bg-teal-100 px-2 py-0.5 text-xs font-semibold text-teal-800"
            >
              {{ count$ | async }}
            </span>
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

          <a
            routerLink="/expenses/new"
            routerLinkActive="ring-2 ring-teal-300"
            class="rounded-lg bg-teal-600 px-3.5 py-1.5 text-sm font-medium text-white shadow-xs transition hover:bg-teal-700"
          >
            + Ajouter
          </a>
        </nav>
      </div>
    </header>
  `,
})
export class HeaderComponent implements OnInit {
  private readonly expenseService = inject(ExpenseService);
  private readonly budgetService = inject(BudgetService);

  readonly count$ = this.expenseService.expenses$.pipe(map((list) => list.length));
  readonly currency$ = this.budgetService.currency$;

  ngOnInit(): void {
    this.expenseService.loadExpenses().subscribe({ error: () => void 0 });
    this.budgetService.loadBudget().subscribe({ error: () => void 0 });
    this.budgetService.loadExchangeRates().subscribe({ error: () => void 0 });
  }

  onCurrencyChange(code: CurrencyCode): void {
    this.budgetService.setCurrency(code);
  }
}
