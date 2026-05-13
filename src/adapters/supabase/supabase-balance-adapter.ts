import type { SupabaseClient } from '@supabase/supabase-js';
import type { BalancePort } from 'src/core/ports/balance-port';
import type { Settlement } from 'src/core/models/settlement';

interface SettlementRow {
  id: string;
  household_id: string;
  from_member_id: string;
  to_member_id: string;
  amount: number;
  created_at: string;
}

export class SupabaseBalanceAdapter implements BalancePort {
  constructor(private supabase: SupabaseClient) {}

  async registerSettlement(settlement: Omit<Settlement, 'id' | 'createdAt'>): Promise<Settlement> {
    const { data, error } = await this.supabase
      .from('settlements')
      .insert({
        household_id: settlement.householdId,
        from_member_id: settlement.fromMemberId,
        to_member_id: settlement.toMemberId,
        amount: settlement.amount,
      })
      .select()
      .single();

    if (error) throw new Error(`Error registering settlement: ${error.message}`);

    return this.mapSettlement(data);
  }

  async getSettlements(householdId: string): Promise<Settlement[]> {
    const { data, error } = await this.supabase
      .from('settlements')
      .select('*')
      .eq('household_id', householdId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Error fetching settlements: ${error.message}`);

    return data.map(this.mapSettlement);
  }

  async deleteSettlement(id: string): Promise<void> {
    const { error } = await this.supabase.from('settlements').delete().eq('id', id);

    if (error) throw new Error(`Error deleting settlement: ${error.message}`);
  }

  private mapSettlement = (row: SettlementRow): Settlement => {
    return {
      id: row.id,
      householdId: row.household_id,
      fromMemberId: row.from_member_id,
      toMemberId: row.to_member_id,
      amount: row.amount,
      createdAt: new Date(row.created_at),
    };
  };
}
