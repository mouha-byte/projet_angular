import { NgClass } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Expense, ExpenseCategory, PaymentMethod } from '../../models/expense.model';
import { ExpenseService } from '../../services/expense.service';

/** Validateur personnalisé refusant un champ composé uniquement d'espaces. */
export function notBlankValidator(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '');
  return value.length > 0 && value.trim().length === 0 ? { blank: true } : null;
}

@Component({
  selector: 'app-expense-form',
  standalone: true,
  imports: [ReactiveFormsModule, NgClass],
  template: `
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      (click)="closed.emit()"
    >
      <section
        role="dialog"
        aria-modal="true"
        class="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        (click)="$event.stopPropagation()"
      >
        <div class="mb-5 flex items-start justify-between">
          <div>
            <h2 class="text-xl font-bold text-slate-900">
              {{ expense?.id ? 'Modifier la dépense' : 'Nouvelle dépense' }}
            </h2>
            <p class="text-sm text-slate-500">Saisissez les informations de votre dépense.</p>
          </div>
          <button
            type="button"
            aria-label="Fermer"
            (click)="closed.emit()"
            class="rounded-lg px-2.5 py-1 text-lg font-semibold text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ×
          </button>
        </div>

        <form [formGroup]="expenseForm" (ngSubmit)="onSubmit()" class="space-y-4">
          <div>
            <label for="label" class="block text-sm font-medium text-slate-700">Libellé *</label>
            <input
              id="label"
              type="text"
              formControlName="label"
              placeholder="Ex : Facture internet"
              class="mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
              [ngClass]="
                isInvalid('label')
                  ? 'border-rose-400 focus:border-rose-500'
                  : 'border-slate-300 focus:border-teal-500'
              "
            />
            @if (isInvalid('label')) {
              <p class="mt-1 text-xs text-rose-600">
                @if (expenseForm.get('label')?.hasError('required') || expenseForm.get('label')?.hasError('blank')) {
                  Le libellé est obligatoire.
                } @else if (expenseForm.get('label')?.hasError('minlength')) {
                  Minimum 3 caractères requis.
                }
              </p>
            }
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label for="amount" class="block text-sm font-medium text-slate-700">Montant (DT) *</label>
              <input
                id="amount"
                type="number"
                step="0.01"
                formControlName="amount"
                class="mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                [ngClass]="
                  isInvalid('amount')
                    ? 'border-rose-400 focus:border-rose-500'
                    : 'border-slate-300 focus:border-teal-500'
                "
              />
              @if (isInvalid('amount')) {
                <p class="mt-1 text-xs text-rose-600">
                  Entrez un montant positif (entre 1 et 100 000).
                </p>
              }
            </div>

            <div>
              <label for="date" class="block text-sm font-medium text-slate-700">Date *</label>
              <input
                id="date"
                type="date"
                formControlName="date"
                class="mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                [ngClass]="
                  isInvalid('date')
                    ? 'border-rose-400 focus:border-rose-500'
                    : 'border-slate-300 focus:border-teal-500'
                "
              />
              @if (isInvalid('date')) {
                <p class="mt-1 text-xs text-rose-600">La date est obligatoire.</p>
              }
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label for="category" class="block text-sm font-medium text-slate-700">Catégorie</label>
              <select
                id="category"
                formControlName="category"
                class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              >
                <option value="Logement">Logement</option>
                <option value="Alimentation">Alimentation</option>
                <option value="Transport">Transport</option>
                <option value="Loisirs">Loisirs</option>
                <option value="Santé">Santé</option>
              </select>
            </div>

            <div>
              <label for="paymentMethod" class="block text-sm font-medium text-slate-700">
                Mode de paiement
              </label>
              <select
                id="paymentMethod"
                formControlName="paymentMethod"
                class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              >
                <option value="carte">Carte bancaire</option>
                <option value="especes">Espèces</option>
                <option value="virement">Virement</option>
              </select>
            </div>
          </div>

          <label class="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" formControlName="paid" class="h-4 w-4 rounded text-teal-600" />
            Dépense déjà payée
          </label>

          <div>
            <label for="note" class="block text-sm font-medium text-slate-700">Note</label>
            <textarea
              id="note"
              rows="2"
              formControlName="note"
              placeholder="Commentaire optionnel..."
              class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            ></textarea>
          </div>

          @if (submitError()) {
            <p class="rounded-lg bg-rose-50 p-3 text-xs text-rose-700">{{ submitError() }}</p>
          }

          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              (click)="closed.emit()"
              class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              [disabled]="submitting()"
              class="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-teal-700 disabled:opacity-50"
            >
              {{ expense?.id ? 'Enregistrer' : 'Ajouter la dépense' }}
            </button>
          </div>
        </form>
      </section>
    </div>
  `,
})
export class ExpenseFormComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);
  private readonly expenseService = inject(ExpenseService);

  @Input() expense: Expense | null = null;
  @Output() closed = new EventEmitter<void>();

  readonly submitting = signal(false);
  readonly submitError = signal('');

  readonly expenseForm = this.fb.nonNullable.group({
    label: ['', [Validators.required, Validators.minLength(3), notBlankValidator]],
    amount: [0, [Validators.required, Validators.min(1), Validators.max(100000)]],
    category: ['Alimentation' as ExpenseCategory, Validators.required],
    paymentMethod: ['carte' as PaymentMethod, Validators.required],
    date: ['', Validators.required],
    paid: [true],
    note: [''],
  });

  ngOnChanges(): void {
    this.submitError.set('');
    this.submitting.set(false);
    if (this.expense) {
      this.expenseForm.reset({
        label: this.expense.label,
        amount: this.expense.amount,
        category: this.expense.category,
        paymentMethod: this.expense.paymentMethod,
        date: this.expense.date,
        paid: this.expense.paid,
        note: this.expense.note ?? '',
      });
    } else {
      this.expenseForm.reset({
        label: '',
        amount: 0,
        category: 'Alimentation',
        paymentMethod: 'carte',
        date: '',
        paid: true,
        note: '',
      });
    }
  }

  isInvalid(name: string): boolean {
    const control = this.expenseForm.get(name);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  onSubmit(): void {
    if (this.expenseForm.invalid) {
      this.expenseForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const payload = this.expenseForm.getRawValue();
    const request$ = this.expense?.id
      ? this.expenseService.updateExpense(this.expense.id, payload)
      : this.expenseService.addExpense(payload);

    request$.subscribe({
      next: () => this.closed.emit(),
      error: () => {
        this.submitError.set("Erreur d'enregistrement. Vérifiez que JSON Server est lancé.");
        this.submitting.set(false);
      },
    });
  }
}
