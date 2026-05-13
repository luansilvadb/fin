# Design Document: cartao-compartilhado

## Overview
Este módulo permite o rastreio de gastos variáveis realizados em cartões de crédito pessoais que são usados para despesas domésticas. Ele garante que o titular do cartão saiba exatamente quanto deve ser reembolsado.

### Goals
- Registro rápido de transações.
- Atribuição clara de quem gastou o quê.
- Resumo de uso por cartão.

### Non-Goals
- Conciliação bancária automática (P1).
- Gestão de limites de crédito (P1).
- Edição de transações (P2).

## Boundary Commitments

### This Spec Owns
- Cadastro de Cartões.
- Registro de Transações de Cartão.
- Atribuição de gastos a Membros ou ao Lar.

### Out of Boundary
- Lógica de contas fixas (spec `contas-do-mes`).
- Liquidação de dívidas (spec `saldo-devedor`).

### Allowed Dependencies
- `gestao-do-lar` (membros).

## Architecture

### Architecture Pattern & Boundary Map
```mermaid
graph LR
    Card[Shared Card] -->|Contains| Trans[Transaction]
    Trans -->|Attributed to| Member[Member/Household]
```

## File Structure Plan

### Directory Structure
- `src/core/models/Card.ts`
- `src/core/models/Transaction.ts`
- `src/core/services/CardService.ts`
- `src/adapters/supabase/SupabaseCardAdapter.ts`
- `src/stores/card-store.ts`
- `src/pages/CardsPage.vue`
- `src/components/LogTransactionDialog.vue`

## Data Models

### Physical Model (Prisma)
```prisma
model SharedCard {
  id           String   @id @default(uuid())
  householdId  String
  name         String
  ownerId      String   // MemberId of the holder
  transactions CardTransaction[]
}

model CardTransaction {
  id           String   @id @default(uuid())
  cardId       String
  amount       Float
  description  String
  categoryId   String
  attributedTo String   // MemberId or 'HOUSEHOLD'
  createdAt    DateTime @default(now())
}
```

## Requirements Traceability

| Requirement | Summary | Components |
|-------------|---------|------------|
| 1.1 | Card CRUD | CardService, CardsPage |
| 2.1 | Log Transaction | CardService, LogTransactionDialog |
| 3.2 | Member Usage | CardStore, MemberUsageSummary |

## Testing Strategy
- **Unit**: Validar soma de gastos por membro.
- **Integration**: Garantir que transações de um cartão não apareçam em outro lar.
