import { setActivePinia, createPinia } from 'pinia';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useHouseholdStore } from './household-store';

// Mock boot
vi.mock('src/boot/supabase', () => ({
  supabase: {},
}));

// Mock service
const { mockCreate, mockJoin, mockGetMembers, mockGetByUserId } = vi.hoisted(() => ({
  mockCreate: vi.fn(),
  mockJoin: vi.fn(),
  mockGetMembers: vi.fn(),
  mockGetByUserId: vi.fn(),
}));

vi.mock('src/adapters/supabase/supabase-household-adapter', () => ({
  SupabaseHouseholdAdapter: function () {
    return {};
  },
}));

vi.mock('src/core/services/household-service', () => ({
  HouseholdService: vi.fn().mockImplementation(function () {
    return {
      createHousehold: mockCreate,
      joinByCode: mockJoin,
      getMembers: mockGetMembers,
      getHouseholdByUserId: mockGetByUserId,
    };
  }),
}));


describe('HouseholdStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  it('should load household and members', async () => {
    const store = useHouseholdStore();
    const household = { id: 'h1', name: 'Lar', inviteCode: 'ABC', splitMode: 'EQUAL' };
    const members = [{ id: 'm1', userId: 'u1', householdId: 'h1', role: 'ADMIN' }];

    mockGetByUserId.mockResolvedValueOnce(household);
    mockGetMembers.mockResolvedValueOnce(members);

    await store.loadHousehold('u1');

    expect(store.currentHousehold).toEqual(household);
    expect(store.members).toEqual(members);
    expect(mockGetByUserId).toHaveBeenCalledWith('u1');
    expect(mockGetMembers).toHaveBeenCalledWith('h1');
  });

  it('should handle creation error', async () => {
    const store = useHouseholdStore();
    mockCreate.mockRejectedValueOnce(new Error('Failed'));

    await expect(store.createHousehold('Lar', 'u1', 'EQUAL')).rejects.toThrow('Failed');
    expect(store.error).toBe('Failed');
  });
});
