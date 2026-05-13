# Research Log: saldo-devedor

## Summary

Investigação sobre o algoritmo de consolidação financeira e tratamento de acertos entre membros.

## Research Log

### Topic 1: The "Net Settle" Formula

- **Source**: Business Logic Analysis
- **Findings**:
  - Gasto Individual = (Soma das parcelas de contas do mês) + (Soma de transações de cartão atribuídas pessoalmente) + (Soma de transações 'HOUSEHOLD' / número de membros).
  - Crédito = (Soma de pagamentos de contas externas realizados pelo membro).
  - Saldo = Gasto Individual - Crédito - Acertos Enviados + Acertos Recebidos.
- **Implications**: Centralizar essa lógica no `BalanceService`.

### Topic 2: Settlement Types

- **Source**: User Feedback
- **Findings**: Acertos geralmente ocorrem via PIX fora do app. O registro no app é apenas informativo para "zerar" a conta.
- **Implications**: Registrar `from_member_id`, `to_member_id` e `amount`.

## Architecture Patterns

- **Aggregator Service**: `BalanceService` consome dados de `BillService` e `CardService`.

## Design Decisions

- **D1**: O saldo é recalculado "on-the-fly" no frontend para refletir mudanças em tempo real sem persistência de snapshots de saldo (no MVP).
