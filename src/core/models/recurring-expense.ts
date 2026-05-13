export interface RecurringExpense {
  id: string;
  householdId: string;
  name: string;
  estimatedVal: number;
  dueDay: number;
  archived: boolean;
}
