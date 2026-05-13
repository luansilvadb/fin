import { defineStore } from 'pinia';
import { supabase } from 'src/boot/supabase';
import { SupabaseBalanceAdapter } from 'src/adapters/supabase/supabase-balance-adapter';
import { SupabaseBillAdapter } from 'src/adapters/supabase/supabase-bill-adapter';
import { SupabaseHouseholdAdapter } from 'src/adapters/supabase/supabase-household-adapter';
import { SupabaseCardAdapter } from 'src/adapters/supabase/supabase-card-adapter';
import { BalanceService } from 'src/core/services/balance-service';
import type { MemberBalance } from 'src/core/services/balance-service';
import type { Settlement } from 'src/core/models/settlement';

const balanceAdapter = new SupabaseBalanceAdapter(supabase);
const billAdapter = new SupabaseBillAdapter(supabase);
const householdAdapter = new SupabaseHouseholdAdapter(supabase);
const cardAdapter = new SupabaseCardAdapter(supabase);

const balanceService = new BalanceService(
  balanceAdapter,
  billAdapter,
  householdAdapter,
  cardAdapter,
);

export const useBalanceStore = defineStore('balance', {
  state: () => ({
    balances: [] as MemberBalance[],
    settlements: [] as Settlement[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async loadBalances(householdId: string, month: number, year: number) {
      this.loading = true;
      this.error = null;
      try {
        this.balances = await balanceService.calculateBalances(householdId, month, year);
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
      } finally {
        this.loading = false;
      }
    },

    async loadSettlements(householdId: string) {
      this.loading = true;
      this.error = null;
      try {
        this.settlements = await balanceService.getSettlements(householdId);
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
      } finally {
        this.loading = false;
      }
    },

    async registerSettlement(settlement: Omit<Settlement, 'id' | 'createdAt'>) {
      this.error = null;
      try {
        const newSettlement = await balanceService.registerSettlement(settlement);
        this.settlements.unshift(newSettlement);
        // Refresh balances after settlement
        // We might need to know month/year here or assume current
        const now = new Date();
        await this.loadBalances(settlement.householdId, now.getMonth() + 1, now.getFullYear());
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
        throw err;
      }
    },
  },
});
