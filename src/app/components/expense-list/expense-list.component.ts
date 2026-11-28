import { NgClass } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { CurrencyCode } from '../../models/budget.model';
import { Expense, ExpenseCategory, PaymentMethod } from '../../models/expense.model';
import { BudgetService } from '../../services/budget.service';
import { ExpenseService } from '../../services/expense.service';
import { ModalService } from '../../services/modal.service';
import {
  DateFilterModalComponent,
  DateFilterState,
  DatePreset,
} from '../date-filter-modal/date-filter-modal.component';
import { ExpenseItemComponent } from '../expense-item/expense-item.component';
import { ExpenseSummaryComponent } from '../expense-summary/expense-summary.component';

function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DEFAULT_DATE_FILTER: DateFilterState = {
  mode: 'all',
  preset: 'all',
  month: '',
  from: '',
  to: '',
  sort: 'date_desc',
};

const PRESET_LABELS: Record<DatePreset, string> = {
  all: 'Filtre date',
  today: "Aujourd'hui",
  '7d': '7 derniers jours',
  '30d': '30 derniers jours',
  month: 'Ce mois',
  last_month: 'Mois dernier',
};

@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [
    FormsModule,
    NgClass,
    ExpenseSummaryComponent,
    ExpenseItemComponent,
    DateFilterModalComponent,
  ],
  template: `
    <section class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Journal des dépenses</h1>
        <p class="text-sm text-slate-500">
          Consultez vos dépenses, filtrez sur une ligne et naviguez page par page.
        </p>
      </div>

      <app-expense-summary
        [expenses]="expenses()"
        [monthlyLimit]="monthlyLimit()"
        [currency]="currency()"
        [rates]="rates()"
        (limitChange)="onLimitChange($event)"
      />

      <div
        class="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 xl:flex-nowrap"
      >
        <input
          type="search"
          [ngModel]="searchTerm()"
          (ngModelChange)="onSearchChange($event)"
          placeholder="Rechercher libellé ou note..."
          class="min-w-[160px] flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:outline-none"
        />

        <select
          aria-label="Filtrer par catégorie"
          [ngModel]="selectedCategory()"
          (ngModelChange)="onFilterChange(selectedCategory, $event)"
          class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-teal-500 focus:outline-none"
        >
          @for (cat of categories; track cat) {
            <option [value]="cat">{{ cat === 'Toutes' ? 'Catégorie : Toutes' : cat }}</option>
          }
        </select>

        <select
          aria-label="Filtrer par statut"
          [ngModel]="selectedStatus()"
          (ngModelChange)="onFilterChange(selectedStatus, $event)"
          class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-teal-500 focus:outline-none"
        >
          <option value="all">Statut : Tous</option>
          <option value="paid">Payées</option>
          <option value="unpaid">En attente</option>
        </select>

        <select
          aria-label="Filtrer par paiement"
          [ngModel]="selectedPayment()"
          (ngModelChange)="onFilterChange(selectedPayment, $event)"
          class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-teal-500 focus:outline-none"
        >
          <option value="all">Paiement : Tous</option>
          <option value="carte">Carte bancaire</option>
          <option value="especes">Espèces</option>
          <option value="virement">Virement</option>
        </select>

        <select
          aria-label="Filtrer par montant"
          [ngModel]="selectedAmountRange()"
          (ngModelChange)="onFilterChange(selectedAmountRange, $event)"
          class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-teal-500 focus:outline-none"
        >
          <option value="all">Montant : Tous</option>
          <option value="under500">&lt; 500 DH</option>
          <option value="500plus">&ge; 500 DH</option>
        </select>

        <button
          type="button"
          (click)="dateModalOpen.set(true)"
          class="whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition"
          [ngClass]="
            dateFilter().mode !== 'all'
              ? 'border-teal-500 bg-teal-50 text-teal-800'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          "
        >
          {{ dateButtonLabel() }}
        </button>

        <select
          aria-label="Trier les dépenses"
          [ngModel]="sortBy()"
          (ngModelChange)="onSortChange($event)"
          class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-teal-500 focus:outline-none"
        >
          <option value="date_desc">Tri : Date ↓</option>
          <option value="date_asc">Tri : Date ↑</option>
          <option value="amount_desc">Montant ↓</option>
          <option value="amount_asc">Montant ↑</option>
        </select>

        @if (hasActiveFilters()) {
          <button
            type="button"
            (click)="resetFilters()"
            class="whitespace-nowrap rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            Réinitialiser
          </button>
        }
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
          <p class="text-sm font-medium text-slate-700">Aucune dépense trouvée.</p>
          <p class="mt-1 text-xs text-slate-500">Modifiez vos filtres ou ajoutez une dépense.</p>
        </div>
      } @else {
        <div class="grid gap-3 xl:grid-cols-2">
          @for (item of paginatedExpenses(); track item.id) {
            <app-expense-item
              [expense]="item"
              [currency]="currency()"
              [rates]="rates()"
              (togglePaid)="onTogglePaid($event)"
              (editRequest)="modalService.openEdit($event)"
              (deleteRequest)="modalService.openDeleteConfirm($event)"
            />
          }
        </div>

        <div
          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600"
        >
          <span>
            Affichage {{ pageRangeStart() }}–{{ pageRangeEnd() }} sur
            {{ filteredExpenses().length }} dépenses
          </span>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              [disabled]="safePage() <= 1"
              (click)="goToPage(safePage() - 1)"
              class="rounded-lg border border-slate-200 px-3 py-1.5 font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Précédent
            </button>

            @for (page of pageNumbers(); track page) {
              <button
                type="button"
                (click)="goToPage(page)"
                class="rounded-lg px-3 py-1.5 font-semibold transition"
                [ngClass]="
                  safePage() === page
                    ? 'bg-teal-600 text-white'
                    : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                "
              >
                {{ page }}
              </button>
            }

            <button
              type="button"
              [disabled]="safePage() >= totalPages()"
              (click)="goToPage(safePage() + 1)"
              class="rounded-lg border border-slate-200 px-3 py-1.5 font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Suivant
            </button>
          </div>
        </div>
      }

      @if (dateModalOpen()) {
        <app-date-filter-modal
          [state]="dateFilter()"
          (applied)="applyDateFilter($event)"
          (closed)="dateModalOpen.set(false)"
        />
      }
    </section>
  `,
})
export class ExpenseListComponent {
  private readonly expenseService = inject(ExpenseService);
  private readonly budgetService = inject(BudgetService);
  readonly modalService = inject(ModalService);

