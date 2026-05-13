# Implementation Plan: autenticacao

## 1. Core e Adapters
- [ ] 1.1 Definir a porta `AuthPort.ts` (P)
  - Criar interface com métodos `signUp`, `signIn`, `signOut`, `getSession`.
  - _Requirements: 2.1, 2.3_
  - _Boundary: src/core/ports/_

- [ ] 1.2 Implementar `SupabaseAuthAdapter.ts`
  - Integrar com o cliente Supabase configurado no `projeto-base`.
  - _Requirements: 2.1, 2.2_
  - _Boundary: src/adapters/supabase/_

## 2. Gerenciamento de Estado
- [ ] 2.1 Criar a store `auth-store.ts` (P)
  - Implementar ações para login, registro e logout.
  - Sincronizar estado inicial via `initSession`.
  - _Requirements: 4.1_
  - _Boundary: src/stores/_

## 3. Interface de Usuário (UI)
- [ ] 3.1 Criar `LoginPage.vue` (P)
  - Formulário com email e senha e tratamento de erros.
  - _Requirements: 2.1_
  - _Boundary: src/pages/_

- [ ] 3.2 Criar `RegisterPage.vue` (P)
  - Formulário de cadastro.
  - _Requirements: 1.1_
  - _Boundary: src/pages/_

- [ ] 3.3 Configurar Navigation Guards (P)
  - Proteger rotas que exigem autenticação no `src/router/routes.ts`.
  - _Requirements: 3.1, 3.2_
  - _Boundary: src/router/_
