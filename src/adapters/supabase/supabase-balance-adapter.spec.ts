import { describe, it, expect, vi } from 'vitest';
import { SupabaseBalanceAdapter } from './supabase-balance-adapter';

import type { SupabaseClient } from '@supabase/supabase-js';

describe('SupabaseBalanceAdapter', () => {
  const from = vi.fn();
  const insert = vi.fn();
  const select = vi.fn();
  const single = vi.fn();
  const eq = vi.fn();
  const order = vi.fn();
  const del = vi.fn();

  const mockSupabase = {
    from,
    insert,
    select,
    single,
    eq,
    order,
    delete: del,
  } as unknown as SupabaseClient;

  // Setup fluid interface
  from.mockReturnValue(mockSupabase);
  insert.mockReturnValue(mockSupabase);
  select.mockReturnValue(mockSupabase);
  single.mockReturnValue(mockSupabase);
  eq.mockReturnValue(mockSupabase);
  order.mockReturnValue(mockSupabase);
  del.mockReturnValue(mockSupabase);

  const adapter = new SupabaseBalanceAdapter(mockSupabase);

  it('should register a settlement correctly', async () => {
    const settlementData = {
      householdId: 'h1',
      fromMemberId: 'm1',
      toMemberId: 'm2',
      amount: 100,
    };

    const mockResponse = {
      id: 's1',
      household_id: 'h1',
      from_member_id: 'm1',
      to_member_id: 'm2',
      amount: 100,
      created_at: new Date().toISOString(),
    };

    single.mockResolvedValueOnce({ data: mockResponse, error: null });

    const result = await adapter.registerSettlement(settlementData);

    expect(from).toHaveBeenCalledWith('settlements');
    expect(insert).toHaveBeenCalledWith({
      household_id: 'h1',
      from_member_id: 'm1',
      to_member_id: 'm2',
      amount: 100,
    });
    expect(result.id).toBe('s1');
    expect(result.amount).toBe(100);
  });

  it('should fetch settlements for a household', async () => {
    const mockData = [
      {
        id: 's1',
        household_id: 'h1',
        from_member_id: 'm1',
        to_member_id: 'm2',
        amount: 50,
        created_at: new Date().toISOString(),
      },
    ];

    order.mockResolvedValueOnce({ data: mockData, error: null });

    const result = await adapter.getSettlements('h1');

    expect(from).toHaveBeenCalledWith('settlements');
    expect(eq).toHaveBeenCalledWith('household_id', 'h1');
    expect(result).toHaveLength(1);
    expect(result[0]!.id).toBe('s1');
  });

  it('should throw error when registration fails', async () => {
    single.mockResolvedValueOnce({ data: null, error: { message: 'DB Error' } });

    await expect(adapter.registerSettlement({} as never)).rejects.toThrow(
      'Error registering settlement: DB Error',
    );
  });
});
