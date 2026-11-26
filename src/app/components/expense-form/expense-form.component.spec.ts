import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { ExpenseFormComponent } from './expense-form.component';

describe('ExpenseFormComponent', () => {
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpenseFormComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('rejette un libellé vide ou composé d’espaces et un montant <= 0', () => {
    const fixture = TestBed.createComponent(ExpenseFormComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.expenseForm.patchValue({ label: '   ', amount: 0, date: '' });
    expect(component.expenseForm.invalid).toBe(true);
    expect(component.expenseForm.get('label')?.hasError('blank')).toBe(true);
    expect(component.expenseForm.get('amount')?.hasError('min')).toBe(true);
  });

  it('envoie un POST valide et redirige vers /expenses', () => {
    const fixture = TestBed.createComponent(ExpenseFormComponent);
    const component = fixture.componentInstance;
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    component.expenseForm.setValue({
      label: 'Pharmacie',
      amount: 150,
      category: 'Santé',
      paymentMethod: 'carte',
      date: '2026-11-24',
      paid: true,
      note: 'Ordonnance',
    });

    component.onSubmit();

    const req = httpMock.expectOne('http://localhost:3000/expenses');
    expect(req.request.method).toBe('POST');
    req.flush({ ...component.expenseForm.getRawValue(), id: '12' });

    expect(navSpy).toHaveBeenCalledWith(['/expenses']);
  });
});
