import type { BillPort } from '../ports/bill-port';
import type { RecurringExpense } from '../models/recurring-expense';
import type { MonthlyBill } from '../models/monthly-bill';

export class BillService {
  constructor(private adapter: BillPort) {}

  async syncAndGetBills(householdId: string, month: number, year: number): Promise<MonthlyBill[]> {
    const recurring = await this.adapter.getRecurringExpenses(householdId);
    const existingBills = await this.adapter.getMonthlyBills(householdId, month, year);

    const billsToCreate = recurring.filter((r) => !existingBills.some((b) => b.expenseId === r.id));

    for (const expense of billsToCreate) {
      await this.adapter.createMonthlyBill({
        expenseId: expense.id,
        month,
        year,
        actualVal: expense.estimatedVal,
        status: 'PENDING',
      });
    }

    // Fetch again to get all bills including new ones if any were created
    if (billsToCreate.length > 0) {
      return this.adapter.getMonthlyBills(householdId, month, year);
    }

    return existingBills;
  }

  async getRecurringExpenses(householdId: string): Promise<RecurringExpense[]> {
    return this.adapter.getRecurringExpenses(householdId);
  }

  async createRecurringExpense(
    expense: Omit<RecurringExpense, 'id' | 'archived'>,
  ): Promise<RecurringExpense> {
    return this.adapter.createRecurringExpense({
      ...expense,
      archived: false,
    });
  }

  async updateRecurringExpense(expense: RecurringExpense): Promise<RecurringExpense> {
    return this.adapter.updateRecurringExpense(expense);
  }

  async archiveRecurringExpense(id: string): Promise<void> {
    return this.adapter.archiveRecurringExpense(id);
  }

  async updateBillValue(bill: MonthlyBill, actualVal: number): Promise<MonthlyBill> {
    return this.adapter.updateMonthlyBill({
      ...bill,
      actualVal,
    });
  }

  async registerPayment(billId: string, memberId: string, actualVal: number): Promise<MonthlyBill> {
    return this.adapter.registerPayment(billId, memberId, actualVal);
  }
}
