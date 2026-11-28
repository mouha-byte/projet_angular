import { NgClass } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

export type DatePreset = 'all' | 'today' | '7d' | '30d' | 'month' | 'last_month';
export type DateSort = 'date_desc' | 'date_asc';

export interface DateFilterState {
  mode: 'all' | 'preset' | 'month' | 'range';
  preset: DatePreset;
  month: string;
  from: string;
  to: string;
  sort: 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';
}

/** Popup modale regroupant les différentes méthodes de filtrage et tri par date. */
@Component({
  selector: 'app-date-filter-modal',
  standalone: true,
  imports: [FormsModule, NgClass],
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
        <div class="mb-4 flex items-start justify-between">
          <div>
            <h2 class="text-lg font-bold text-slate-900">Filtrer et trier par date</h2>
            <p class="text-xs text-slate-500">
              Choisissez une méthode : durée rapide, mois précis ou plage personnalisée.
            </p>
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

        <div class="space-y-5 text-sm">
          <div>
            <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              1. Par durée rapide
            </p>
            <div class="flex flex-wrap gap-2">
              @for (opt of presets; track opt.value) {
                <button
                  type="button"
                  (click)="selectPreset(opt.value)"
                  class="rounded-lg px-3 py-1.5 text-xs font-medium transition"
                  [ngClass]="
                    draftMode() === (opt.value === 'all' ? 'all' : 'preset') &&
                    draftPreset() === opt.value
                      ? 'bg-teal-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  "
                >
                  {{ opt.label }}
                </button>
              }
            </div>
          </div>

          <div>
            <label
              for="filterMonth"
              class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              2. Par mois précis
            </label>
            <input
              id="filterMonth"
              type="month"
              [ngModel]="draftMonth()"
              (ngModelChange)="selectMonth($event)"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <p class="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              3. Par plage personnalisée (Du / Au)
            </p>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label for="dateFromInput" class="block text-xs text-slate-500">Du</label>
                <input
                  id="dateFromInput"
                  type="date"
                  [ngModel]="draftFrom()"
                  (ngModelChange)="selectRange('from', $event)"
                  class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label for="dateToInput" class="block text-xs text-slate-500">Au</label>
                <input
                  id="dateToInput"
                  type="date"
                  [ngModel]="draftTo()"
                  (ngModelChange)="selectRange('to', $event)"
                  class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              4. Tri par date
            </p>
            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                (click)="draftSort.set('date_desc')"
                class="rounded-lg px-3 py-2 text-xs font-medium transition"
                [ngClass]="
                  draftSort() === 'date_desc'
                    ? 'bg-slate-800 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                "
              >
                Plus récentes d'abord (↓)
              </button>
              <button
                type="button"
                (click)="draftSort.set('date_asc')"
                class="rounded-lg px-3 py-2 text-xs font-medium transition"
                [ngClass]="
                  draftSort() === 'date_asc'
                    ? 'bg-slate-800 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                "
              >
                Plus anciennes d'abord (↑)
              </button>
            </div>
          </div>
        </div>

        <div class="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            type="button"
            (click)="resetDraft()"
            class="text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            Réinitialiser les dates
          </button>

          <div class="flex gap-2">
            <button
              type="button"
              (click)="closed.emit()"
              class="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="button"
              (click)="apply()"
              class="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-teal-700"
            >
              Appliquer
            </button>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class DateFilterModalComponent implements OnChanges {
  @Input({ required: true }) state!: DateFilterState;
  @Output() applied = new EventEmitter<DateFilterState>();
  @Output() closed = new EventEmitter<void>();

  readonly draftMode = signal<DateFilterState['mode']>('all');
  readonly draftPreset = signal<DatePreset>('all');
  readonly draftMonth = signal('');
  readonly draftFrom = signal('');
  readonly draftTo = signal('');
  readonly draftSort = signal<DateFilterState['sort']>('date_desc');

  readonly presets: { label: string; value: DatePreset }[] = [
    { label: 'Toutes les dates', value: 'all' },
    { label: "Aujourd'hui", value: 'today' },
    { label: '7 derniers jours', value: '7d' },
    { label: '30 derniers jours', value: '30d' },
    { label: 'Ce mois', value: 'month' },
    { label: 'Mois dernier', value: 'last_month' },
  ];

  ngOnChanges(): void {
    this.draftMode.set(this.state.mode);
    this.draftPreset.set(this.state.preset);
    this.draftMonth.set(this.state.month);
    this.draftFrom.set(this.state.from);
    this.draftTo.set(this.state.to);
    this.draftSort.set(this.state.sort);
  }

  selectPreset(preset: DatePreset): void {
    this.draftPreset.set(preset);
    this.draftMode.set(preset === 'all' ? 'all' : 'preset');
    this.draftMonth.set('');
    this.draftFrom.set('');
    this.draftTo.set('');
  }

  selectMonth(month: string): void {
    this.draftMonth.set(month);
    this.draftMode.set(month ? 'month' : 'all');
    this.draftPreset.set('all');
    this.draftFrom.set('');
    this.draftTo.set('');
  }

  selectRange(edge: 'from' | 'to', value: string): void {
    if (edge === 'from') this.draftFrom.set(value);
    else this.draftTo.set(value);

    const hasRange = !!(this.draftFrom() || this.draftTo());
    this.draftMode.set(hasRange ? 'range' : 'all');
    this.draftPreset.set('all');
    this.draftMonth.set('');
  }

  resetDraft(): void {
    this.draftMode.set('all');
    this.draftPreset.set('all');
    this.draftMonth.set('');
    this.draftFrom.set('');
    this.draftTo.set('');
    this.draftSort.set('date_desc');
  }

  apply(): void {
    this.applied.emit({
      mode: this.draftMode(),
      preset: this.draftPreset(),
      month: this.draftMonth(),
      from: this.draftFrom(),
      to: this.draftTo(),
      sort: this.draftSort(),
    });
  }
}
