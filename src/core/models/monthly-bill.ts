export type BillStatus = 'PENDING' | 'PAID';

export interface MonthlyBill {
  id: string;
  expenseId: string;
  month: number;
  year: number;
  actualVal: number;
  paidBy?: string; // MemberId
  paidAt?: Date;
  status: BillStatus;
}
