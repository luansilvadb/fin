# Design Document: autenticacao

## Overview

**Propósito**: Esta feature entrega identificação segura e gerenciamento de sessão para os usuários do DIVI, permitindo acesso persistente a seus dados financeiros domésticos.

**Usuários**: Membros de lares compartilhados que precisam se autenticar para visualizar e gerenciar as finanças do grupo.

**Impacto**: Estabelece a camada de identidade do sistema, da qual todas as features subsequentes dependem (`gestao-do-lar`, `contas-do-mes`, `saldo-devedor`).

### Goals

- Registro e login funcional via email/senha
- Proteção de rotas com redirecionamento automático
- Gerenciamento de estado de sessão reativo e centralizado

### Non-Goals

- Recuperação de senha via email (iteração futura)
- Login social / OAuth (iteração futura)
- Edição de perfil avançada (display_name, avatar)
- Confirmação de email obrigatória (Supabase permite login imediato por padrão)

## Boundary Commitments

### This Spec Owns

- Modelo de domínio `User` (identidade mínima: `id`, `email`)
- Modelo de erro de domínio `AuthError` com códigos tipados
- Porta `AuthPort` (contrato de autenticação)
- Adapter `SupabaseAuthAdapter` (implementação da porta via Supabase Auth)
- Serviço `AuthService` (orquestração da lógica de autenticação)
- Store `useAuthStore` (estado reativo de sessão)
- Páginas de Login e Registro
- Layout `BlankLayout` para telas de autenticação
- Navigation Guards (`beforeEach`) para proteção de rotas
- Definição das rotas públicas (`/login`, `/register`) e marcação `requiresAuth`

### Out of Boundary

- Criação e gestão de lares — spec `gestao-do-lar`
- Onboarding pós-registro (redirecionamento para `/onboarding`) — spec `gestao-do-lar`
- Tabela de perfis dedicada (`profiles`) — iteração futura
- Listener `onAuthStateChange` para sincronização multi-aba — dívida técnica documentada
- Inicialização do cliente Supabase (`boot/supabase.ts`) — spec `projeto-base`

### Allowed Dependencies

- `@supabase/supabase-js` — cliente Supabase (inicializado em `boot/supabase.ts`)
- `pinia` — gerenciamento de estado
- `vue-router` — navegação e guards
- `quasar` — componentes UI (QPage, QCard, QInput, QBtn, QForm, QBanner)

### Revalidation Triggers

- Alteração na shape da interface `AuthPort` (afeta todos os adapters e serviços dependentes)
- Mudança no modelo `User` (afeta `gestao-do-lar`, `contas-do-mes`, `saldo-devedor`)
- Alteração na lógica de `initSession` (afeta navigation guards e carregamento de household)
- Mudança no fluxo de redirecionamento pós-login (afeta `gestao-do-lar`)

## Architecture

### Existing Architecture Analysis

O codebase já implementa a arquitetura hexagonal completa para autenticação:

- **Padrão estabelecido**: UI → Store → Service → Port ← Adapter
- **Convenções respeitadas**: kebab-case para arquivos, PascalCase para componentes
- **Dependency Rule**: Core (`ports`, `models`, `services`) não importa de `adapters` ou `ui`
- **Dívida técnica**: `onAuthStateChange` não integrado — sessão depende de `getSession()` manual

### Architecture Pattern & Boundary Map

```mermaid
graph LR
    subgraph UI
        LP[login-page]
        RP[register-page]
    end
    subgraph State
        AS[AuthStore]
    end
    subgraph Core
        SVC[AuthService]
        PORT[AuthPort]
    end
    subgraph Adapters
        SA[SupabaseAuthAdapter]
    end
    subgraph External
        SB[Supabase Auth]
    end
    subgraph Routing
        RG[Navigation Guard]
    end

    LP --> AS
    RP --> AS
    RG --> AS
    AS --> SVC
    SVC --> PORT
    SA -.implements.-> PORT
    SA --> SB
```

**Direção de dependências**: `Models → Ports → Services → Store → UI/Router`. Cada camada importa apenas da camada à sua esquerda.

### Technology Stack

