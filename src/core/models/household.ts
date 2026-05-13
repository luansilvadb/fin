export interface Household {
  id: string;
  name: string;
  inviteCode: string;
  splitMode: 'EQUAL' | 'PERCENTAGE';
}
