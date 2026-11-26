import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { Expense } from '../models/expense.model';
import { ExpenseService } from './expense.service';

describe('ExpenseService', () => {
  let service: ExpenseService;
  let httpMock: HttpTestingController;

  const sampleExpense: Expense = {
    id: '1',
    label: 'Facture eau',
    category: 'Logement',
    amount: 120,
    paymentMethod: 'virement',
    date: '2026-11-10',
    paid: true,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ExpenseService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('charge les dépenses via GET et met à jour expenses$', async () => {
    const promise = firstValueFrom(service.loadExpenses());

    const req = httpMock.expectOne('http://localhost:3000/expenses');
    expect(req.request.method).toBe('GET');
    req.flush([sampleExpense]);

    const result = await promise;
    expect(result.length).toBe(1);

    const shared = await firstValueFrom(service.expenses$);
    expect(shared[0].label).toBe('Facture eau');
  });

  it('ajoute une dépense via POST et met à jour expenses$', async () => {
    const payload: Omit<Expense, 'id'> = {
      label: 'Achat livres',
      category: 'Loisirs',
      amount: 240,
      paymentMethod: 'carte',
      date: '2026-11-20',
      paid: true,
    };

    const promise = firstValueFrom(service.addExpense(payload));
    const req = httpMock.expectOne('http://localhost:3000/expenses');
    expect(req.request.method).toBe('POST');
    req.flush({ ...payload, id: '2' });

    const created = await promise;
    expect(created.id).toBe('2');

    const shared = await firstValueFrom(service.expenses$);
    expect(shared.some((e) => e.id === '2')).toBe(true);
  });

  it('supprime une dépense via DELETE', async () => {
    const promise = firstValueFrom(service.deleteExpense('1'));
    const req = httpMock.expectOne('http://localhost:3000/expenses/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    await promise;
    const shared = await firstValueFrom(service.expenses$);
    expect(shared.length).toBe(0);
  });
});