| Camada       | Escolha                  | Papel na Feature                    |
| ------------ | ------------------------ | ----------------------------------- |
| Frontend     | Quasar v2 (Vue 3 + Vite) | Componentes UI, formulários, layout |
| Estado       | Pinia                    | Store reativa de sessão             |
| Auth Backend | Supabase Auth            | Registro, login, sessão JWT         |
| Roteamento   | Vue Router               | Guards de proteção de rotas         |

## File Structure Plan

### Directory Structure

```
src/
├── core/
│   ├── models/
│   │   ├── user.ts              # Modelo de domínio User {id, email}
│   │   └── auth-error.ts        # AuthError com códigos tipados
│   ├── ports/
│   │   └── auth-port.ts         # Interface AuthPort
│   └── services/
│       └── auth-service.ts      # Orquestração de autenticação
├── adapters/
│   └── supabase/
│       ├── supabase-auth-adapter.ts       # Implementação AuthPort via Supabase
│       └── supabase-auth-adapter.spec.ts  # Testes do adapter
├── stores/
│   ├── auth-store.ts            # Pinia store de autenticação
│   └── auth-store.spec.ts       # Testes da store
├── pages/
│   ├── login-page.vue           # Página de login
│   └── register-page.vue        # Página de registro
├── layouts/
│   └── BlankLayout.vue          # Layout sem header para auth pages
└── router/
    ├── routes.ts                # Definição de rotas (requiresAuth)
    └── index.ts                 # Navigation guard beforeEach
```

### Modified Files

Nenhum arquivo novo precisa ser criado — todos os artefatos já existem. Eventuais melhorias (cobertura de testes, DRY CSS) são incrementais sobre os arquivos listados.

## System Flows

### Fluxo de Autenticação

```mermaid
sequenceDiagram
    participant U as Usuário
    participant LP as LoginPage
    participant AS as AuthStore
    participant SVC as AuthService
    participant SA as SupabaseAuthAdapter
    participant SB as Supabase Auth

    U->>LP: Submete email + senha
    LP->>AS: login(email, pass)
    AS->>SVC: login(email, pass)
    SVC->>SA: signIn(email, pass)
    SA->>SB: signInWithPassword
    SB-->>SA: User data ou Error
    SA-->>SVC: User ou AuthError
    SVC-->>AS: User ou AuthError
    AS-->>LP: Atualiza estado
    LP->>LP: Redireciona para /
```

### Fluxo de Proteção de Rotas

```mermaid
flowchart TD
    A[Navegação para rota] --> B{Guard: initialized?}
    B -- Não --> C[initSession via getSession]
    C --> D{requiresAuth?}
    B -- Sim --> D
    D -- Sim --> E{isAuthenticated?}
    D -- Não --> F{É /login ou /register?}
    E -- Não --> G[Redirect /login]
    E -- Sim --> H[Permitir acesso]
    F -- Sim e autenticado --> I[Redirect /]
    F -- Não ou não autenticado --> H
```

## Requirements Traceability

| Requisito | Resumo                | Componentes                                                            | Interfaces              | Fluxos                     |
| --------- | --------------------- | ---------------------------------------------------------------------- | ----------------------- | -------------------------- |
| 1.1       | Registro email/senha  | `register-page.vue`, `AuthStore`, `AuthService`, `SupabaseAuthAdapter` | `AuthPort.signUp()`     | Fluxo de Autenticação      |
| 1.2       | Perfil automático     | `SupabaseAuthAdapter.signUp()` retorna `User`                          | `User { id, email }`    | —                          |
| 2.1       | Login com credenciais | `login-page.vue`, `AuthStore`, `AuthService`, `SupabaseAuthAdapter`    | `AuthPort.signIn()`     | Fluxo de Autenticação      |
| 2.2       | Sessão persistente    | `AuthStore.initSession()`, `SupabaseAuthAdapter.getSession()`          | `AuthPort.getSession()` | Fluxo de Proteção de Rotas |
| 2.3       | Logout                | `AuthStore.logout()`, `SupabaseAuthAdapter.signOut()`                  | `AuthPort.signOut()`    | —                          |
| 3.1       | Proteção de rotas     | `router/index.ts` guard, `routes.ts` meta                              | `requiresAuth` meta     | Fluxo de Proteção de Rotas |
| 3.2       | Redirect para login   | `router/index.ts` guard                                                | —                       | Fluxo de Proteção de Rotas |
| 4.1       | Estado centralizado   | `AuthStore` (user, loading, error, initialized)                        | `useAuthStore()`        | —                          |

