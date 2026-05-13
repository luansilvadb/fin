export interface Settlement {
  id: string;
  householdId: string;
  fromMemberId: string;
  toMemberId: string;
  amount: number;
  createdAt: Date;
}
