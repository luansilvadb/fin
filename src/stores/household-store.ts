import { defineStore } from 'pinia';
import { supabase } from 'src/boot/supabase';
import { SupabaseHouseholdAdapter } from 'src/adapters/supabase/supabase-household-adapter';
import { HouseholdService } from 'src/core/services/household-service';
import type { Household } from 'src/core/models/household';
import type { Member } from 'src/core/models/member';

const adapter = new SupabaseHouseholdAdapter(supabase);
const householdService = new HouseholdService(adapter);

export const useHouseholdStore = defineStore('household', {
  state: () => ({
    currentHousehold: null as Household | null,
    members: [] as Member[],
    loading: false,
    error: null as string | null,
  }),

  getters: {
    hasHousehold: (state) => !!state.currentHousehold,
  },

  actions: {
    async loadHousehold(userId: string) {
      this.loading = true;
      this.error = null;
      try {
        const household = await householdService.getHouseholdByUserId(userId);
        this.currentHousehold = household;
        if (household) {
          await this.loadMembers();
        }
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
      } finally {
        this.loading = false;
      }
    },

    async loadMembers() {
      if (!this.currentHousehold) return;
      try {
        this.members = await householdService.getMembers(this.currentHousehold.id);
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
      }
    },

    async createHousehold(name: string, userId: string, splitMode: 'EQUAL' | 'PERCENTAGE') {
      this.loading = true;
      this.error = null;
      try {
        this.currentHousehold = await householdService.createHousehold(name, userId, splitMode);
        await this.loadMembers();
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async joinByCode(inviteCode: string, userId: string) {
      this.loading = true;
      this.error = null;
      try {
        this.currentHousehold = await householdService.joinByCode(inviteCode, userId);
        await this.loadMembers();
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
        throw err;
      } finally {
        this.loading = false;
      }
    },
  },
});
