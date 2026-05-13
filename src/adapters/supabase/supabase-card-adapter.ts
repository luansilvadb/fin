import type { SupabaseClient } from '@supabase/supabase-js';
import type { CardPort } from 'src/core/ports/card-port';
import type { CreditCard } from 'src/core/models/credit-card';
import type { CardTransaction } from 'src/core/models/card-transaction';

interface CreditCardRow {
  id: string;
  household_id: string;
  holder_id: string;
  name: string;
}

interface CardTransactionRow {
  id: string;
  card_id: string;
  member_id: string | null;
  amount: number;
  description: string;
  category: string;
  date: string;
  created_at: string;
}

export class SupabaseCardAdapter implements CardPort {
  constructor(private supabase: SupabaseClient) {}

  async getCards(householdId: string): Promise<CreditCard[]> {
    const { data, error } = await this.supabase
      .from('credit_cards')
      .select('*')
      .eq('household_id', householdId);

    if (error) throw new Error(`Error fetching cards: ${error.message}`);
    return data.map(this.mapCreditCard);
  }

  async createCard(card: Omit<CreditCard, 'id'>): Promise<CreditCard> {
    const { data, error } = await this.supabase
      .from('credit_cards')
      .insert({
        id: crypto.randomUUID(),
        household_id: card.householdId,
        holder_id: card.holderId,
        name: card.name,
      })
      .select()
      .single();

    if (error) throw new Error(`Error creating card: ${error.message}`);
    return this.mapCreditCard(data);
  }

  async getTransactions(
    householdId: string,
    month: number,
    year: number,
  ): Promise<CardTransaction[]> {
    const startDate = new Date(year, month - 1, 1).toISOString();
    const endDate = new Date(year, month, 0, 23, 59, 59, 999).toISOString();

    const { data, error } = await this.supabase
      .from('card_transactions')
      .select('*, credit_cards!inner(household_id)')
      .eq('credit_cards.household_id', householdId)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false });

    if (error) throw new Error(`Error fetching transactions: ${error.message}`);
    return data.map(this.mapCardTransaction);
  }

  async createTransaction(
    transaction: Omit<CardTransaction, 'id' | 'createdAt'>,
  ): Promise<CardTransaction> {
    const { data, error } = await this.supabase
      .from('card_transactions')
      .insert({
        id: crypto.randomUUID(),
        card_id: transaction.cardId,
        member_id: transaction.memberId,
        amount: transaction.amount,
        description: transaction.description,
        category: transaction.category,
        date: transaction.date.toISOString(),
      })
      .select()
      .single();

    if (error) throw new Error(`Error creating transaction: ${error.message}`);
    return this.mapCardTransaction(data);
  }

  async deleteTransaction(id: string): Promise<void> {
    const { error } = await this.supabase.from('card_transactions').delete().eq('id', id);

    if (error) throw new Error(`Error deleting transaction: ${error.message}`);
  }

  async deleteCard(id: string): Promise<void> {
    // Note: Transactions should be deleted by cascade or manually handled if no cascade
    const { error } = await this.supabase.from('credit_cards').delete().eq('id', id);

    if (error) throw new Error(`Error deleting card: ${error.message}`);
  }

  private mapCreditCard = (row: CreditCardRow): CreditCard => {
    return {
      id: row.id,
      householdId: row.household_id,
      holderId: row.holder_id,
      name: row.name,
    };
  };

  private mapCardTransaction = (row: CardTransactionRow): CardTransaction => {
    return {
      id: row.id,
      cardId: row.card_id,
      memberId: row.member_id,
      amount: row.amount,
      description: row.description,
      category: row.category,
      date: new Date(row.date),
      createdAt: new Date(row.created_at),
    };
  };
}
