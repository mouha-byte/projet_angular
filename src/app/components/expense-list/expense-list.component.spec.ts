import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { Expense } from '../../models/expense.model';
import { ExpenseService } from '../../services/expense.service';
import { ExpenseListComponent } from './expense-list.component';

describe('ExpenseListComponent', () => {
  const sampleExpenses: Expense[] = Array.from({ length: 15 }, (_, i) => ({
    id: String(i + 1),
    label: `Dépense ${i + 1}`,
    category: i % 2 === 0 ? 'Logement' : 'Alimentation',
    amount: i % 3 === 0 ? 600 : 120,
    paymentMethod: i % 2 === 0 ? 'carte' : 'especes',
    date: `2026-11-${String(28 - i).padStart(2, '0')}`,
    paid: i % 2 === 0,
  }));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpenseListComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ExpenseService,
          useValue: {
            expenses$: new BehaviorSubject<Expense[]>(sampleExpenses).asObservable(),
            loading$: new BehaviorSubject<boolean>(false).asObservable(),
            error$: new BehaviorSubject<string>('').asObservable(),
          },
        },
      ],
    }).compileComponents();
  });

  it('pagine à 10 éléments par page et filtre par montant', () => {
    const fixture = TestBed.createComponent(ExpenseListComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.totalPages()).toBe(2);
    expect(component.paginatedExpenses().length).toBe(10);

    component.goToPage(2);
    expect(component.paginatedExpenses().length).toBe(5);

    component.onFilterChange(component.selectedAmountRange, '500plus');
    expect(component.safePage()).toBe(1);
    expect(component.filteredExpenses().every((e) => e.amount >= 500)).toBe(true);
  });

  it('applique les filtres du popup date (plage, mois) et trie par date', () => {
    const fixture = TestBed.createComponent(ExpenseListComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.applyDateFilter({
      mode: 'range',
      preset: 'all',
      month: '',
      from: '2026-11-24',
      to: '2026-11-26',
      sort: 'date_asc',
    });
    expect(component.filteredExpenses().length).toBe(3);
    expect(component.filteredExpenses()[0].date).toBe('2026-11-24');

    component.applyDateFilter({
      mode: 'month',
      preset: 'all',
      month: '2026-11',
      from: '',
      to: '',
      sort: 'date_desc',
    });
    expect(component.filteredExpenses().length).toBe(15);
  });
});