## Components and Interfaces

| Componente            | Camada        | Intenção                               | Requisitos         | Dependências                                  | Contratos |
| --------------------- | ------------- | -------------------------------------- | ------------------ | --------------------------------------------- | --------- |
| `User`                | Core/Models   | Modelo de identidade de domínio        | 1.2, 4.1           | —                                             | —         |
| `AuthError`           | Core/Models   | Erros de domínio tipados               | 4.1                | —                                             | —         |
| `AuthPort`            | Core/Ports    | Contrato de autenticação               | 1.1, 2.1, 2.2, 2.3 | `User` (P0)                                   | Service   |
| `AuthService`         | Core/Services | Orquestração de operações de auth      | 1.1, 2.1, 2.2, 2.3 | `AuthPort` (P0)                               | Service   |
| `SupabaseAuthAdapter` | Adapters      | Implementação do AuthPort via Supabase | 1.1, 2.1, 2.2, 2.3 | `@supabase/supabase-js` (P0), `AuthPort` (P0) | Service   |
| `AuthStore`           | State         | Estado reativo de sessão e ações       | 4.1                | `AuthService` (P0), `Pinia` (P0)              | State     |
| `login-page`          | UI            | Formulário de login                    | 2.1                | `AuthStore` (P0), `Quasar` (P1)               | —         |
| `register-page`       | UI            | Formulário de registro                 | 1.1                | `AuthStore` (P0), `Quasar` (P1)               | —         |
| Navigation Guard      | Routing       | Proteção de rotas                      | 3.1, 3.2           | `AuthStore` (P0), `Vue Router` (P0)           | —         |

### Core / Models

#### User

| Campo      | Detalhe                                                   |
| ---------- | --------------------------------------------------------- |
| Intenção   | Representação mínima de identidade do usuário autenticado |
| Requisitos | 1.2, 4.1                                                  |

```typescript
export interface User {
  id: string;
  email: string;
}
```

#### AuthError

| Campo      | Detalhe                                                                |
| ---------- | ---------------------------------------------------------------------- |
| Intenção   | Erro de domínio com código tipado para tratamento determinístico na UI |
| Requisitos | 4.1                                                                    |

```typescript
export type AuthErrorCode = 'INVALID_CREDENTIALS' | 'NETWORK_ERROR' | 'UNKNOWN_ERROR';

export class AuthError extends Error {
  constructor(
    public code: AuthErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'AuthError';
  }
}
```

### Core / Ports

#### AuthPort

| Campo      | Detalhe                                                                        |
| ---------- | ------------------------------------------------------------------------------ |
| Intenção   | Contrato abstrato de autenticação — isola o core de detalhes de infraestrutura |
| Requisitos | 1.1, 2.1, 2.2, 2.3                                                             |

**Contracts**: Service [x]

##### Service Interface

```typescript
import type { User } from 'src/core/models/user';

export interface AuthPort {
  signUp(email: string, pass: string): Promise<User>;
  signIn(email: string, pass: string): Promise<User>;
  signOut(): Promise<void>;
  getSession(): Promise<User | null>;
}
```

- **Precondições**: `email` deve ser não-vazio e formato válido; `pass` deve ter ≥6 caracteres
- **Pós-condições**: `signUp`/`signIn` retornam `User` com `id` e `email` populados ou lançam `AuthError`
- **Invariantes**: `getSession()` nunca lança — retorna `null` se não há sessão

### Core / Services

#### AuthService

| Campo      | Detalhe                                                                            |
| ---------- | ---------------------------------------------------------------------------------- |
| Intenção   | Camada de orquestração entre a store e o port — mantém a dependency rule hexagonal |
| Requisitos | 1.1, 2.1, 2.2, 2.3                                                                 |

**Contracts**: Service [x]

**Dependências**:

- Inbound: `AuthStore` — consome os métodos de autenticação (P0)
- Outbound: `AuthPort` — delega operações de auth (P0)

##### Service Interface

