import { NgClass } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { CurrencyCode } from '../../models/budget.model';
import { Expense, ExpenseCategory } from '../../models/expense.model';
import { BudgetService } from '../../services/budget.service';
import { ExpenseService } from '../../services/expense.service';
import { ExpenseItemComponent } from '../expense-item/expense-item.component';
import { ExpenseSummaryComponent } from '../expense-summary/expense-summary.component';

@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [FormsModule, NgClass, ExpenseSummaryComponent, ExpenseItemComponent],
  template: `
    <section class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Journal des dépenses</h1>
        <p class="text-sm text-slate-500">
          Consultez vos dépenses, gérez votre budget mensuel et convertissez les montants.
        </p>
      </div>

      <app-expense-summary
        [expenses]="expenses()"
        [monthlyLimit]="monthlyLimit()"
        [currency]="currency()"
        [rates]="rates()"
        (limitChange)="onLimitChange($event)"
      />

      <div class="space-y-3 rounded-xl border border-slate-200 bg-white p-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="mr-1 text-xs text-slate-500">Catégorie :</span>
            @for (cat of categories; track cat) {
              <button
                type="button"
                (click)="selectedCategory.set(cat)"
                class="rounded-lg px-3 py-1.5 text-xs font-medium transition"
                [ngClass]="
                  selectedCategory() === cat
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                "
              >
                {{ cat }}
              </button>
            }
          </div>

          <input
            type="search"
            [ngModel]="searchTerm()"
            (ngModelChange)="searchTerm.set($event)"
            placeholder="Rechercher un libellé..."
            class="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:outline-none sm:w-60"
          />
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
          <div class="flex items-center gap-1.5">
            <span class="text-slate-500">Statut :</span>
            @for (st of statusFilters; track st.value) {
              <button
                type="button"
                (click)="selectedStatus.set(st.value)"
                class="rounded-md px-2.5 py-1 font-medium transition"
                [ngClass]="
                  selectedStatus() === st.value
                    ? 'bg-slate-800 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                "
              >
                {{ st.label }}
              </button>
            }
          </div>

          <div class="flex items-center gap-2">
            <label for="sortOrder" class="text-slate-500">Trier :</label>
            <select
              id="sortOrder"
              [ngModel]="sortBy()"
              (ngModelChange)="sortBy.set($event)"
              class="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700 focus:border-teal-500 focus:outline-none"
            >
              <option value="date_desc">Plus récentes</option>
              <option value="amount_desc">Montant décroissant</option>
              <option value="amount_asc">Montant croissant</option>
            </select>
          </div>
        </div>
      </div>

      @if (errorMessage()) {
        <div class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {{ errorMessage() }}
        </div>
      }

      @if (loading()) {
        <p class="py-8 text-center text-sm text-slate-500">Chargement des dépenses...</p>
      } @else if (filteredExpenses().length === 0) {
        <div class="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p class="text-sm font-medium text-slate-700">Aucune dépense enregistrée.</p>
          <p class="mt-1 text-xs text-slate-500">Ajustez les filtres ou ajoutez une dépense.</p>
        </div>
      } @else {
        <div class="space-y-3">
          @for (item of filteredExpenses(); track item.id) {
            <app-expense-item
              [expense]="item"
              [currency]="currency()"
              [rates]="rates()"
              (togglePaid)="onTogglePaid($event)"
              (deleteRequest)="onDelete($event)"
            />
          }
        </div>
      }
    </section>
  `,
})
export class ExpenseListComponent {
  private readonly expenseService = inject(ExpenseService);
  private readonly budgetService = inject(BudgetService);

  readonly expenses = toSignal(this.expenseService.expenses$, { initialValue: [] as Expense[] });
  readonly loading = toSignal(this.expenseService.loading$, { initialValue: false });
  readonly errorMessage = toSignal(this.expenseService.error$, { initialValue: '' });
  readonly monthlyLimit = toSignal(this.budgetService.monthlyLimit$, { initialValue: 5500 });
  readonly currency = toSignal(this.budgetService.currency$, {
    initialValue: 'MAD' as CurrencyCode,
  });
  readonly rates = toSignal(this.budgetService.rates$, {
    initialValue: { MAD: 1, EUR: 0.092, USD: 0.1 } as Record<CurrencyCode, number>,
  });

  readonly selectedCategory = signal<'Toutes' | ExpenseCategory>('Toutes');
  readonly selectedStatus = signal<'all' | 'paid' | 'unpaid'>('all');
  readonly sortBy = signal<'date_desc' | 'amount_desc' | 'amount_asc'>('date_desc');
  readonly searchTerm = signal('');

  readonly categories: ('Toutes' | ExpenseCategory)[] = [
    'Toutes',
    'Logement',
    'Alimentation',
    'Transport',
    'Loisirs',
    'Santé',
  ];

  readonly statusFilters: { label: string; value: 'all' | 'paid' | 'unpaid' }[] = [
    { label: 'Tous', value: 'all' },
    { label: 'Payées', value: 'paid' },
    { label: 'En attente', value: 'unpaid' },
  ];

  readonly filteredExpenses = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const cat = this.selectedCategory();
    const status = this.selectedStatus();
    const sort = this.sortBy();

    const list = this.expenses().filter((item) => {
      const matchCat = cat === 'Toutes' || item.category === cat;
      const matchStatus =
        status === 'all' || (status === 'paid' && item.paid) || (status === 'unpaid' && !item.paid);
      const matchSearch = !query || item.label.toLowerCase().includes(query);
      return matchCat && matchStatus && matchSearch;
    });

    return [...list].sort((a, b) => {
      if (sort === 'amount_desc') return b.amount - a.amount;
      if (sort === 'amount_asc') return a.amount - b.amount;
      return b.date.localeCompare(a.date);
    });
  });

  onLimitChange(nextLimit: number): void {
    this.budgetService.updateMonthlyLimit(nextLimit).subscribe();
  }

  onTogglePaid(expense: Expense): void {
    if (!expense.id) return;
    this.expenseService.updateExpense(expense.id, { paid: !expense.paid }).subscribe();
  }

  onDelete(id: string): void {
    this.expenseService.deleteExpense(id).subscribe();
  }
}
