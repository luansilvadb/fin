import { describe, it, expect, vi } from 'vitest';
import { SupabaseAuthAdapter } from './supabase-auth-adapter';
import { AuthError } from 'src/core/models/auth-error';

import type { SupabaseClient } from '@supabase/supabase-js';

describe('SupabaseAuthAdapter', () => {
  const authMock = {
    signInWithPassword: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
    getSession: vi.fn(),
  };

  const mockClient = {
    auth: authMock,
  } as unknown as SupabaseClient;

  const adapter = new SupabaseAuthAdapter(mockClient);

  it('should map invalid credentials error correctly', async () => {
    authMock.signInWithPassword.mockResolvedValueOnce({
      data: { user: null },
      error: { status: 400, message: 'Invalid login credentials' },
    });

    await expect(adapter.signIn('test@test.com', 'wrong')).rejects.toThrow(
      new AuthError('INVALID_CREDENTIALS', 'Invalid login credentials'),
    );
  });

  it('should return user on successful login', async () => {
    authMock.signInWithPassword.mockResolvedValueOnce({
      data: { user: { id: '123', email: 'test@test.com' } },
      error: null,
    });

    const user = await adapter.signIn('test@test.com', 'correct');
    expect(user).toEqual({ id: '123', email: 'test@test.com' });
  });

  it('should return null if no session exists', async () => {
    authMock.getSession.mockResolvedValueOnce({
      data: { session: null },
      error: null,
    });

    const session = await adapter.getSession();
    expect(session).toBeNull();
  });

  it('should return user on successful sign up', async () => {
    authMock.signUp.mockResolvedValueOnce({
      data: { user: { id: '123', email: 'test@test.com' } },
      error: null,
    });

    const user = await adapter.signUp('test@test.com', 'password');
    expect(user).toEqual({ id: '123', email: 'test@test.com' });
  });

  it('should throw AuthError on sign up failure', async () => {
    authMock.signUp.mockResolvedValueOnce({
      data: { user: null },
      error: { message: 'User already exists' },
    });

    await expect(adapter.signUp('test@test.com', 'password')).rejects.toThrow(
      new AuthError('UNKNOWN_ERROR', 'User already exists'),
    );
  });

  it('should sign out successfully', async () => {
    authMock.signOut.mockResolvedValueOnce({ error: null });

    await expect(adapter.signOut()).resolves.not.toThrow();
    expect(authMock.signOut).toHaveBeenCalled();
  });

  it('should return user when session exists', async () => {
    authMock.getSession.mockResolvedValueOnce({
      data: {
        session: {
          user: { id: '123', email: 'test@test.com' },
        },
      },
      error: null,
    });

    const user = await adapter.getSession();
    expect(user).toEqual({ id: '123', email: 'test@test.com' });
  });

  it('should map network errors correctly', async () => {
    authMock.signInWithPassword.mockResolvedValueOnce({
      data: { user: null },
      error: { message: 'Failed to fetch (network error)' },
    });

    await expect(adapter.signIn('test@test.com', 'password')).rejects.toThrow(
      new AuthError('NETWORK_ERROR', 'Failed to fetch (network error)'),
    );
  });
});
