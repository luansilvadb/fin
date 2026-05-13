import { defineStore } from 'pinia';
import { supabase } from 'src/boot/supabase';
import { SupabaseAuthAdapter } from 'src/adapters/supabase/supabase-auth-adapter';
import { AuthService } from 'src/core/services/auth-service';
import type { User } from 'src/core/models/user';
import { AuthError } from 'src/core/models/auth-error';

const adapter = new SupabaseAuthAdapter(supabase);
const authService = new AuthService(adapter);

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    loading: false,
    error: null as AuthError | null,
    initialized: false,
  }),

  getters: {
    isAuthenticated: (state) => !!state.user,
  },

  actions: {
    async login(email: string, pass: string) {
      this.loading = true;
      this.error = null;
      try {
        this.user = await authService.login(email, pass);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        this.error = err instanceof AuthError ? err : new AuthError('UNKNOWN_ERROR', errorMsg);
        throw this.error;
      } finally {
        this.loading = false;
      }
    },

    async register(email: string, pass: string) {
      this.loading = true;
      this.error = null;
      try {
        this.user = await authService.register(email, pass);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        this.error = err instanceof AuthError ? err : new AuthError('UNKNOWN_ERROR', errorMsg);
        throw this.error;
      } finally {
        this.loading = false;
      }
    },

    async logout() {
      this.loading = true;
      try {
        await authService.logout();
        this.user = null;
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        this.error = err instanceof AuthError ? err : new AuthError('UNKNOWN_ERROR', errorMsg);
      } finally {
        this.loading = false;
      }
    },

    async initSession() {
      if (this.initialized) return;
      this.loading = true;
      try {
        this.user = await authService.getCurrentUser();
      } catch (_err) {
        this.user = null;
      } finally {
        this.loading = false;
        this.initialized = true;
      }
    },
  },
});
