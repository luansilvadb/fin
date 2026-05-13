import type { SupabaseClient } from '@supabase/supabase-js';
import type { BillPort } from 'src/core/ports/bill-port';
import type { RecurringExpense } from 'src/core/models/recurring-expense';
import type { MonthlyBill, BillStatus } from 'src/core/models/monthly-bill';

interface RecurringExpenseRow {
  id: string;
  household_id: string;
  name: string;
  estimated_val: number;
  due_day: number;
  archived: boolean;
}

interface MonthlyBillRow {
  id: string;
  expense_id: string;
  month: number;
  year: number;
  actual_val: number;
  paid_by?: string;
  paid_at?: string;
  status: string;
}

export class SupabaseBillAdapter implements BillPort {
  constructor(private supabase: SupabaseClient) {}

  async getRecurringExpenses(householdId: string): Promise<RecurringExpense[]> {
    const { data, error } = await this.supabase
      .from('recurring_expenses')
      .select('*')
      .eq('household_id', householdId)
      .eq('archived', false);

    if (error) throw new Error(`Error fetching recurring expenses: ${error.message}`);

    return data.map((row: RecurringExpenseRow) => this.mapRecurringExpense(row));
  }

  async createRecurringExpense(expense: Omit<RecurringExpense, 'id'>): Promise<RecurringExpense> {
    const { data, error } = await this.supabase
      .from('recurring_expenses')
      .insert({
        household_id: expense.householdId,
        name: expense.name,
        estimated_val: expense.estimatedVal,
        due_day: expense.dueDay,
        archived: expense.archived,
      })
      .select()
      .single();

    if (error) throw new Error(`Error creating recurring expense: ${error.message}`);

    return this.mapRecurringExpense(data);
  }

  async updateRecurringExpense(expense: RecurringExpense): Promise<RecurringExpense> {
    const { data, error } = await this.supabase
      .from('recurring_expenses')
      .update({
        name: expense.name,
        estimated_val: expense.estimatedVal,
        due_day: expense.dueDay,
        archived: expense.archived,
      })
      .eq('id', expense.id)
      .select()
      .single();

    if (error) throw new Error(`Error updating recurring expense: ${error.message}`);

    return this.mapRecurringExpense(data);
  }

  async archiveRecurringExpense(id: string): Promise<void> {
    const { error } = await this.supabase
      .from('recurring_expenses')
      .update({ archived: true })
      .eq('id', id);

    if (error) throw new Error(`Error archiving recurring expense: ${error.message}`);
  }

  async getMonthlyBills(householdId: string, month: number, year: number): Promise<MonthlyBill[]> {
    const { data, error } = await this.supabase
      .from('monthly_bills')
      .select('*, recurring_expenses!inner(household_id)')
      .eq('month', month)
      .eq('year', year)
      .eq('recurring_expenses.household_id', householdId);

    if (error) throw new Error(`Error fetching monthly bills: ${error.message}`);

    return data.map((row: MonthlyBillRow) => this.mapMonthlyBill(row));
  }

  async createMonthlyBill(bill: Omit<MonthlyBill, 'id'>): Promise<MonthlyBill> {
    const { data, error } = await this.supabase
      .from('monthly_bills')
      .insert({
        expense_id: bill.expenseId,
        month: bill.month,
        year: bill.year,
        actual_val: bill.actualVal,
        paid_by: bill.paidBy,
        paid_at: bill.paidAt,
        status: bill.status,
      })
      .select()
      .single();

    if (error) throw new Error(`Error creating monthly bill: ${error.message}`);

    return this.mapMonthlyBill(data);
  }

  async updateMonthlyBill(bill: MonthlyBill): Promise<MonthlyBill> {
    const { data, error } = await this.supabase
      .from('monthly_bills')
      .update({
        actual_val: bill.actualVal,
        paid_by: bill.paidBy,
        paid_at: bill.paidAt,
        status: bill.status,
      })
      .eq('id', bill.id)
      .select()
      .single();

    if (error) throw new Error(`Error updating monthly bill: ${error.message}`);

    return this.mapMonthlyBill(data);
  }

  async registerPayment(billId: string, memberId: string, actualVal: number): Promise<MonthlyBill> {
    const { data, error } = await this.supabase
      .from('monthly_bills')
      .update({
        paid_by: memberId,
        paid_at: new Date().toISOString(),
        actual_val: actualVal,
        status: 'PAID',
      })
      .eq('id', billId)
      .select()
      .single();

    if (error) throw new Error(`Error registering payment: ${error.message}`);

    return this.mapMonthlyBill(data);
  }

  private mapRecurringExpense(row: RecurringExpenseRow): RecurringExpense {
    return {
      id: row.id,
      householdId: row.household_id,
      name: row.name,
      estimatedVal: row.estimated_val,
      dueDay: row.due_day,
      archived: row.archived,
    };
  }

  private mapMonthlyBill(row: MonthlyBillRow): MonthlyBill {
    const bill: MonthlyBill = {
      id: row.id,
      expenseId: row.expense_id,
      month: row.month,
      year: row.year,
      actualVal: row.actual_val,
      status: row.status as BillStatus,
    };
    if (row.paid_by) bill.paidBy = row.paid_by;
    if (row.paid_at) bill.paidAt = new Date(row.paid_at);
    return bill;
  }
}
