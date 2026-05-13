import type { HouseholdPort } from '../ports/household-port';
import type { Household } from '../models/household';
import type { Member } from '../models/member';

export class HouseholdService {
  constructor(private adapter: HouseholdPort) {}

  async createHousehold(
    name: string,
    userId: string,
    splitMode: 'EQUAL' | 'PERCENTAGE',
  ): Promise<Household> {
    if (!name.trim()) throw new Error('Household name cannot be empty');
    return this.adapter.create(name, userId, splitMode);
  }

  async joinByCode(inviteCode: string, userId: string): Promise<Household> {
    if (!inviteCode.trim()) throw new Error('Invite code cannot be empty');
    return this.adapter.joinByCode(inviteCode, userId);
  }

  async getMembers(householdId: string): Promise<Member[]> {
    return this.adapter.getMembers(householdId);
  }

  async getInviteCode(householdId: string): Promise<string> {
    return this.adapter.getInviteCode(householdId);
  }

  async getHouseholdByUserId(userId: string): Promise<Household | null> {
    return this.adapter.getHouseholdByUserId(userId);
  }
}
