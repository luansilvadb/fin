import type { CreditCard } from '../models/credit-card';
import type { CardTransaction } from '../models/card-transaction';

export interface CardPort {
  getCards(householdId: string): Promise<CreditCard[]>;
  createCard(card: Omit<CreditCard, 'id'>): Promise<CreditCard>;
  getTransactions(householdId: string, month: number, year: number): Promise<CardTransaction[]>;
  createTransaction(
    transaction: Omit<CardTransaction, 'id' | 'createdAt'>,
  ): Promise<CardTransaction>;
  deleteTransaction(id: string): Promise<void>;
  deleteCard(id: string): Promise<void>;
}
