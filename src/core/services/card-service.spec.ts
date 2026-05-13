import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CardService } from './card-service';
import type { CardPort } from '../ports/card-port';

describe('CardService', () => {
  let service: CardService;
  let mockAdapter: CardPort;

  const getCards = vi.fn();
  const createCard = vi.fn();
  const getTransactions = vi.fn();
  const createTransaction = vi.fn();
  const deleteTransaction = vi.fn();
  const deleteCard = vi.fn();

  beforeEach(() => {
    mockAdapter = {
      getCards,
      createCard,
      getTransactions,
      createTransaction,
      deleteTransaction,
      deleteCard,
    };
    service = new CardService(mockAdapter);
    vi.clearAllMocks();
  });

  it('should calculate member usage correctly including shared transactions', async () => {
    const month = 5;
    const year = 2026;
    const members = [
      { id: 'm1', userId: 'u1', householdId: 'h1', role: 'ADMIN' as const },
      { id: 'm2', userId: 'u2', householdId: 'h1', role: 'MEMBER' as const },
    ];

    const transactions = [
      // Individual for M1
      {
        id: 't1',
        cardId: 'c1',
        memberId: 'm1',
        amount: 100,
        description: 'D1',
        category: 'C1',
        date: new Date(),
        createdAt: new Date(),
      },
      // Individual for M2
      {
        id: 't2',
        cardId: 'c1',
        memberId: 'm2',
        amount: 200,
        description: 'D2',
        category: 'C1',
        date: new Date(),
        createdAt: new Date(),
      },
      // Shared (null memberId)
      {
        id: 't3',
        cardId: 'c1',
        memberId: null,
        amount: 300,
        description: 'D3',
        category: 'C1',
        date: new Date(),
        createdAt: new Date(),
      },
    ];

    getTransactions.mockResolvedValue(transactions);

    const usage = await service.getMemberUsage('c1', month, year, members);

    // M1 usage: 100 (individual) + 150 (300 / 2 members) = 250
    expect(usage['m1']).toBe(250);
    // M2 usage: 200 (individual) + 150 (300 / 2 members) = 350
    expect(usage['m2']).toBe(350);
  });

  it('should handle percentage split for shared transactions', async () => {
    const members = [
      { id: 'm1', userId: 'u1', householdId: 'h1', role: 'ADMIN' as const, percentage: 60 },
      { id: 'm2', userId: 'u2', householdId: 'h1', role: 'MEMBER' as const, percentage: 40 },
    ];

    const transactions = [
      {
        id: 't1',
        cardId: 'c1',
        memberId: null,
        amount: 100,
        description: 'D1',
        category: 'C1',
        date: new Date(),
        createdAt: new Date(),
      },
    ];

    getTransactions.mockResolvedValue(transactions);

    const usage = await service.getMemberUsage('c1', 5, 2026, members, 'PERCENTAGE');

    expect(usage['m1']).toBe(60);
    expect(usage['m2']).toBe(40);
  });
});
