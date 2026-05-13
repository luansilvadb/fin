export interface Member {
  id: string;
  userId: string;
  householdId: string;
  role: 'ADMIN' | 'MEMBER';
  percentage?: number;
  displayName?: string;
}
