# Implementation Plan: contas-do-mes

## 1. Schema e Adapters

- [x] 1.1 Atualizar Schema Prisma com `recurring_expenses` e `monthly_bills` (P)
  - _Requirements: 1.1, 2.1_
  - _Boundary: prisma/schema.prisma_

- [x] 1.2 Implementar `SupabaseBillAdapter.ts`
  - CRUD completo para despesas e contas.
  - _Requirements: 1.1, 2.2, 3.1_
  - _Boundary: src/adapters/supabase/_

## 2. Lógica e Estado

- [x] 2.1 Implementar `BillService.ts` com lógica de geração (P)
  - Garantir que as contas do mês atual existam ao carregar o dashboard.
  - _Requirements: 2.1_
  - _Boundary: src/core/services/_

- [x] 2.2 Criar a store `bill-store.ts` (P)
  - Gerenciar a lista de contas e ações de pagamento.
  - _Requirements: 4.1_
  - _Boundary: src/stores/_

## 3. Interface de Usuário (UI)

- [x] 3.1 Criar `BillsPage.vue` e `BillCard.vue` (P)
  - Visualização em lista com badges de status (Paga, Pendente, Atrasada).
  - _Requirements: 2.2, 4.1_
  - _Boundary: src/pages/_

- [x] 3.2 Criar Modais de CRUD e Pagamento (P)
  - `PaymentDialog.vue` para registrar quem pagou e o valor real.
  - _Requirements: 2.3, 3.1_
  - _Boundary: src/components/_
