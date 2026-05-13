import { setActivePinia, createPinia } from 'pinia';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useAuthStore } from './auth-store';
import { AuthError } from 'src/core/models/auth-error';

// Mock dependência do boot
vi.mock('src/boot/supabase', () => ({
  supabase: {
    auth: {},
  },
}));

// Mock do serviço para isolar a store
const { mockLogin, mockRegister, mockLogout, mockGetCurrentUser } = vi.hoisted(() => ({
  mockLogin: vi.fn(),
  mockRegister: vi.fn(),
  mockLogout: vi.fn(),
  mockGetCurrentUser: vi.fn(),
}));

vi.mock('src/core/services/auth-service', () => {
  return {
    AuthService: vi.fn().mockImplementation(function () {
      return {
        login: mockLogin,
        register: mockRegister,
        logout: mockLogout,
        getCurrentUser: mockGetCurrentUser,
      };
    }),
  };
});

describe('AuthStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  it('should update user on successful login', async () => {
    const store = useAuthStore();
    const user = { id: '1', email: 'test@test.com' };
    mockLogin.mockResolvedValueOnce(user);

    await store.login('test@test.com', 'password');

    expect(store.user).toEqual(user);
    expect(store.loading).toBe(false);
    expect(store.error).toBeNull();
  });

  it('should set error on failed login', async () => {
    const store = useAuthStore();
    const error = new AuthError('INVALID_CREDENTIALS', 'Erro');
    mockLogin.mockRejectedValueOnce(error);

    try {
      await store.login('test@test.com', 'password');
    } catch (_e) {
      // Expected
    }

    expect(store.user).toBeNull();
    expect(store.error).toEqual(error);
  });

  it('should update user on successful registration', async () => {
    const store = useAuthStore();
    const user = { id: '1', email: 'test@test.com' };
    mockRegister.mockResolvedValueOnce(user);

    await store.register('test@test.com', 'password');

    expect(store.user).toEqual(user);
    expect(store.loading).toBe(false);
    expect(store.error).toBeNull();
  });

  it('should set error on failed registration', async () => {
    const store = useAuthStore();
    const error = new AuthError('UNKNOWN_ERROR', 'Falha ao registrar');
    mockRegister.mockRejectedValueOnce(error);

    try {
      await store.register('test@test.com', 'password');
    } catch (_e) {
      // Expected
    }

    expect(store.user).toBeNull();
    expect(store.error).toEqual(error);
  });

  it('should clear user on logout', async () => {
    const store = useAuthStore();
    store.user = { id: '1', email: 'test@test.com' };
    mockLogout.mockResolvedValueOnce(undefined);

    await store.logout();

    expect(store.user).toBeNull();
    expect(store.loading).toBe(false);
  });

  it('should initialize session correctly if user exists', async () => {
    const store = useAuthStore();
    const user = { id: '1', email: 'test@test.com' };
    mockGetCurrentUser.mockResolvedValueOnce(user);

    await store.initSession();

    expect(store.user).toEqual(user);
    expect(store.initialized).toBe(true);
  });

  it('should not call getCurrentUser again if already initialized', async () => {
    const store = useAuthStore();
    store.initialized = true;

    await store.initSession();

    expect(mockGetCurrentUser).not.toHaveBeenCalled();
  });
});
