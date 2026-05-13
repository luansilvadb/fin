/* eslint-disable @typescript-eslint/unbound-method */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BillService } from './bill-service';
import type { BillPort } from '../ports/bill-port';
import type { MonthlyBill } from '../models/monthly-bill';

describe('BillService', () => {
  let service: BillService;
  let mockAdapter: BillPort;

  beforeEach(() => {
    mockAdapter = {
      getRecurringExpenses: vi.fn(),
      createRecurringExpense: vi.fn(),
      updateRecurringExpense: vi.fn(),
      archiveRecurringExpense: vi.fn(),
      getMonthlyBills: vi.fn(),
      createMonthlyBill: vi.fn(),
      updateMonthlyBill: vi.fn(),
      registerPayment: vi.fn(),
    };

    service = new BillService(mockAdapter);
  });

  it('should generate missing bills for the month', async () => {
    const recurring = [
      { id: '1', name: 'Rent', estimatedVal: 1000, dueDay: 5, archived: false, householdId: 'h1' },
      {
        id: '2',
        name: 'Internet',
        estimatedVal: 100,
        dueDay: 10,
        archived: false,
        householdId: 'h1',
      },
    ];

    const existingBills: MonthlyBill[] = [
      {
        id: 'b1',
        expenseId: '1',
        month: 5,
        year: 2026,
        actualVal: 1000,
        status: 'PENDING' as const,
      },
    ];

    vi.mocked(mockAdapter.getRecurringExpenses).mockResolvedValue(recurring);
    vi.mocked(mockAdapter.getMonthlyBills).mockResolvedValueOnce(existingBills);
    vi.mocked(mockAdapter.getMonthlyBills).mockResolvedValueOnce([
      ...existingBills,
      {
        id: 'b2',
        expenseId: '2',
        month: 5,
        year: 2026,
        actualVal: 100,
        status: 'PENDING' as const,
      },
    ]);

    const result = await service.syncAndGetBills('h1', 5, 2026);

    expect(mockAdapter.createMonthlyBill).toHaveBeenCalledWith({
      expenseId: '2',
      month: 5,
      year: 2026,
      actualVal: 100,
      status: 'PENDING',
    });
    expect(result).toHaveLength(2);
  });

  it('should not generate bills if they already exist', async () => {
    const recurring = [
      { id: '1', name: 'Rent', estimatedVal: 1000, dueDay: 5, archived: false, householdId: 'h1' },
    ];

    const existingBills: MonthlyBill[] = [
      {
        id: 'b1',
        expenseId: '1',
        month: 5,
        year: 2026,
        actualVal: 1000,
        status: 'PENDING' as const,
      },
    ];

    vi.mocked(mockAdapter.getRecurringExpenses).mockResolvedValue(recurring);
    vi.mocked(mockAdapter.getMonthlyBills).mockResolvedValue(existingBills);

    const result = await service.syncAndGetBills('h1', 5, 2026);

    expect(mockAdapter.createMonthlyBill).not.toHaveBeenCalled();
    expect(result).toHaveLength(1);
  });
});
