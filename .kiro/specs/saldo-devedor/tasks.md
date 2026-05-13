# Implementation Plan: saldo-devedor

## 1. Schema e Adapters

- [x] 1.1 Atualizar Schema Prisma com `settlements` (P)
  - _Requirements: 3.1_
  - _Boundary: prisma/schema.prisma_

- [x] 1.2 Implementar `SupabaseBalanceAdapter.ts`
  - CRUD de acertos e leitura de dados agregados.
  - _Requirements: 3.1_
  - _Boundary: src/adapters/supabase/_

## 2. Lógica e Estado

- [x] 2.1 Implementar `BalanceService.ts` (P)
  - O coração do cálculo de saldo (Net Settle).
  - _Requirements: 1.1, 1.2_
  - _Boundary: src/core/services/_

- [x] 2.2 Criar a store `balance-store.ts` (P)
  - Sincronizar saldos baseados nos dados das outras stores e acertos.
  - _Requirements: 2.1_
  - _Boundary: src/stores/_

## 3. Interface de Usuário (UI)

- [x] 3.1 Criar dashboard de saldos na `HomePage.vue` (P)
  - Lista de membros com saldos em verde/vermelho.
  - _Requirements: 2.1_
  - _Boundary: src/pages/_

- [x] 3.2 Criar `SettlementDialog.vue` (P)
  - Modal para registrar pagamento de acerto entre membros.
  - _Requirements: 3.1, 3.2_
  - _Boundary: src/components/_

- [x] 3.3 Criar lista de detalhamento de saldo (Breakdown) (P)
  - Exibir como o valor final foi alcançado (Contas + Cartão - Pagamentos).
  - _Requirements: 2.2_
  - _Boundary: src/components/_
