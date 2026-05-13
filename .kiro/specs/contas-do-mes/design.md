# Design Document: contas-do-mes

## Overview

Este módulo gerencia as contas fixas e recorrentes do lar, garantindo visibilidade sobre o que deve ser pago a cada mês e quem realizou o pagamento.

### Goals

- Planejamento de gastos fixos.
- Controle de status de pagamento.
- Registro de desembolso por membro.

### Non-Goals

- Upload de comprovantes (P1).
- Contas parceladas (compras únicas) (P1).

## Boundary Commitments

### This Spec Owns

- CRUD de Despesas Recorrentes.
- Lógica de geração de Contas Mensais.
- Status de pagamento de Contas Mensais.

### Out of Boundary

- Lógica de cartões de crédito (spec `cartao-compartilhado`).
- Cálculo de saldo final (spec `saldo-devedor`).

### Allowed Dependencies

- `gestao-do-lar` (household context).

## Architecture

### Architecture Pattern & Boundary Map

```mermaid
graph TD
    RE[Recurring Expense] -->|Generates| MB[Monthly Bill]
    MB -->|Has| Payment[Payment Record]
```

## File Structure Plan

### Directory Structure

- `src/core/models/Expense.ts`
- `src/core/models/Bill.ts`
- `src/core/services/BillService.ts`
- `src/adapters/supabase/SupabaseBillAdapter.ts`
- `src/stores/bill-store.ts`
- `src/pages/BillsPage.vue`
- `src/components/BillCard.vue`

## Data Models

### Physical Model (Prisma)

```prisma
model RecurringExpense {
  id           String   @id @default(uuid())
  householdId  String
  name         String
  estimatedVal Float
  dueDay       Int
  archived     Boolean  @default(false)
  bills        MonthlyBill[]
}

model MonthlyBill {
  id           String   @id @default(uuid())
  expenseId    String
  month        Int
  year         Int
  actualVal    Float
  paidBy       String?  // MemberId
  paidAt       DateTime?
  status       String   // 'PENDING' | 'PAID'
}
```

## Requirements Traceability

| Requirement | Summary          | Components                      |
| ----------- | ---------------- | ------------------------------- |
| 1.1         | Recurring CRUD   | BillService, BillsPage          |
| 2.1         | Auto-generation  | BillService (on dashboard load) |
| 3.1         | Register Payment | BillService, PaymentDialog      |

## Testing Strategy

- **Unit**: Testar gerador de contas para garantir que não duplica registros.
- **Integration**: Verificar se o status muda para 'PAID' após registro de pagamento.
