import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { CurrencyCode } from '../../models/budget.model';
import { Expense } from '../../models/expense.model';
import { ConvertAmountPipe } from '../../pipes/convert-amount.pipe';
import { BudgetService } from '../../services/budget.service';
import { ExpenseService } from '../../services/expense.service';

@Component({
  selector: 'app-budget-settings',
  standalone: true,
  imports: [FormsModule, DecimalPipe, ConvertAmountPipe],
  template: `
    <section class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Paramètres du budget</h1>
        <p class="text-sm text-slate-500">
          Définissez votre plafond mensuel, consultez les taux de change en direct et réglez les factures en attente.
        </p>
      </div>

      <div class="grid gap-6 md:grid-cols-2">
        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 class="text-sm font-bold uppercase tracking-wide text-slate-700">Plafond mensuel (DH)</h2>
          <div class="flex items-center gap-2">
            <input
              type="number"
              min="100"
              [ngModel]="draftLimit()"
              (ngModelChange)="draftLimit.set($event)"
              class="w-40 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
            <button
              type="button"
              (click)="saveLimit()"
              class="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
            >
              Enregistrer
            </button>
          </div>
          <p class="text-xs text-slate-500">
            Plafond actuel : <strong>{{ monthlyLimit() | convertAmount: currency() : rates() }}</strong>
          </p>
          @if (savedNotice()) {
            <p class="text-xs font-medium text-emerald-700">Plafond mis à jour dans JSON Server.</p>
          }
        </div>

        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h2 class="text-sm font-bold uppercase tracking-wide text-slate-700">
            Taux de change en direct (API)
          </h2>
          <div class="space-y-2 text-sm text-slate-700">
            <div class="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span>1 MAD (DH) → EUR</span>
              <strong>{{ rates().EUR | number: '1.4-4' }} €</strong>
            </div>
            <div class="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span>1 MAD (DH) → USD</span>
              <strong>{{ rates().USD | number: '1.4-4' }} $</strong>
            </div>
          </div>
        </div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 class="text-sm font-bold uppercase tracking-wide text-slate-700">
          Dépenses en attente de paiement ({{ unpaidExpenses().length }})
        </h2>
        @if (unpaidExpenses().length === 0) {
          <p class="mt-3 text-sm text-emerald-700">Toutes vos dépenses sont payées.</p>
        } @else {
          <div class="mt-3 divide-y divide-slate-100">
            @for (item of unpaidExpenses(); track item.id) {
              <div class="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <span class="font-medium text-slate-800">{{ item.label }}</span>
                  <span class="ml-2 text-xs text-slate-400">{{ item.category }}</span>
                </div>
                <div class="flex items-center gap-3">
                  <span class="font-bold text-amber-800">
                    {{ item.amount | convertAmount: currency() : rates() }}
                  </span>
                  <button
                    type="button"
                    (click)="markPaid(item)"
                    class="rounded-md border border-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                  >
                    Marquer payée
                  </button>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class BudgetSettingsComponent {
  private readonly budgetService = inject(BudgetService);
  private readonly expenseService = inject(ExpenseService);

  readonly monthlyLimit = toSignal(this.budgetService.monthlyLimit$, { initialValue: 12000 });
  readonly currency = toSignal(this.budgetService.currency$, {
    initialValue: 'MAD' as CurrencyCode,
  });
  readonly rates = toSignal(this.budgetService.rates$, {
    initialValue: { MAD: 1, EUR: 0.092, USD: 0.1 } as Record<CurrencyCode, number>,
  });
  private readonly expenses = toSignal(this.expenseService.expenses$, {
    initialValue: [] as Expense[],
  });

  readonly draftLimit = signal(12000);
  readonly savedNotice = signal(false);

  constructor() {
    effect(() => {
      this.draftLimit.set(this.monthlyLimit());
    });
  }

  readonly unpaidExpenses = computed(() => this.expenses().filter((e) => !e.paid));

  saveLimit(): void {
    const val = Number(this.draftLimit());
    if (val < 100) return;
    this.budgetService.updateMonthlyLimit(val).subscribe(() => {
      this.savedNotice.set(true);
    });
  }

  markPaid(expense: Expense): void {
    if (!expense.id) return;
    this.expenseService.updateExpense(expense.id, { paid: true }).subscribe();
  }
}
