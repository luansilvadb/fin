# Brief: gestao-do-lar

## Problem

O DIVI é multi-tenant. Usuários precisam pertencer a um "Lar" para compartilhar despesas e saldos.

## Current State

Usuário autenticado, mas "sem lar".

## Desired Outcome

Capacidade de criar um lar, entrar em um lar via código de convite e gerenciar membros (papéis e percentuais de divisão).

## Approach

Criar entidades `Household` e `Member` e implementar o fluxo de onboarding para novos usuários.

## Scope

- **In**:
  - Fluxo de Onboarding (Criar ou Entrar).
  - Geração de código de convite único.
  - Configuração de modo de divisão (Igual ou Percentual).
  - Lista de membros no Lar.
- **Out**: Múltiplos lares por usuário (P2), remoção de membros.

## Boundary Candidates

- Gestão de Tenancy (Household_id).
- Governança de Membros.

## Out of Boundary

- Lógica de cálculo de dívidas (será em `saldo-devedor`).

## Upstream / Downstream

- **Upstream**: autenticacao
- **Downstream**: contas-do-mes, cartao-compartilhado

## Existing Spec Touchpoints

- **Extends**: none
- **Adjacent**: autenticacao