```typescript
export class AuthService {
  constructor(private authPort: AuthPort) {}

  async register(email: string, pass: string): Promise<User>;
  async login(email: string, pass: string): Promise<User>;
  async logout(): Promise<void>;
  async getCurrentUser(): Promise<User | null>;
}
```

**Implementation Notes**:

- Delegação pura para o `AuthPort` — sem lógica de negócio adicional no MVP
- Justificada pela steering constraint de hexagonal architecture (facilita troca de adapter)

### Adapters / Supabase

#### SupabaseAuthAdapter

| Campo      | Detalhe                                                                                 |
| ---------- | --------------------------------------------------------------------------------------- |
| Intenção   | Traduz chamadas `AuthPort` para a API do Supabase Auth, mapeando erros para `AuthError` |
| Requisitos | 1.1, 2.1, 2.2, 2.3                                                                      |

**Contracts**: Service [x]

**Dependências**:

- Outbound: `@supabase/supabase-js` — cliente Supabase Auth (P0)
- Inbound: implementa `AuthPort` (P0)

**Implementation Notes**:

- Mapeamento de erros: `status === 400` ou `code === 'invalid_credentials'` → `INVALID_CREDENTIALS`; mensagem contém "network" → `NETWORK_ERROR`; fallback → `UNKNOWN_ERROR`
- `getSession()` usa `client.auth.getSession()` que lê JWT do localStorage (persistência nativa do Supabase)
- Risco: sem `onAuthStateChange`, token expirado pode causar estado stale (mitigação: `initSession` no guard)

### State / Stores

#### AuthStore

| Campo      | Detalhe                                                                       |
| ---------- | ----------------------------------------------------------------------------- |
| Intenção   | Estado reativo centralizado de sessão, com ações de auth e tratamento de erro |
| Requisitos | 4.1                                                                           |

**Contracts**: State [x]

##### State Management

```typescript
// State
{
  user: User | null;
  loading: boolean;
  error: AuthError | null;
  initialized: boolean;
}

// Getters
{
  isAuthenticated: boolean; // !!state.user
}

// Actions
{
  login(email: string, pass: string): Promise<void>;
  register(email: string, pass: string): Promise<void>;
  logout(): Promise<void>;
  initSession(): Promise<void>; // Idempotente via flag `initialized`
}
```

- **Persistência**: Sessão gerenciada pelo Supabase JWT no localStorage; store rehydratada via `initSession()`
- **Concorrência**: `initSession` é idempotente (flag `initialized` evita chamadas duplicadas)
- **Error handling**: Erros são capturados, wrapped em `AuthError` e expostos via `state.error`

### UI / Pages

#### login-page

| Campo      | Detalhe                                                                |
| ---------- | ---------------------------------------------------------------------- |
| Intenção   | Formulário de login com design glassmorphism e feedback de erro inline |
| Requisitos | 2.1                                                                    |

**Implementation Notes**: Componente presentacional. Formulário com `QInput` (email, senha) + `QBtn` submit. Usa `AuthStore.login()`. Redireciona para `/` no sucesso. Banner de erro com mensagem mapeada de `AuthErrorCode`.

#### register-page

| Campo      | Detalhe                                                                 |
| ---------- | ----------------------------------------------------------------------- |
| Intenção   | Formulário de cadastro com confirmação de senha e validação client-side |
| Requisitos | 1.1                                                                     |

**Implementation Notes**: Segue mesmo padrão visual do `login-page`. Adiciona campo de confirmação de senha com validação. Usa `AuthStore.register()`. Redireciona para `/` no sucesso.

### Routing

#### Navigation Guard

| Campo      | Detalhe                                                                           |
| ---------- | --------------------------------------------------------------------------------- |
| Intenção   | Protege rotas marcadas com `requiresAuth` e redireciona usuários não autenticados |
| Requisitos | 3.1, 3.2                                                                          |

**Implementation Notes**:

- `beforeEach` global no Vue Router
- Inicializa sessão (`initSession()`) no primeiro acesso se não inicializada
- Rotas com `meta.requiresAuth === true` → verificam `isAuthenticated`
- Usuários autenticados acessando `/login` ou `/register` → redirect para `/`

## Data Models

### Domain Model

