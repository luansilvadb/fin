# Roadmap

## Overview

DIVI será construído como um PWA mobile-first focado no mês atual. O objetivo é entregar o "core" de governança financeira doméstica em fatias verticais, começando pela base técnica e avançando para as funcionalidades de valor.

## Approach Decision

- **Chosen**: Hexagonal Architecture com Supabase (No-Backend).
- **Why**: Permite desenvolvimento rápido mantendo a lógica de negócio protegida e testável.
- **Rejected alternatives**: Backend customizado em Node.js (excesso de overhead para MVP).

## Scope

- **In**: Autenticação, Gestão de Lar, Contas do Mês, Cartão Compartilhado, Saldo Devedor.
- **Out**: Histórico de meses, comprovantes, Google OAuth, múltiplos lares.

## Constraints

- Estética "Family" (light, playful, illustrated).
- Idioma: Português (pt-BR).

## Boundary Strategy

- **Why this split**: Cada especificação foca em um domínio de negócio ou camada técnica independente, facilitando a implementação e revisão isolada.

## Specs (dependency order)

- [x] projeto-base -- Scaffold Quasar, Prisma e setup Supabase. Dependencies: none
- [x] autenticacao -- Login/Registro e perfil de usuário. Dependencies: projeto-base
- [x] gestao-do-lar -- Criação de lar e gestão de membros. Dependencies: autenticacao
- [x] contas-do-mes -- Cadastro de despesas e geração de contas. Dependencies: gestao-do-lar
- [x] cartao-compartilhado -- Registro de transações de cartão. Dependencies: gestao-do-lar
- [x] saldo-devedor -- Cálculo e painel de saldos/acertos. Dependencies: contas-do-mes, cartao-compartilhado
- [x] design-system -- Refatoração visual global da interface baseada no tema 'Family' definido em DESIGN.md. Dependencies: projeto-base
