# Design Document: gestao-do-lar

## Overview

Este módulo gerencia a unidade fundamental do DIVI: o Lar (Household). Ele permite que famílias se agrupem sob um mesmo contexto financeiro através de convites por código.

### Goals

- Onboarding de novos usuários para um lar.
- Gestão de membros e papéis.
- Configuração de regras de divisão globais.

### Non-Goals

- Sair de um lar ou excluir membros (P1).
- Múltiplos lares simultâneos (P2).

## Boundary Commitments

### This Spec Owns

- Criação e adesão a Lares.
- Geração e validação de códigos de convite.
- Definição de papéis (Admin/Membro).
- Regras de divisão (Equal/Percentage).

### Out of Boundary

- Lógica de autenticação (spec `autenticacao`).
- Lógica de despesas.

### Allowed Dependencies

- `autenticacao`.
- Supabase RLS.

## Architecture

### Architecture Pattern & Boundary Map

```mermaid
graph TD
    User[User] -->|Belongs to| Member[Member]
    Member -->|Part of| Household[Household]
    Household -->|Defines| SplitMode[Split Mode]
```

## File Structure Plan

### Directory Structure

- `src/core/models/Household.ts`
- `src/core/models/Member.ts`
- `src/core/services/HouseholdService.ts`
- `src/adapters/supabase/SupabaseHouseholdAdapter.ts`
- `src/stores/household-store.ts`
- `src/pages/OnboardingPage.vue`
- `src/components/InviteCodeCard.vue`

## Data Models

### Physical Model (Prisma)

```prisma
model Household {
  id          String   @id @default(uuid())
  name        String
  inviteCode  String   @unique
  splitMode   String   // 'EQUAL' | 'PERCENTAGE'
  members     Member[]
}

model Member {
  id           String    @id @default(uuid())
  userId       String    @unique
  householdId  String
  role         String    // 'ADMIN' | 'MEMBER'
  percentage   Float?    // Only for 'PERCENTAGE' mode
  household    Household @relation(fields: [householdId], references: [id])
}
```

## Requirements Traceability

| Requirement | Summary          | Components                       |
| ----------- | ---------------- | -------------------------------- |
| 1.1         | Create Household | HouseholdService, OnboardingPage |
| 1.2         | Invite Code Gen  | HouseholdService                 |
| 2.1         | Join by Code     | HouseholdService, OnboardingPage |
| 3.1         | Members List     | HouseholdStore, MembersList      |

## Testing Strategy

- **Unit**: Validar lógica de geração de códigos únicos.
- **Integration**: Verificar se o RLS bloqueia acesso de um membro de outro lar.
