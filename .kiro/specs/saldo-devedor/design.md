# Design Document: saldo-devedor

## Overview

Este é o cérebro financeiro do DIVI. Ele agrega todos os gastos e pagamentos para calcular a posição líquida de cada membro do lar, permitindo que a convivência seja baseada em fatos e não em suposições.

### Goals

- Cálculo preciso de saldos.
- Transparência sobre a origem das dívidas.
- Registro de liquidação (acertos).

### Non-Goals

- Transferência de dinheiro real dentro do app (apenas registro).
- Saldo acumulado entre meses (P2).

## Boundary Commitments

### This Spec Owns

- Algoritmo de cálculo de Saldo Devedor.
- Registro de Acertos (Settlements).
- Visualização consolidada de Saldos.

### Out of Boundary

- Lógica de entrada de dados (contas/cartões).

### Allowed Dependencies

- `contas-do-mes`.
- `cartao-compartilhado`.
- `gestao-do-lar`.

## Architecture

### Architecture Pattern & Boundary Map

```mermaid
graph TD
    Bills[contas-do-mes] -->|Input| Aggregator[BalanceService]
    Cards[cartao-compartilhado] -->|Input| Aggregator
    Settlements[Settlement Record] -->|Input| Aggregator
    Aggregator -->|Output| Balances[Member Balances]
```

## File Structure Plan

### Directory Structure

- `src/core/services/BalanceService.ts`
- `src/core/models/Settlement.ts`
- `src/adapters/supabase/SupabaseBalanceAdapter.ts`
- `src/stores/balance-store.ts`
- `src/pages/HomePage.vue` (Dashboard de Saldos)
- `src/components/SettlementDialog.vue`

## Data Models

### Physical Model (Prisma)

```prisma
model Settlement {
  id           String   @id @default(uuid())
  householdId  String
  fromMemberId String
  toMemberId   String
  amount       Float
  createdAt    DateTime @default(now())
}
```

## Requirements Traceability

| Requirement | Summary                 | Components                       |
| ----------- | ----------------------- | -------------------------------- |
| 1.1         | Net Balance Calculation | BalanceService                   |
| 2.1         | Balance Dashboard       | HomePage, BalanceCard            |
| 3.1         | Register Settlement     | BalanceService, SettlementDialog |

## Testing Strategy

- **Unit**: Testar o `BalanceService` com uma matriz de cenários (ex: João pagou o aluguel, Maria gastou no cartão dele).
- **Integration**: Garantir que ao registrar um acerto, o saldo de ambos os membros seja atualizado.