```mermaid
classDiagram
    class User {
        +string id
        +string email
    }
    class AuthError {
        +AuthErrorCode code
        +string message
    }
    class AuthErrorCode {
        <<enumeration>>
        INVALID_CREDENTIALS
        NETWORK_ERROR
        UNKNOWN_ERROR
    }
    AuthError --> AuthErrorCode
```

- **User**: Entidade de identidade mínima. `id` é o UUID gerado pelo Supabase Auth. Sem agregação — é um value object referenciado por outras features.
- **AuthError**: Error class com código discriminado para tratamento determinístico na UI.

### Physical Data Model

Esta feature não introduz tabelas próprias. Utiliza a tabela nativa `auth.users` do Supabase, gerenciada pelo Supabase Auth. O modelo `User { id, email }` é derivado da resposta do SDK.

## Error Handling

### Error Strategy

Erros de autenticação são capturados no `SupabaseAuthAdapter`, mapeados para `AuthError` com código tipado, propagados pela stack e exibidos na UI com mensagens localizadas.

### Error Categories and Responses

| Categoria                 | Código                | Trigger                                              | Resposta UI                            |
| ------------------------- | --------------------- | ---------------------------------------------------- | -------------------------------------- |
| **Credenciais Inválidas** | `INVALID_CREDENTIALS` | `status === 400` ou `code === 'invalid_credentials'` | "Email ou senha incorretos."           |
| **Erro de Rede**          | `NETWORK_ERROR`       | Mensagem contém "network"                            | Mensagem original do erro              |
| **Erro Desconhecido**     | `UNKNOWN_ERROR`       | Fallback para qualquer outro erro                    | "Ocorreu um erro ao entrar/cadastrar." |

### Monitoring

- Erros são expostos via `AuthStore.error` para a UI
- Sem logging estruturado no MVP — monitoria via console do Supabase Dashboard

## Testing Strategy

### Unit Tests (Core/Store)

- **AuthService.register**: Verifica delegação para `AuthPort.signUp` e retorno correto de `User`
- **AuthService.login**: Verifica delegação para `AuthPort.signIn` e propagação de `AuthError`
- **AuthStore.login sucesso**: Verifica atualização de `state.user` e reset de `loading`/`error`
- **AuthStore.login falha**: Verifica `state.error` populado com `AuthError` e `user` permanece `null`
- **AuthStore.register**: Verifica atualização de `state.user` no sucesso
- **AuthStore.logout**: Verifica `state.user` resetado para `null`
- **AuthStore.initSession**: Verifica idempotência (flag `initialized`) e recuperação de sessão

### Integration Tests (Adapter)

- **SupabaseAuthAdapter.signIn sucesso**: Mock do Supabase retorna user → adapter retorna `User`
- **SupabaseAuthAdapter.signIn erro 400**: Mock do Supabase retorna erro → adapter lança `AuthError('INVALID_CREDENTIALS')`
- **SupabaseAuthAdapter.signUp**: Mock do Supabase retorna user → adapter retorna `User`
- **SupabaseAuthAdapter.signOut**: Mock do Supabase → adapter resolve sem erro
- **SupabaseAuthAdapter.getSession null**: Mock sem sessão → adapter retorna `null`
- **SupabaseAuthAdapter.getSession válida**: Mock com sessão → adapter retorna `User`

### E2E Critical Paths

- **Registro completo**: Acessa `/register` → preenche formulário → submete → redireciona para `/`
- **Login completo**: Acessa `/login` → preenche credenciais válidas → submete → redireciona para `/`
- **Proteção de rota**: Acessa `/` sem autenticação → redireciona para `/login`
- **Login inválido**: Acessa `/login` → credenciais inválidas → mensagem de erro exibida

## Security Considerations

- **Armazenamento de credenciais**: Supabase Auth gerencia hashing (bcrypt) server-side; o app não armazena senhas
- **JWT Management**: Token armazenado no localStorage pelo `supabase-js`; refresh automático pelo SDK
- **Input Validation**: Validação client-side nos formulários (email formato, senha ≥6 chars); validação server-side pelo Supabase Auth
- **RLS Integration**: O `user.id` do JWT é usado automaticamente nas policies RLS do banco, garantindo multi-tenancy via `household_id`
