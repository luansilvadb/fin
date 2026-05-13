/* eslint-disable @typescript-eslint/unbound-method */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BalanceService } from './balance-service';
import type { BalancePort } from '../ports/balance-port';
import type { BillPort } from '../ports/bill-port';
import type { HouseholdPort } from '../ports/household-port';
import type { CardPort } from '../ports/card-port';

describe('BalanceService', () => {
  let service: BalanceService;
  const mockBalancePort: BalancePort = {
    registerSettlement: vi.fn(),
    getSettlements: vi.fn(),
    deleteSettlement: vi.fn(),
  };
  const mockBillPort: BillPort = {
    getRecurringExpenses: vi.fn(),
    createRecurringExpense: vi.fn(),
    updateRecurringExpense: vi.fn(),
    archiveRecurringExpense: vi.fn(),
    getMonthlyBills: vi.fn(),
    createMonthlyBill: vi.fn(),
    updateMonthlyBill: vi.fn(),
    registerPayment: vi.fn(),
  };
  const mockHouseholdPort: HouseholdPort = {
    create: vi.fn(),
    joinByCode: vi.fn(),
    getMembers: vi.fn(),
    getInviteCode: vi.fn(),
    getHouseholdByUserId: vi.fn(),
    getById: vi.fn(),
  };
  const mockCardPort: CardPort = {
    getCards: vi.fn(),
    createCard: vi.fn(),
    getTransactions: vi.fn(),
    createTransaction: vi.fn(),
    deleteTransaction: vi.fn(),
    deleteCard: vi.fn(),
  };

  beforeEach(() => {
    service = new BalanceService(mockBalancePort, mockBillPort, mockHouseholdPort, mockCardPort);
    vi.clearAllMocks();
  });

  it('should calculate balances correctly for EQUAL split mode', async () => {
    const household = {
      id: 'h1',
      name: 'Lar',
      inviteCode: 'ABC',
      splitMode: 'EQUAL' as const,
    };
    const members = [
      { id: 'm1', userId: 'User1', householdId: 'h1', role: 'ADMIN' as const },
      { id: 'm2', userId: 'User2', householdId: 'h1', role: 'MEMBER' as const },
    ];
    const bills = [
      {
        id: 'b1',
        expenseId: 'e1',
        month: 5,
        year: 2026,
        actualVal: 100,
        status: 'PAID' as const,
        paidBy: 'm1',
      },
      {
        id: 'b2',
        expenseId: 'e2',
        month: 5,
        year: 2026,
        actualVal: 200,
        status: 'PENDING' as const,
      },
    ];
    const settlements = [
      {
        id: 's1',
        householdId: 'h1',
        fromMemberId: 'm2',
        toMemberId: 'm1',
        amount: 30,
        createdAt: new Date(),
      },
    ];

    vi.mocked(mockHouseholdPort.getById).mockResolvedValue(household);
    vi.mocked(mockHouseholdPort.getMembers).mockResolvedValue(members);
    vi.mocked(mockBillPort.getMonthlyBills).mockResolvedValue(bills);
    vi.mocked(mockBalancePort.getSettlements).mockResolvedValue(settlements);
    vi.mocked(mockCardPort.getCards).mockResolvedValue([]);
    vi.mocked(mockCardPort.getTransactions).mockResolvedValue([]);

    const results = await service.calculateBalances(
      'h1',
      new Date().getMonth() + 1,
      new Date().getFullYear(),
    );

    const m1 = results.find((r) => r.memberId === 'm1')!;
    const m2 = results.find((r) => r.memberId === 'm2')!;

    expect(m1.netBalance).toBe(80);
    expect(m2.netBalance).toBe(120);
  });

  it('should calculate balances correctly including card transactions', async () => {
    const household = {
      id: 'h1',
      name: 'Lar',
      inviteCode: 'ABC',
      splitMode: 'EQUAL' as const,
    };
    const members = [
      { id: 'm1', userId: 'User1', householdId: 'h1', role: 'ADMIN' as const },
      { id: 'm2', userId: 'User2', householdId: 'h1', role: 'MEMBER' as const },
    ];
    const cards = [{ id: 'c1', name: 'Card M1', holderId: 'm1', householdId: 'h1' }];
    const cardTransactions = [
      // M2 gastou 100 no cartão do M1
      {
        id: 't1',
        cardId: 'c1',
        memberId: 'm2',
        amount: 100,
        description: 'Mock Transaction',
        category: 'Mock Category',
        date: new Date(),
        createdAt: new Date(),
      },
    ];

    vi.mocked(mockHouseholdPort.getById).mockResolvedValue(household);
    vi.mocked(mockHouseholdPort.getMembers).mockResolvedValue(members);
    vi.mocked(mockBillPort.getMonthlyBills).mockResolvedValue([]);
    vi.mocked(mockBalancePort.getSettlements).mockResolvedValue([]);
    vi.mocked(mockCardPort.getCards).mockResolvedValue(cards);
    vi.mocked(mockCardPort.getTransactions).mockResolvedValue(cardTransactions);

    const results = await service.calculateBalances(
      'h1',
      new Date().getMonth() + 1,
      new Date().getFullYear(),
    );

    const m1 = results.find((r) => r.memberId === 'm1')!;
    const m2 = results.find((r) => r.memberId === 'm2')!;

    // M1: Resp: 0, Paid: 100 (gastos no seu cartão). Net: -100 (Crédito de 100)
    expect(m1.netBalance).toBe(-100);
    expect(m1.breakdown.cardPayments).toBe(100);

    // M2: Resp: 100 (gastou no cartão do outro), Paid: 0. Net: 100 (Deve 100)
    expect(m2.netBalance).toBe(100);
    expect(m2.breakdown.cardTransactions).toBe(100);
  });

  it('should calculate balances correctly for PERCENTAGE split mode', async () => {
    const household = {
      id: 'h1',
      name: 'Lar',
      inviteCode: 'ABC',
      splitMode: 'PERCENTAGE' as const,
    };
    const members = [
      {
        id: 'm1',
        userId: 'User1',
        householdId: 'h1',
        role: 'ADMIN' as const,
        percentage: 60,
      },
      {
        id: 'm2',
        userId: 'User2',
        householdId: 'h1',
        role: 'MEMBER' as const,
        percentage: 40,
      },
    ];
    const bills = [
      {
        id: 'b1',
        expenseId: 'e1',
        month: 5,
        year: 2026,
        actualVal: 100,
        status: 'PAID' as const,
        paidBy: 'm1',
      },
    ];

    vi.mocked(mockHouseholdPort.getById).mockResolvedValue(household);
    vi.mocked(mockHouseholdPort.getMembers).mockResolvedValue(members);
    vi.mocked(mockBillPort.getMonthlyBills).mockResolvedValue(bills);
    vi.mocked(mockBalancePort.getSettlements).mockResolvedValue([]);
    vi.mocked(mockCardPort.getCards).mockResolvedValue([]);
    vi.mocked(mockCardPort.getTransactions).mockResolvedValue([]);

    const results = await service.calculateBalances(
      'h1',
      new Date().getMonth() + 1,
      new Date().getFullYear(),
    );

    const m1 = results.find((r) => r.memberId === 'm1')!;
    const m2 = results.find((r) => r.memberId === 'm2')!;

    expect(m1.netBalance).toBe(-40);
    expect(m2.netBalance).toBe(40);
  });
});
