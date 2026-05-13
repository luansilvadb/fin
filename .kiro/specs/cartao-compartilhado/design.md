# Design Document: cartao-compartilhado

## Overview

Este módulo permite o rastreamento de gastos realizados em cartões de crédito pessoais que são usados para despesas da casa. Ele resolve o problema de opacidade sobre "quem gastou o quê" no cartão de outra pessoa, garantindo que o valor seja corretamente atribuído ao beneficiário no acerto final.

### Goals

- Registro centralizado de cartões e seus respectivos donos.
- Lançamento de transações com atribuição individual ou compartilhada.
- Resumo de gastos por membro para cada cartão.
- Integração transparente com o cálculo de saldo devedor.

### Non-Goals

- Integração bancária automática (Open Banking) - P2.
- Gestão de limites de crédito.
- Pagamento de faturas (gerenciado como despesa recorrente no módulo `contas-do-mes`).

## Boundary Commitments

### This Spec Owns

- Ciclo de vida de `CreditCard` e `CardTransaction`.
- Lógica de atribuição de gastos (quem se beneficiou da compra).
- Visualização de extrato mensal de cartões.

### Out of Boundary

- Registro de desembolso para pagamento da fatura (Módulo `contas-do-mes`).
- Cálculo final de saldo (Módulo `saldo-devedor`), embora forneça os dados necessários.

### Allowed Dependencies

- `gestao-do-lar` (contexto de membros e lar).

## Architecture

### Architecture Pattern & Boundary Map

```mermaid
graph TD
    UI[CardsPage] --> Store[CardStore]
    Store --> Service[CardService]
    Service --> Port[CardPort]
    Port --> Adapter[SupabaseCardAdapter]

    Balance[BalanceService] -->|Consumes| Service
```

## File Structure Plan

### Directory Structure

- `src/core/models/credit-card.ts` - Modelo do cartão.
- `src/core/models/card-transaction.ts` - Modelo da transação.
- `src/core/ports/card-port.ts` - Interface de persistência.
- `src/core/services/card-service.ts` - Lógica de negócio e agregação.
- `src/adapters/supabase/supabase-card-adapter.ts` - Implementação Supabase.
- `src/stores/card-store.ts` - Estado global dos cartões.
- `src/pages/CardsPage.vue` - Interface principal de gestão.
- `src/components/TransactionDialog.vue` - Modal de cadastro de transação.
- `src/components/CardDialog.vue` - Modal de cadastro de cartão.

### Modified Files

- `prisma/schema.prisma` - Adição das tabelas `CreditCard` e `CardTransaction`.
- `src/core/services/balance-service.ts` - Integração para ler gastos de cartão no cálculo de saldo.
- `src/stores/balance-store.ts` - Instanciação do novo adapter/serviço.

## Data Models

### Physical Model (Prisma)

```prisma
model CreditCard {
  id           String            @id @default(uuid())
  householdId  String            @map("household_id")
  holderId     String            @map("holder_id") // Member.id
  name         String
  transactions CardTransaction[]

  @@map("credit_cards")
}

model CardTransaction {
  id           String      @id @default(uuid())
  cardId       String      @map("card_id")
  memberId     String?     @map("member_id") // Beneficiário (null = household)
  amount       Float
  description  String
  category     String
  date         DateTime
  createdAt    DateTime    @default(now()) @map("created_at")

  card         CreditCard  @relation(fields: [cardId], references: [id])

  @@map("card_transactions")
}
```

## Components and Interfaces

### Core Layer

#### CardService

| Field        | Detail                          |
| ------------ | ------------------------------- |
| Intent       | Orquestrar transações e cartões |
| Requirements | 1.1, 2.1, 3.2                   |

**Service Interface**

```typescript
interface CardService {
  getCards(householdId: string): Promise<CreditCard[]>;
  getTransactions(householdId: string, month: number, year: number): Promise<CardTransaction[]>;
  registerTransaction(
    transaction: Omit<CardTransaction, 'id' | 'createdAt'>,
  ): Promise<CardTransaction>;
  getMemberUsage(cardId: string, month: number, year: number): Promise<Record<string, number>>;
}
```

## Requirements Traceability

| Requirement | Summary          | Components                               |
| ----------- | ---------------- | ---------------------------------------- |
| 1.1         | Register cards   | CardsPage, CardDialog                    |
| 1.2         | Identify owner   | CreditCard Model, CardDialog             |
| 2.1         | Log transactions | TransactionDialog, CardService           |
| 2.2         | Capture details  | CardTransaction Model, TransactionDialog |
| 2.3         | Default shared   | CardService, TransactionDialog           |
| 3.1         | Monthly list     | CardsPage                                |
| 3.2         | Usage summary    | CardService, CardsPage                   |

## Testing Strategy

- **Unit Tests**:
  - `CardService.getMemberUsage`: Validar se a soma por membro está correta, incluindo a divisão proporcional das transações compartilhadas.
  - `BalanceService` (atualização): Validar se o gasto no cartão de terceiros aumenta a responsabilidade de um membro e o crédito de outro.
- **UI Tests**:
  - Fluxo de criação de transação com seleção de beneficiário.
  - Alternância de filtros por cartão na `CardsPage`.
