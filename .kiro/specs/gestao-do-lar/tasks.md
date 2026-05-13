# Implementation Plan: gestao-do-lar

## 1. Schema e Adapters

- [x] 1.1 Atualizar Schema Prisma com `households` e `members` (P)
  - Adicionar tabelas e rodar migration.
  - _Requirements: 1.1, 3.1_
  - _Boundary: prisma/schema.prisma_

- [x] 1.2 Implementar `SupabaseHouseholdAdapter.ts`
  - Métodos: `create`, `joinByCode`, `getMembers`, `getInviteCode`.
  - _Requirements: 1.1, 2.1, 3.1_
  - _Boundary: src/adapters/supabase/_

## 2. Lógica de Negócio e Estado

- [x] 2.1 Criar a store `household-store.ts` (P)
  - Gerenciar o lar atual e a lista de membros.
  - _Requirements: 3.1_
  - _Boundary: src/stores/_

## 3. Interface de Usuário (UI)

- [ ] 3.1 Criar `OnboardingPage.vue` (P)
  - Tela com duas opções: "Criar um lar" ou "Entrar com código".
  - _Requirements: 1.1, 2.1_
  - _Boundary: src/pages/_

- [ ] 3.2 Criar `InviteCodeCard.vue` e lista de membros (P)
  - Exibir código para o admin e a lista de quem já entrou.
  - _Requirements: 3.1, 3.2, 3.3_
  - _Boundary: src/components/_

## 4. Segurança

- [ ] 4.1 Configurar RLS no Supabase para isolamento (P)
  - Garantir que um membro de um lar não possa ler dados de outro lar.
  - _Requirements: 4.1_
  - _Boundary: Supabase Policies_
