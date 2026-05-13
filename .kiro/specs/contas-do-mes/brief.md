# Brief: contas-do-mes

## Problem

Famílias precisam acompanhar despesas recorrentes e saber o status de cada conta mensal sem depender de anotações manuais.

## Current State

Estrutura de Lar definida.

## Desired Outcome

Um sistema onde se cadastra despesas recorrentes e o DIVI gera as "Contas do Mês" automaticamente, permitindo marcar pagamentos.

## Approach

Implementar o domínio de `MonthlyBill` e a lógica de geração baseada em `RecurringExpense`.

## Scope

- **In**:
  - CRUD de Despesas Recorrentes.
  - Geração automática de Contas Mensais.
  - Lista de contas com status (Paga/Pendente/Atrasada).
  - Registro de pagamento de contas.
- **Out**: Comprovantes de pagamento (P1).

## Boundary Candidates

- Ciclo de vida de despesas fixas.
- Auditoria de pagamentos.

## Out of Boundary

- Gastos variáveis em cartão (será em `cartao-compartilhado`).

## Upstream / Downstream

- **Upstream**: gestao-do-lar
- **Downstream**: saldo-devedor

## Existing Spec Touchpoints

- **Extends**: none
- **Adjacent**: gestao-do-lar
