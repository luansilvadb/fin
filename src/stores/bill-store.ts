import { defineStore } from 'pinia';
import { supabase } from 'src/boot/supabase';
import { SupabaseBillAdapter } from 'src/adapters/supabase/supabase-bill-adapter';
import { BillService } from 'src/core/services/bill-service';
import type { RecurringExpense } from 'src/core/models/recurring-expense';
import type { MonthlyBill } from 'src/core/models/monthly-bill';

const adapter = new SupabaseBillAdapter(supabase);
const billService = new BillService(adapter);

export const useBillStore = defineStore('bill', {
  state: () => ({
    recurringExpenses: [] as RecurringExpense[],
    monthlyBills: [] as MonthlyBill[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async loadRecurringExpenses(householdId: string) {
      this.loading = true;
      this.error = null;
      try {
        this.recurringExpenses = await billService.getRecurringExpenses(householdId);
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
      } finally {
        this.loading = false;
      }
    },

    async loadMonthlyBills(householdId: string, month: number, year: number) {
      this.loading = true;
      this.error = null;
      try {
        this.monthlyBills = await billService.syncAndGetBills(householdId, month, year);
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
      } finally {
        this.loading = false;
      }
    },

    async createRecurringExpense(
      householdId: string,
      name: string,
      estimatedVal: number,
      dueDay: number,
    ) {
      this.loading = true;
      this.error = null;
      try {
        const newExpense = await billService.createRecurringExpense({
          householdId,
          name,
          estimatedVal,
          dueDay,
        });
        this.recurringExpenses.push(newExpense);
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async registerPayment(billId: string, memberId: string, actualVal: number) {
      this.error = null;
      try {
        const updatedBill = await billService.registerPayment(billId, memberId, actualVal);
        const index = this.monthlyBills.findIndex((b) => b.id === billId);
        if (index !== -1) {
          this.monthlyBills[index] = updatedBill;
        }
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
        throw err;
      }
    },

    async updateBillValue(bill: MonthlyBill, actualVal: number) {
      this.error = null;
      try {
        const updatedBill = await billService.updateBillValue(bill, actualVal);
        const index = this.monthlyBills.findIndex((b) => b.id === bill.id);
        if (index !== -1) {
          this.monthlyBills[index] = updatedBill;
        }
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
        throw err;
      }
    },

    async archiveRecurringExpense(id: string) {
      this.loading = true;
      this.error = null;
      try {
        await billService.archiveRecurringExpense(id);
        this.recurringExpenses = this.recurringExpenses.filter((e) => e.id !== id);
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
        throw err;
      } finally {
        this.loading = false;
      }
    },
  },
});
