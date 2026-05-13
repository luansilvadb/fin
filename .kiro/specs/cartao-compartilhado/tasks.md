# Implementation Plan: cartao-compartilhado

## 1. Infraestrutura e Modelos

- [x] 1.1 Atualizar Schema Prisma com `credit_cards` e `card_transactions` (P)
  - Adicionar modelos CreditCard e CardTransaction com relações e RLS placeholders.
  - Executar `npx prisma generate` para atualizar os tipos.
  - _Requirements: 1.1, 2.1_
  - _Boundary: prisma/schema.prisma_

- [x] 1.2 Criar modelos de domínio e porta CardPort (P)
  - Definir interfaces `CreditCard`, `CardTransaction` e `CardPort` no core.
  - _Requirements: 1.1, 2.1_
  - _Boundary: src/core/models/, src/core/ports/_

## 2. Adapters e Persistência

- [x] 2.1 Implementar SupabaseCardAdapter (P)
  - Implementar CRUD de cartões e transações (com filtro por mês/ano).
  - Verificar persistência correta no Supabase via console ou testes.
  - _Requirements: 1.1, 2.1, 3.1_
  - _Boundary: src/adapters/supabase/supabase-card-adapter.ts_
  - _Depends: 1.1_

## 3. Lógica de Negócio (Core)

- [x] 3.1 Implementar CardService e Testes Unitários (P)
  - Lógica de `getMemberUsage` para calcular gastos individuais vs compartilhados.
  - Validar cálculos de agregação com suite de testes Vitest.
  - _Requirements: 2.3, 3.2_
  - _Boundary: src/core/services/card-service.ts_
  - _Depends: 1.2_

- [x] 3.2 Integrar gastos de cartão no BalanceService
  - Atualizar `calculateBalances` para incluir débitos/créditos de transações de cartão.
  - Garantir que o dono do cartão receba crédito e os beneficiários recebam débito.
  - _Requirements: 3.2_
  - _Boundary: src/core/services/balance-service.ts_
  - _Depends: 3.1_

## 4. Estado e Store

- [x] 4.1 Criar Pinia CardStore (P)
  - Orquestrar carregamento de cartões e registro de transações.
  - _Requirements: 1.1, 2.1_
  - _Boundary: src/stores/card-store.ts_
  - _Depends: 3.1_

## 5. Interface de Usuário (UI)

- [x] 5.1 Criar Modais CardDialog e TransactionDialog (P)
  - Componentes para cadastro de novo cartão e novos gastos.
  - _Requirements: 1.1, 1.2, 2.1, 2.2_
  - _Boundary: src/components/_

- [x] 5.2 Implementar CardsPage
  - Listagem de cartões, transações do mês e resumo de uso por membro.
  - _Requirements: 3.1, 3.2, 4.1_
  - _Boundary: src/pages/CardsPage.vue_
  - _Depends: 4.1, 5.1_

- [x] 5.3 Adicionar navegação e links
  - Incluir link para "Cartões" no layout principal ou dashboard.
  - _Requirements: 4.1_
  - _Boundary: src/layouts/MainLayout.vue_
