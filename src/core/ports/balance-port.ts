import type { Settlement } from '../models/settlement';

export interface BalancePort {
  registerSettlement(settlement: Omit<Settlement, 'id' | 'createdAt'>): Promise<Settlement>;
  getSettlements(householdId: string): Promise<Settlement[]>;
  deleteSettlement(id: string): Promise<void>;
}
