# Implementation Plan: cartao-compartilhado

## 1. Schema e Adapters
- [ ] 1.1 Atualizar Schema Prisma com `shared_cards` e `card_transactions` (P)
  - _Requirements: 1.1, 2.2_
  - _Boundary: prisma/schema.prisma_

- [ ] 1.2 Implementar `SupabaseCardAdapter.ts`
  - CRUD de cartões e transações.
  - _Requirements: 1.1, 2.1, 3.1_
  - _Boundary: src/adapters/supabase/_

## 2. Lógica e Estado
- [ ] 2.1 Implementar `CardService.ts` (P)
  - Lógica para calcular resumo de uso por membro.
  - _Requirements: 3.2_
  - _Boundary: src/core/services/_

- [ ] 2.2 Criar a store `card-store.ts` (P)
  - Gerenciar cartões e transações em tempo real.
  - _Requirements: 4.1_
  - _Boundary: src/stores/_

## 3. Interface de Usuário (UI)
- [ ] 3.1 Criar `CardsPage.vue` e `TransactionItem.vue` (P)
  - Lista de transações com avatares dos membros atribuídos.
  - _Requirements: 3.1_
  - _Boundary: src/pages/_

- [ ] 3.2 Criar `LogTransactionDialog.vue` (P)
  - Formulário rápido para inserir gastos com seletor de atribuição.
  - _Requirements: 2.2, 2.3_
  - _Boundary: src/components/_
