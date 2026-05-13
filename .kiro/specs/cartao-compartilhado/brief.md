# Brief: cartao-compartilhado

## Problem

O uso de cartões de crédito pessoais para despesas da casa gera confusão sobre quem gastou quanto e dificulta o acerto final.

## Current State

Lar configurado.

## Desired Outcome

Registro transparente de cada transação feita em cartões compartilhados, atribuindo o gasto ao membro correto.

## Approach

Criar a entidade `SharedCard` e um fluxo rápido de log de transações.

## Scope

- **In**:
  - Cadastro de cartões de crédito.
  - Registro de transações (Valor, Descrição, Categoria, Membro).
  - Resumo de uso por membro no mês.
- **Out**: Limites de cartão (P1), edição de transações (P2).

## Boundary Candidates

- Rastreio de gastos variáveis.
- Atribuição de responsabilidade por transação.

## Out of Boundary

- Cálculo de quanto pagar no fechamento (será em `saldo-devedor`).

## Upstream / Downstream

- **Upstream**: gestao-do-lar
- **Downstream**: saldo-devedor

## Existing Spec Touchpoints

- **Extends**: none
- **Adjacent**: contas-do-mes
