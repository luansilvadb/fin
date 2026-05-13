import type { AuthPort } from 'src/core/ports/auth-port';
import type { User } from 'src/core/models/user';

export class AuthService {
  constructor(private authPort: AuthPort) {}

  async register(email: string, pass: string): Promise<User> {
    return this.authPort.signUp(email, pass);
  }

  async login(email: string, pass: string): Promise<User> {
    return this.authPort.signIn(email, pass);
  }

  async logout(): Promise<void> {
    return this.authPort.signOut();
  }

  async getCurrentUser(): Promise<User | null> {
    return this.authPort.getSession();
  }
}
