import type { SupabaseClient } from '@supabase/supabase-js';
import type { AuthPort } from 'src/core/ports/auth-port';
import type { User } from 'src/core/models/user';
import { AuthError } from 'src/core/models/auth-error';
import type { AuthErrorCode } from 'src/core/models/auth-error';

export class SupabaseAuthAdapter implements AuthPort {
  constructor(private client: SupabaseClient) {}

  async signUp(email: string, pass: string): Promise<User> {
    const { data, error } = await this.client.auth.signUp({
      email,
      password: pass,
    });

    if (error) throw this.mapError(error);
    if (!data.user || !data.user.email) {
      throw new AuthError('UNKNOWN_ERROR', 'Falha ao criar usuário');
    }

    return {
      id: data.user.id,
      email: data.user.email,
    };
  }

  async signIn(email: string, pass: string): Promise<User> {
    const { data, error } = await this.client.auth.signInWithPassword({
      email,
      password: pass,
    });

    if (error) throw this.mapError(error);
    if (!data.user || !data.user.email) {
      throw new AuthError('UNKNOWN_ERROR', 'Falha ao realizar login');
    }

    return {
      id: data.user.id,
      email: data.user.email,
    };
  }

  async signOut(): Promise<void> {
    const { error } = await this.client.auth.signOut();
    if (error) throw this.mapError(error);
  }

  async getSession(): Promise<User | null> {
    const { data, error } = await this.client.auth.getSession();
    if (error) throw this.mapError(error);

    const user = data.session?.user;
    if (!user || !user.email) return null;

    return {
      id: user.id,
      email: user.email,
    };
  }

  private mapError(error: unknown): AuthError {
    let code: AuthErrorCode = 'UNKNOWN_ERROR';
    const err = error as Record<string, unknown>;

    const message =
      err.message && typeof err.message === 'string'
        ? err.message
        : 'Erro de autenticação desconhecido';

    if (err.status === 400 || err.code === 'invalid_credentials') {
      code = 'INVALID_CREDENTIALS';
    } else if (message.includes('network')) {
      code = 'NETWORK_ERROR';
    }

    return new AuthError(code, message);
  }
}
