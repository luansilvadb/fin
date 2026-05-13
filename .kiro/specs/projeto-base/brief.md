# Brief: projeto-base

## Problem

Necessidade de uma base técnica sólida e padronizada para sustentar a arquitetura hexagonal e as integrações com Supabase e Prisma.

## Current State

Projeto greenfield. Nenhuma linha de código escrita.

## Desired Outcome

Um ambiente de desenvolvimento pronto com Quasar v2, TypeScript, Vite, Prisma (para banco) e cliente Supabase configurado, seguindo a estrutura de diretórios hexagonal.

## Approach

Configurar o scaffold inicial e as ferramentas de infraestrutura antes de iniciar as funcionalidades de negócio.

## Scope

- **In**:
  - Scaffold Quasar (SPA/PWA).
  - Estrutura de pastas `src/core`, `src/adapters`, `src/stores`.
  - Configuração Prisma e Schema inicial.
  - Boot file do Supabase.
  - .env.example.
- **Out**: Funcionalidades de UI ou lógica de negócio específica.

## Boundary Candidates

- Infraestrutura de Banco (Prisma/Supabase).
- Arquitetura de Pastas (Hexagonal).

## Out of Boundary

- Autenticação (será tratada na spec `autenticacao`).

## Upstream / Downstream

- **Upstream**: none
- **Downstream**: autenticacao, gestao-do-lar

## Existing Spec Touchpoints

- **Extends**: none
- **Adjacent**: none

## Constraints

- Deve usar Quasar v2 e TypeScript.
