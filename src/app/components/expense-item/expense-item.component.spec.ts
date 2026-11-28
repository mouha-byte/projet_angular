import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Expense } from '../../models/expense.model';
import { ExpenseItemComponent } from './expense-item.component';

describe('ExpenseItemComponent', () => {
  const mockExpense: Expense = {
    id: '5',
    label: 'Billet de train',
    category: 'Transport',
    amount: 600,
    paymentMethod: 'carte',
    date: '2026-11-15',
    paid: false,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpenseItemComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('affiche la dépense et émet togglePaid, editRequest et deleteRequest', () => {
    const fixture = TestBed.createComponent(ExpenseItemComponent);
    const component = fixture.componentInstance;
    component.expense = mockExpense;
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Billet de train');
    expect(text).toContain('Carte bancaire');
    expect(text).toContain('Montant élevé');

    const toggleSpy = vi.spyOn(component.togglePaid, 'emit');
    const editSpy = vi.spyOn(component.editRequest, 'emit');
    const deleteSpy = vi.spyOn(component.deleteRequest, 'emit');

    const buttons = fixture.nativeElement.querySelectorAll('button');
    buttons[0].click();
    buttons[1].click();
    buttons[2].click();

    expect(toggleSpy).toHaveBeenCalledWith(mockExpense);
    expect(editSpy).toHaveBeenCalledWith(mockExpense);
    expect(deleteSpy).toHaveBeenCalledWith(mockExpense);
  });
});
