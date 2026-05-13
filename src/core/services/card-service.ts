import type { CardPort } from '../ports/card-port';
import type { CreditCard } from '../models/credit-card';
import type { CardTransaction } from '../models/card-transaction';
import type { Member } from '../models/member';

export class CardService {
  constructor(private adapter: CardPort) {}

  async getCards(householdId: string): Promise<CreditCard[]> {
    return this.adapter.getCards(householdId);
  }

  async createCard(card: Omit<CreditCard, 'id'>): Promise<CreditCard> {
    return this.adapter.createCard(card);
  }

  async getTransactions(
    householdId: string,
    month: number,
    year: number,
  ): Promise<CardTransaction[]> {
    return this.adapter.getTransactions(householdId, month, year);
  }

  async registerTransaction(
    transaction: Omit<CardTransaction, 'id' | 'createdAt'>,
  ): Promise<CardTransaction> {
    return this.adapter.createTransaction(transaction);
  }

  async deleteTransaction(id: string): Promise<void> {
    return this.adapter.deleteTransaction(id);
  }

  async deleteCard(id: string): Promise<void> {
    return this.adapter.deleteCard(id);
  }

  async getMemberUsage(
    cardId: string,
    month: number,
    year: number,
    members: Member[],
    splitMode: 'EQUAL' | 'PERCENTAGE' = 'EQUAL',
  ): Promise<Record<string, number>> {
    if (members.length === 0) return {};

    const allTransactions = await this.adapter.getTransactions(
      members[0]!.householdId,
      month,
      year,
    );
    const transactions = allTransactions.filter((t) => t.cardId === cardId);

    const usage: Record<string, number> = {};
    members.forEach((m) => (usage[m.id] = 0));

    for (const t of transactions) {
      if (t.memberId) {
        // Atribuição individual
        if (usage[t.memberId] !== undefined) {
          usage[t.memberId] = (usage[t.memberId] || 0) + t.amount;
        }
      } else {
        // Atribuição compartilhada (Household)
        members.forEach((m) => {
          let share = 0;
          if (splitMode === 'EQUAL') {
            share = t.amount / members.length;
          } else if (splitMode === 'PERCENTAGE' && m.percentage) {
            share = (t.amount * m.percentage) / 100;
          }
          usage[m.id] = (usage[m.id] || 0) + share;
        });
      }
    }

    return usage;
  }
}
