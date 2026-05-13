# Implementation Plan: autenticacao

## 1. Core e Adapters

- [x] 1.1 Definir modelo de domínio de identidade e contrato de autenticação
  - Criar interface `User { id, email }` como modelo de identidade mínimo.
  - Criar classe `AuthError` com códigos tipados (`INVALID_CREDENTIALS`, `NETWORK_ERROR`, `UNKNOWN_ERROR`).
  - Definir interface `AuthPort` com métodos `signUp`, `signIn`, `signOut`, `getSession`.
  - Os tipos estão definidos e importáveis por qualquer camada do core.
  - _Requirements: 1.2, 2.1, 2.3, 4.1_

- [x] 1.2 Implementar adapter Supabase para autenticação
  - Implementar `SupabaseAuthAdapter` conectando ao cliente Supabase do `boot/supabase.ts`.
  - Mapear erros do Supabase Auth para códigos de `AuthError` de forma determinística.
  - `getSession()` recupera sessão do JWT armazenado pelo Supabase.
  - O adapter responde corretamente a credenciais válidas, inválidas e ausência de sessão.
  - _Requirements: 1.1, 2.1, 2.2, 2.3_

## 2. Serviço e Gerenciamento de Estado

- [x] 2.1 Implementar serviço de autenticação e store reativa
  - Criar `AuthService` delegando operações para `AuthPort` (register, login, logout, getCurrentUser).
  - Criar `AuthStore` com estado reativo (`user`, `loading`, `error`, `initialized`).
  - Implementar getter `isAuthenticated` derivado do estado.
  - Implementar `initSession()` idempotente para recuperação de sessão no carregamento.
  - A store expõe estado reativo acessível por qualquer componente Vue.
  - _Requirements: 4.1, 2.2_

## 3. Interface de Usuário

- [x] 3.1 (P) Criar página de login com feedback de erro
  - Formulário com campos de email e senha, validação client-side e botão de submit.
  - Exibir mensagem de erro localizada baseada no código do `AuthError`.
  - Redirecionar para `/` no sucesso do login.
  - Design glassmorphism com gradiente escuro e animações de hover.
  - A página renderiza dentro do `BlankLayout` e permite login funcional.
  - _Requirements: 2.1_
  - _Boundary: login-page_

- [x] 3.2 (P) Criar página de registro com confirmação de senha
  - Formulário com email, senha e confirmação de senha com validação de match.
  - Validação de comprimento mínimo de senha (≥6 caracteres).
  - Redirecionar para `/` no sucesso do registro.
  - A página renderiza dentro do `BlankLayout` e permite registro funcional.
  - _Requirements: 1.1, 1.2_
  - _Boundary: register-page_

- [x] 3.3 Configurar proteção de rotas e redirecionamento
  - Marcar rotas protegidas com `meta: { requiresAuth: true }`.
  - Implementar guard `beforeEach` que inicializa sessão e verifica autenticação.
  - Redirecionar para `/login` quando usuário não autenticado acessa rota protegida.
  - Redirecionar para `/` quando usuário autenticado acessa `/login` ou `/register`.
  - Navegação para rotas protegidas sem sessão resulta em redirect para `/login`.
  - _Requirements: 3.1, 3.2_

## 4. Cobertura de Testes

- [x] 4.1 (P) Expandir testes do adapter Supabase
  - Adicionar teste para `signUp` com sucesso (retorna `User` correto).
  - Adicionar teste para `signOut` sem erro.
  - Adicionar teste para `getSession` com sessão válida (retorna `User`).
  - Adicionar teste para `mapError` com mensagem contendo "network" (retorna `NETWORK_ERROR`).
  - Todos os métodos do `AuthPort` possuem pelo menos um teste de sucesso e um de falha.
  - _Requirements: 1.1, 2.1, 2.2, 2.3_
  - _Boundary: SupabaseAuthAdapter_

- [x] 4.2 (P) Expandir testes da store de autenticação
  - Adicionar teste para `register` com sucesso (atualiza `state.user`).
  - Adicionar teste para `register` com falha (popula `state.error`).
  - Adicionar teste para `logout` (reseta `state.user` para `null`).
  - Adicionar teste para `initSession` idempotente (segunda chamada não re-executa).
  - Adicionar teste para `initSession` com sessão existente (popula `state.user`).
  - A store possui cobertura completa para todas as ações e estados de erro.
  - _Requirements: 4.1, 2.2, 2.3_
  - _Boundary: AuthStore_
