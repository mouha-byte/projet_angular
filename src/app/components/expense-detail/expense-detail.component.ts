import { AsyncPipe, DatePipe, NgClass, UpperCasePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { combineLatest } from 'rxjs';
import { HighAmountDirective } from '../../directives/high-amount.directive';
import { Expense } from '../../models/expense.model';
import { ConvertAmountPipe } from '../../pipes/convert-amount.pipe';
import { PaymentLabelPipe } from '../../pipes/payment-label.pipe';
import { BudgetService } from '../../services/budget.service';
import { ExpenseService } from '../../services/expense.service';
import { ModalService } from '../../services/modal.service';

@Component({
  selector: 'app-expense-detail',
  standalone: true,
  imports: [
    NgClass,
    AsyncPipe,
    DatePipe,
    UpperCasePipe,
    RouterLink,
    PaymentLabelPipe,
    ConvertAmountPipe,
    HighAmountDirective,
  ],
  template: `
    @if (error()) {
      <div class="mx-auto max-w-xl rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p class="text-sm font-medium text-rose-800">{{ error() }}</p>
        <a routerLink="/expenses" class="mt-3 inline-block text-sm font-semibold text-teal-700">
          ← Retour au journal
        </a>
      </div>
    } @else if (expense(); as item) {
      <article
        [appHighAmount]="item.amount"
        class="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
            {{ item.category | uppercase }}
          </span>
          <span
            class="rounded-full px-3 py-1 text-xs font-semibold"
            [ngClass]="item.paid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'"
          >
            {{ item.paid ? 'Payée' : 'En attente' }}
          </span>
        </div>

        <h1 class="mt-4 text-2xl font-bold text-slate-900">{{ item.label }}</h1>
        @if (currencyCtx$ | async; as ctx) {
          <p class="mt-1 text-3xl font-extrabold text-teal-700">
            {{ item.amount | convertAmount: ctx[0] : ctx[1] }}
          </p>
        }

        <p class="mt-3 text-sm text-slate-600">
          {{ item.note || 'Aucune note associée à cette dépense.' }}
        </p>

        <dl class="mt-6 grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-4 text-sm">
          <div>
            <dt class="text-xs text-slate-500">Mode de paiement</dt>
            <dd class="font-semibold text-slate-800">{{ item.paymentMethod | paymentLabel }}</dd>
          </div>
          <div>
            <dt class="text-xs text-slate-500">Date</dt>
            <dd class="font-semibold text-slate-800">{{ item.date | date: 'dd/MM/yyyy' }}</dd>
          </div>
        </dl>

        <div class="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <a routerLink="/expenses" class="text-sm font-medium text-slate-600 hover:text-slate-900">
            ← Retour
          </a>

          <div class="flex gap-2">
            <button
              type="button"
              (click)="toggleStatus()"
              class="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {{ item.paid ? 'Marquer impayée' : 'Marquer payée' }}
            </button>
            <button
              type="button"
              (click)="modalService.openEdit(item)"
              class="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-700"
            >
              Modifier
            </button>
            <button
              type="button"
              (click)="requestDelete(item)"
              class="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
            >
              Supprimer
            </button>
          </div>
        </div>
      </article>
    } @else {
      <p class="py-10 text-center text-sm text-slate-500">Chargement...</p>
    }
  `,
})
export class ExpenseDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly expenseService = inject(ExpenseService);
  private readonly budgetService = inject(BudgetService);
  readonly modalService = inject(ModalService);

  private readonly routeId = signal<string | null>(null);
  private readonly fetchedExpense = signal<Expense | null>(null);
  private readonly sharedExpenses = toSignal(this.expenseService.expenses$, {
    initialValue: [] as Expense[],
  });

  readonly error = signal('');
  readonly currencyCtx$ = combineLatest([this.budgetService.currency$, this.budgetService.rates$]);

  expense(): Expense | null {
    const id = this.routeId();
    const fromShared = id ? this.sharedExpenses().find((e) => e.id === id) : undefined;
    return fromShared ?? this.fetchedExpense();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('Identifiant invalide.');
      return;
    }
    this.routeId.set(id);

    this.expenseService.getExpenseById(id).subscribe({
      next: (found) => this.fetchedExpense.set(found),
      error: () => this.error.set('Dépense introuvable.'),
    });
  }

  toggleStatus(): void {
    const current = this.expense();
    if (!current?.id) return;
    this.expenseService
      .updateExpense(current.id, { paid: !current.paid })
      .subscribe((updated) => this.fetchedExpense.set(updated));
  }

  requestDelete(item: Expense): void {
    this.modalService.openDeleteConfirm(item, () => {
      this.router.navigate(['/expenses']);
    });
  }
}
