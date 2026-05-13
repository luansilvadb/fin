import type { User } from 'src/core/models/user';

export interface AuthPort {
  signUp(email: string, pass: string): Promise<User>;
  signIn(email: string, pass: string): Promise<User>;
  signOut(): Promise<void>;
  getSession(): Promise<User | null>;
}