  readonly pageSize = 10;

  readonly expenses = toSignal(this.expenseService.expenses$, { initialValue: [] as Expense[] });
  readonly loading = toSignal(this.expenseService.loading$, { initialValue: false });
  readonly errorMessage = toSignal(this.expenseService.error$, { initialValue: '' });
  readonly monthlyLimit = toSignal(this.budgetService.monthlyLimit$, { initialValue: 12000 });
  readonly currency = toSignal(this.budgetService.currency$, {
    initialValue: 'MAD' as CurrencyCode,
  });
  readonly rates = toSignal(this.budgetService.rates$, {
    initialValue: { MAD: 1, EUR: 0.092, USD: 0.1 } as Record<CurrencyCode, number>,
  });

  readonly selectedCategory = signal<'Toutes' | ExpenseCategory>('Toutes');
  readonly selectedStatus = signal<'all' | 'paid' | 'unpaid'>('all');
  readonly selectedPayment = signal<'all' | PaymentMethod>('all');
  readonly selectedAmountRange = signal<'all' | 'under500' | '500plus'>('all');
  readonly dateFilter = signal<DateFilterState>({ ...DEFAULT_DATE_FILTER });
  readonly dateModalOpen = signal(false);
  readonly sortBy = signal<'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'>('date_desc');
  readonly searchTerm = signal('');
  readonly currentPage = signal(1);

  readonly categories: ('Toutes' | ExpenseCategory)[] = [
    'Toutes',
    'Logement',
    'Alimentation',
    'Transport',
    'Loisirs',
    'Santé',
  ];

  readonly dateButtonLabel = computed(() => {
    const df = this.dateFilter();
    if (df.mode === 'preset') return `Date : ${PRESET_LABELS[df.preset]}`;
    if (df.mode === 'month' && df.month) return `Mois : ${df.month}`;
    if (df.mode === 'range') {
      if (df.from && df.to) return `${df.from} → ${df.to}`;
      return df.from ? `Dès ${df.from}` : `Jusqu'au ${df.to}`;
    }
    return 'Filtre date';
  });

  readonly hasActiveFilters = computed(
    () =>
      this.searchTerm().trim() !== '' ||
      this.selectedCategory() !== 'Toutes' ||
      this.selectedStatus() !== 'all' ||
      this.selectedPayment() !== 'all' ||
      this.selectedAmountRange() !== 'all' ||
      this.dateFilter().mode !== 'all' ||
      this.sortBy() !== 'date_desc',
  );

