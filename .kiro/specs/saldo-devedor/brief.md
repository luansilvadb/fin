# Brief: saldo-devedor

## Problem

A maior dor das famílias é calcular o "net settle" final: quanto eu devo para a casa após descontar o que eu já paguei.

## Current State

Contas do mês e transações de cartão sendo registradas.

## Desired Outcome

Um painel de saldos que mostra em tempo real o saldo devedor ou credor de cada membro, com possibilidade de registrar acertos (settlements).

## Approach

Implementar o `BalanceService` que agrega dados de todas as outras specs e calcula os saldos baseados na regra de divisão do lar.

## Scope

- **In**:
  - Algoritmo de cálculo de saldo (Contas + Cartão - Pagamentos - Acertos).
  - Painel de Saldos por Membro.
  - Detalhamento de como o saldo foi calculado.
  - Registro de acertos (ex: PIX enviado para o titular).
- **Out**: Saldo acumulado entre meses (P2).

## Boundary Candidates

- Consolidação de dados financeiros.
- Liquidação de dívidas internas.

## Out of Boundary

- Cadastro de dados fonte (vem de outras specs).

## Upstream / Downstream

- **Upstream**: contas-do-mes, cartao-compartilhado
- **Downstream**: none

## Existing Spec Touchpoints

- **Extends**: none
- **Adjacent**: contas-do-mes, cartao-compartilhado
