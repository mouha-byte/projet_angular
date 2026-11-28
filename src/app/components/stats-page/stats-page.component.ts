import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CurrencyCode } from '../../models/budget.model';
import { Expense, ExpenseCategory, PaymentMethod } from '../../models/expense.model';
import { ConvertAmountPipe } from '../../pipes/convert-amount.pipe';
import { PaymentLabelPipe } from '../../pipes/payment-label.pipe';
import { BudgetService } from '../../services/budget.service';
import { ExpenseService } from '../../services/expense.service';

@Component({
  selector: 'app-stats-page',
  standalone: true,
  imports: [RouterLink, ConvertAmountPipe, PaymentLabelPipe],
  template: `
    <section class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Statistiques des dépenses</h1>
        <p class="text-sm text-slate-500">
          Répartition par catégorie, par mode de paiement et dépenses les plus importantes.
        </p>
      </div>

      <div class="grid gap-6 md:grid-cols-2">
        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 class="text-sm font-bold uppercase tracking-wide text-slate-700">Par catégorie</h2>
          <div class="mt-4 space-y-3">
            @for (row of byCategory(); track row.name) {
              <div>
                <div class="flex justify-between text-xs font-medium text-slate-700">
                  <span>{{ row.name }} ({{ row.count }})</span>
                  <span>{{ row.total | convertAmount: currency() : rates() }} · {{ row.pct }}%</span>
                </div>
                <div class="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div class="h-full rounded-full bg-teal-600" [style.width.%]="row.pct"></div>
                </div>
              </div>
            }
          </div>
        </div>

        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 class="text-sm font-bold uppercase tracking-wide text-slate-700">
            Par mode de paiement
          </h2>
          <div class="mt-4 space-y-3">
            @for (row of byPayment(); track row.method) {
              <div class="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5 text-sm">
                <span class="font-medium text-slate-700">
                  {{ row.method | paymentLabel }} ({{ row.count }})
                </span>
                <span class="font-bold text-slate-900">
                  {{ row.total | convertAmount: currency() : rates() }}
                </span>
              </div>
            }
          </div>
        </div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 class="text-sm font-bold uppercase tracking-wide text-slate-700">Top 3 dépenses</h2>
        <div class="mt-3 divide-y divide-slate-100">
          @for (item of topExpenses(); track item.id) {
            <div class="flex items-center justify-between py-2.5 text-sm">
              <a [routerLink]="['/expenses', item.id]" class="font-medium text-slate-800 hover:text-teal-700">
                {{ item.label }}
                <span class="ml-2 text-xs text-slate-400">{{ item.category }}</span>
              </a>
              <span class="font-bold text-rose-700">
                {{ item.amount | convertAmount: currency() : rates() }}
              </span>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class StatsPageComponent {
  private readonly expenseService = inject(ExpenseService);
  private readonly budgetService = inject(BudgetService);

  private readonly expenses = toSignal(this.expenseService.expenses$, {
    initialValue: [] as Expense[],
  });
  readonly currency = toSignal(this.budgetService.currency$, {
    initialValue: 'MAD' as CurrencyCode,
  });
  readonly rates = toSignal(this.budgetService.rates$, {
    initialValue: { MAD: 1, EUR: 0.092, USD: 0.1 } as Record<CurrencyCode, number>,
  });

  private readonly totalAll = computed(() =>
    this.expenses().reduce((sum, e) => sum + e.amount, 0),
  );

  readonly byCategory = computed(() => {
    const categories: ExpenseCategory[] = ['Logement', 'Alimentation', 'Transport', 'Loisirs', 'Santé'];
    const total = this.totalAll() || 1;
    return categories.map((name) => {
      const items = this.expenses().filter((e) => e.category === name);
      const sum = items.reduce((acc, e) => acc + e.amount, 0);
      return { name, count: items.length, total: sum, pct: Math.round((sum / total) * 100) };
    });
  });

  readonly byPayment = computed(() => {
    const methods: PaymentMethod[] = ['carte', 'especes', 'virement'];
    return methods.map((method) => {
      const items = this.expenses().filter((e) => e.paymentMethod === method);
      return { method, count: items.length, total: items.reduce((acc, e) => acc + e.amount, 0) };
    });
  });

  readonly topExpenses = computed(() =>
    [...this.expenses()].sort((a, b) => b.amount - a.amount).slice(0, 3),
  );
}
