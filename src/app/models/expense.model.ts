export type ExpenseCategory = 'Logement' | 'Alimentation' | 'Transport' | 'Loisirs' | 'Santé';
export type PaymentMethod = 'carte' | 'especes' | 'virement';

export interface Expense {
  id?: string;
  userId?: string;
  label: string;
  category: ExpenseCategory;
  amount: number;
  paymentMethod: PaymentMethod;
  date: string;
  paid: boolean;
  note?: string;
}
