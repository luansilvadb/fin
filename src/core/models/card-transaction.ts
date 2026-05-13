export interface CardTransaction {
  id: string;
  cardId: string;
  memberId: string | null; // Beneficiário. Se null, é compartilhado (household).
  amount: number;
  description: string;
  category: string;
  date: Date;
  createdAt: Date;
}