  readonly filteredExpenses = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const cat = this.selectedCategory();
    const status = this.selectedStatus();
    const payment = this.selectedPayment();
    const range = this.selectedAmountRange();
    const df = this.dateFilter();
    const sort = this.sortBy();

    let minDate = '';
    let maxDate = '';
    const today = new Date();

    if (df.mode === 'preset') {
      if (df.preset === 'today') {
        minDate = formatIsoDate(today);
        maxDate = minDate;
      } else if (df.preset === '7d') {
        const start = new Date(today);
        start.setDate(start.getDate() - 7);
        minDate = formatIsoDate(start);
      } else if (df.preset === '30d') {
        const start = new Date(today);
        start.setDate(start.getDate() - 30);
        minDate = formatIsoDate(start);
      } else if (df.preset === 'month') {
        minDate = formatIsoDate(new Date(today.getFullYear(), today.getMonth(), 1));
      } else if (df.preset === 'last_month') {
        minDate = formatIsoDate(new Date(today.getFullYear(), today.getMonth() - 1, 1));
        maxDate = formatIsoDate(new Date(today.getFullYear(), today.getMonth(), 0));
      }
    } else if (df.mode === 'range') {
      minDate = df.from;
      maxDate = df.to;
    }

    const list = this.expenses().filter((item) => {
      const matchCat = cat === 'Toutes' || item.category === cat;
      const matchStatus =
        status === 'all' || (status === 'paid' && item.paid) || (status === 'unpaid' && !item.paid);
      const matchPayment = payment === 'all' || item.paymentMethod === payment;
      const matchAmount =
        range === 'all' ||
        (range === 'under500' && item.amount < 500) ||
        (range === '500plus' && item.amount >= 500);
      const matchMonth = df.mode !== 'month' || !df.month || item.date.startsWith(df.month);
      const matchMin = !minDate || item.date >= minDate;
      const matchMax = !maxDate || item.date <= maxDate;
      const matchSearch =
        !query ||
        item.label.toLowerCase().includes(query) ||
        (item.note ?? '').toLowerCase().includes(query);
      return (
        matchCat &&
        matchStatus &&
        matchPayment &&
        matchAmount &&
        matchMonth &&
        matchMin &&
        matchMax &&
        matchSearch
      );
    });

    return [...list].sort((a, b) => {
      if (sort === 'amount_desc') return b.amount - a.amount;
      if (sort === 'amount_asc') return a.amount - b.amount;
      if (sort === 'date_asc') return a.date.localeCompare(b.date);
      return b.date.localeCompare(a.date);
    });
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredExpenses().length / this.pageSize)),
  );
  readonly safePage = computed(() => Math.min(this.currentPage(), this.totalPages()));
  readonly pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, idx) => idx + 1),
  );
  readonly paginatedExpenses = computed(() => {
    const start = (this.safePage() - 1) * this.pageSize;
    return this.filteredExpenses().slice(start, start + this.pageSize);
  });
  readonly pageRangeStart = computed(() =>
    this.filteredExpenses().length === 0 ? 0 : (this.safePage() - 1) * this.pageSize + 1,
  );
  readonly pageRangeEnd = computed(() =>
    Math.min(this.safePage() * this.pageSize, this.filteredExpenses().length),
  );

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.currentPage.set(1);
  }

  onFilterChange<T>(target: { set: (val: T) => void }, value: T): void {
    target.set(value);
    this.currentPage.set(1);
  }

  onSortChange(sort: DateFilterState['sort']): void {
    this.sortBy.set(sort);
    this.dateFilter.update((prev) => ({ ...prev, sort }));
    this.currentPage.set(1);
  }

  applyDateFilter(next: DateFilterState): void {
    this.dateFilter.set(next);
    if (next.sort === 'date_asc' || next.sort === 'date_desc') {
      this.sortBy.set(next.sort);
    }
    this.dateModalOpen.set(false);
    this.currentPage.set(1);
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('Toutes');
    this.selectedStatus.set('all');
    this.selectedPayment.set('all');
    this.selectedAmountRange.set('all');
    this.dateFilter.set({ ...DEFAULT_DATE_FILTER });
    this.sortBy.set('date_desc');
    this.currentPage.set(1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  onLimitChange(nextLimit: number): void {
    this.budgetService.updateMonthlyLimit(nextLimit).subscribe();
  }

  onTogglePaid(expense: Expense): void {
    if (!expense.id) return;
    this.expenseService.updateExpense(expense.id, { paid: !expense.paid }).subscribe();
  }
}
