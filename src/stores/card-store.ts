import { defineStore } from 'pinia';
import { supabase } from 'src/boot/supabase';
import { SupabaseCardAdapter } from 'src/adapters/supabase/supabase-card-adapter';
import { CardService } from 'src/core/services/card-service';
import type { CreditCard } from 'src/core/models/credit-card';
import type { CardTransaction } from 'src/core/models/card-transaction';
import type { Member } from 'src/core/models/member';

const cardAdapter = new SupabaseCardAdapter(supabase);
const cardService = new CardService(cardAdapter);

export const useCardStore = defineStore('card', {
  state: () => ({
    cards: [] as CreditCard[],
    transactions: [] as CardTransaction[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async loadCards(householdId: string) {
      this.loading = true;
      try {
        this.cards = await cardService.getCards(householdId);
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
      } finally {
        this.loading = false;
      }
    },

    async loadTransactions(householdId: string, month: number, year: number) {
      this.loading = true;
      try {
        this.transactions = await cardService.getTransactions(householdId, month, year);
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
      } finally {
        this.loading = false;
      }
    },

    async createCard(card: Omit<CreditCard, 'id'>) {
      try {
        const newCard = await cardService.createCard(card);
        this.cards.push(newCard);
        return newCard;
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
        throw err;
      }
    },

    async registerTransaction(transaction: Omit<CardTransaction, 'id' | 'createdAt'>) {
      try {
        const newTransaction = await cardService.registerTransaction(transaction);
        this.transactions.unshift(newTransaction);
        return newTransaction;
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
        throw err;
      }
    },

    async deleteTransaction(id: string) {
      try {
        await cardService.deleteTransaction(id);
        this.transactions = this.transactions.filter((t) => t.id !== id);
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : String(err);
        throw err;
      }
    },

    async getMemberUsage(
      cardId: string,
      month: number,
      year: number,
      members: Member[],
      splitMode: 'EQUAL' | 'PERCENTAGE' = 'EQUAL',
    ) {
      return cardService.getMemberUsage(cardId, month, year, members, splitMode);
    },
  },
});
