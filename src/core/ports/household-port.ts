import type { Household } from '../models/household';
import type { Member } from '../models/member';

export interface HouseholdPort {
  create(name: string, userId: string, splitMode: 'EQUAL' | 'PERCENTAGE'): Promise<Household>;
  joinByCode(inviteCode: string, userId: string): Promise<Household>;
  getMembers(householdId: string): Promise<Member[]>;
  getInviteCode(householdId: string): Promise<string>;
  getHouseholdByUserId(userId: string): Promise<Household | null>;
  getById(id: string): Promise<Household | null>;
}
