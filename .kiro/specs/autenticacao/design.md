# Design Document: autenticacao

## Overview
Esta especificação define o sistema de identidade do DIVI, permitindo que usuários criem contas, façam login e mantenham sessões seguras usando os serviços do Supabase Auth.

### Goals
- Registro e login funcional.
- Proteção de rotas do app.
- Gerenciamento de estado de sessão reativo.

### Non-Goals
- Recuperação de senha via email (P1).
- Login social / OAuth (P1).

## Boundary Commitments

### This Spec Owns
- Lógica de autenticação (signUp, signIn, signOut).
- Portas e Adapters de Autenticação.
- Store de Autenticação (`useAuthStore`).
- Telas de Login e Registro.
- Navigation Guards de segurança.

### Out of Boundary
- Criação de lares (spec `gestao-do-lar`).
- Edição de perfil avançada.

### Allowed Dependencies
- `projeto-base` (Supabase Client).
- Supabase Auth.

## Architecture

### Architecture Pattern & Boundary Map
```mermaid
graph LR
    UI[Pages/Login] --> Store[AuthStore]
    Store --> Service[AuthService]
    Service --> Port[AuthPort]
    Adapter[SupabaseAuthAdapter] --> Port
```

### Technology Stack
| Layer | Choice |
|-------|--------|
| Logic | Supabase Auth |
| State | Pinia Store |
| UI | Quasar Components |

## File Structure Plan

### Directory Structure
- `src/core/ports/AuthPort.ts`
- `src/core/services/AuthService.ts`
- `src/adapters/supabase/SupabaseAuthAdapter.ts`
- `src/stores/auth-store.ts`
- `src/pages/LoginPage.vue`
- `src/pages/RegisterPage.vue`

## Components and Interfaces

### Core Logic

#### AuthPort (Interface)
```typescript
interface AuthPort {
  signUp(email: string, pass: string): Promise<User>;
  signIn(email: string, pass: string): Promise<User>;
  signOut(): Promise<void>;
  getSession(): Promise<Session | null>;
}
```

### State Management

#### AuthStore (Pinia)
- **State**: `user`, `loading`, `error`.
- **Actions**: `login`, `register`, `logout`, `initSession`.

## Requirements Traceability

| Requirement | Summary | Components |
|-------------|---------|------------|
| 1.1 | Email Registration | AuthService, RegisterPage |
| 2.1 | Login Credentials | AuthService, LoginPage |
| 2.2 | Persistent Session | AuthStore + Supabase |
| 3.1 | Route Protection | Vue Router Guards |

## Testing Strategy
- **Unit**: Mockar `AuthPort` para testar `AuthService`.
- **E2E**: Fluxo completo de Registro -> Login -> Dashboard.
