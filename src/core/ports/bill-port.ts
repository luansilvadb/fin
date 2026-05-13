import type { RecurringExpense } from '../models/recurring-expense';
import type { MonthlyBill } from '../models/monthly-bill';

export interface BillPort {
  // Recurring Expenses
  getRecurringExpenses(householdId: string): Promise<RecurringExpense[]>;
  createRecurringExpense(expense: Omit<RecurringExpense, 'id'>): Promise<RecurringExpense>;
  updateRecurringExpense(expense: RecurringExpense): Promise<RecurringExpense>;
  archiveRecurringExpense(id: string): Promise<void>;

  // Monthly Bills
  getMonthlyBills(householdId: string, month: number, year: number): Promise<MonthlyBill[]>;
  createMonthlyBill(bill: Omit<MonthlyBill, 'id'>): Promise<MonthlyBill>;
  updateMonthlyBill(bill: MonthlyBill): Promise<MonthlyBill>;
  registerPayment(billId: string, memberId: string, actualVal: number): Promise<MonthlyBill>;
}
