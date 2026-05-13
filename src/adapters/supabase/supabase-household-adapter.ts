import { SupabaseClient } from '@supabase/supabase-js';
import { HouseholdPort } from 'src/core/ports/household-port';
import { Household } from 'src/core/models/household';
import { Member } from 'src/core/models/member';

export class SupabaseHouseholdAdapter implements HouseholdPort {
  constructor(private supabase: SupabaseClient) {}

  async create(name: string, userId: string, splitMode: 'EQUAL' | 'PERCENTAGE'): Promise<Household> {
    const inviteCode = this.generateInviteCode();

    const { data: householdData, error: hError } = await this.supabase
      .from('households')
      .insert({ name, invite_code: inviteCode, split_mode: splitMode })
      .select()
      .single();

    if (hError) throw new Error(`Error creating household: ${hError.message}`);

    const { error: mError } = await this.supabase
      .from('members')
      .insert({
        user_id: userId,
        household_id: householdData.id,
        role: 'ADMIN',
      });

    if (mError) throw new Error(`Error adding admin member: ${mError.message}`);

    return {
      id: householdData.id,
      name: householdData.name,
      inviteCode: householdData.invite_code,
      splitMode: householdData.split_mode as 'EQUAL' | 'PERCENTAGE',
    };
  }

  async joinByCode(inviteCode: string, userId: string): Promise<Household> {
    const { data: household, error: hError } = await this.supabase
      .from('households')
      .select('*')
      .eq('invite_code', inviteCode.toUpperCase())
      .single();

    if (hError || !household) throw new Error('Invalid invite code');

    const { error: mError } = await this.supabase
      .from('members')
      .insert({
        user_id: userId,
        household_id: household.id,
        role: 'MEMBER',
      });

    if (mError) throw new Error(`Error joining household: ${mError.message}`);

    return {
      id: household.id,
      name: household.name,
      inviteCode: household.invite_code,
      splitMode: household.split_mode as 'EQUAL' | 'PERCENTAGE',
    };
  }

  async getMembers(householdId: string): Promise<Member[]> {
    const { data, error } = await this.supabase
      .from('members')
      .select('*')
      .eq('household_id', householdId);

    if (error) throw new Error(`Error fetching members: ${error.message}`);

    return data.map((m: any) => ({
      id: m.id,
      userId: m.user_id,
      householdId: m.household_id,
      role: m.role as 'ADMIN' | 'MEMBER',
      percentage: m.percentage,
    }));
  }

  async getInviteCode(householdId: string): Promise<string> {
    const { data, error } = await this.supabase
      .from('households')
      .select('invite_code')
      .eq('id', householdId)
      .single();

    if (error || !data) throw new Error('Invite code not found');
    return data.invite_code;
  }

  async getHouseholdByUserId(userId: string): Promise<Household | null> {
    const { data: member, error: mError } = await this.supabase
      .from('members')
      .select('household_id')
      .eq('user_id', userId)
      .maybeSingle();

    if (mError || !member) return null;

    const { data: household, error: hError } = await this.supabase
      .from('households')
      .select('*')
      .eq('id', member.household_id)
      .single();

    if (hError || !household) return null;

    return {
      id: household.id,
      name: household.name,
      inviteCode: household.invite_code,
      splitMode: household.split_mode as 'EQUAL' | 'PERCENTAGE',
    };
  }

  private generateInviteCode(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }
}
