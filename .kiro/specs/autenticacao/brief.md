# Brief: autenticacao

## Problem

Usuários precisam se identificar para acessar seus dados financeiros de forma segura e persistente.

## Current State

Infraestrutura base pronta (pós projeto-base).

## Desired Outcome

Sistema de login e registro funcionando com Supabase Auth, persistência de sessão e rotas protegidas.

## Approach

Implementar o `AuthAdapter` para o Supabase e as telas de login/registro integradas com uma store Pinia.

## Scope

- **In**:
  - Registro e Login por Email/Senha.
  - Store `useAuthStore`.
  - Páginas `LoginPage.vue` e `RegisterPage.vue`.
  - Navigation Guards (proteção de rotas).
  - Logout.
- **Out**: Redefinição de senha, Google OAuth (P1).

## Boundary Candidates

- Domínio de Identidade do Usuário.
- Persistência de Sessão.

## Out of Boundary

- Perfil detalhado (além do básico para funcionamento).

## Upstream / Downstream

- **Upstream**: projeto-base
- **Downstream**: gestao-do-lar

## Existing Spec Touchpoints

- **Extends**: none
- **Adjacent**: projeto-base
