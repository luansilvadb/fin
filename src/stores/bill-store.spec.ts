// Mock boot before any imports
vi.mock('src/boot/supabase', () => ({
  supabase: {},
}));

const {
  mockSync,
  mockGetRecurring,
  mockCreateRecurring,
  mockArchive,
  mockUpdateValue,
  mockRegisterPayment,
} = vi.hoisted(() => ({
  mockSync: vi.fn(),
  mockGetRecurring: vi.fn(),
  mockCreateRecurring: vi.fn(),
  mockArchive: vi.fn(),
  mockUpdateValue: vi.fn(),
  mockRegisterPayment: vi.fn(),
}));

vi.mock('src/adapters/supabase/supabase-bill-adapter', () => ({
  SupabaseBillAdapter: function () {
    return {};
  },
}));

vi.mock('src/core/services/bill-service', () => ({
  BillService: vi.fn().mockImplementation(function () {
    return {
      syncAndGetBills: mockSync,
      getRecurringExpenses: mockGetRecurring,
      createRecurringExpense: mockCreateRecurring,
      archiveRecurringExpense: mockArchive,
      updateBillValue: mockUpdateValue,
      registerPayment: mockRegisterPayment,
    };
  }),
}));

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useBillStore } from './bill-store';

describe('BillStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  it('should load monthly bills', async () => {
    const store = useBillStore();
    const mockBills = [
      { id: 'b1', expenseId: 'e1', month: 5, year: 2026, actualVal: 100, status: 'PENDING' },
    ];

    mockSync.mockResolvedValue(mockBills);

    await store.loadMonthlyBills('h1', 5, 2026);

    expect(store.monthlyBills).toEqual(mockBills);
    expect(store.loading).toBe(false);
  });

  it('should handle errors when loading bills', async () => {
    const store = useBillStore();
    mockSync.mockRejectedValue(new Error('Fetch failed'));

    await store.loadMonthlyBills('h1', 5, 2026);

    expect(store.error).toBe('Fetch failed');
    expect(store.loading).toBe(false);
  });
});
