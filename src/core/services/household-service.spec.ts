/* eslint-disable @typescript-eslint/unbound-method */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HouseholdService } from './household-service';
import type { HouseholdPort } from '../ports/household-port';

describe('HouseholdService', () => {
  let service: HouseholdService;
  let mockAdapter: HouseholdPort;

  beforeEach(() => {
    mockAdapter = {
      create: vi.fn(),
      joinByCode: vi.fn(),
      getMembers: vi.fn(),
      getInviteCode: vi.fn(),
      getHouseholdByUserId: vi.fn(),
      getById: vi.fn(),
    };
    service = new HouseholdService(mockAdapter);
  });

  it('should create a household', async () => {
    const mockHousehold = { id: '1', name: 'Lar', inviteCode: 'ABC', splitMode: 'EQUAL' as const };
    vi.mocked(mockAdapter.create).mockResolvedValue(mockHousehold);

    const result = await service.createHousehold('Lar', 'u1', 'EQUAL');
    expect(result).toEqual(mockHousehold);
    expect(mockAdapter.create).toHaveBeenCalledWith('Lar', 'u1', 'EQUAL');
  });

  it('should throw error if name is empty', async () => {
    await expect(service.createHousehold('', 'u1', 'EQUAL')).rejects.toThrow(
      'Household name cannot be empty',
    );
  });

  it('should join by code', async () => {
    const mockHousehold = { id: '1', name: 'Lar', inviteCode: 'ABC', splitMode: 'EQUAL' as const };
    vi.mocked(mockAdapter.joinByCode).mockResolvedValue(mockHousehold);

    const result = await service.joinByCode('ABC', 'u2');
    expect(result).toEqual(mockHousehold);
  });
});
