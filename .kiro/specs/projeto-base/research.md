# Research Log: projeto-base

## Summary

Investigação inicial para o scaffold do DIVI usando Quasar, Supabase e Prisma em uma arquitetura hexagonal.

## Research Log

### Topic 1: Quasar v2 + Vite + PWA

- **Source**: Quasar Documentation
- **Findings**: O comando `npm init quasar` permite criar um projeto v2 com Vite e suporte nativo a PWA. A estrutura padrão do Quasar é compatível com a inserção de pastas customizadas (`core`, `adapters`).
- **Implications**: Usaremos o CLI do Quasar para o scaffold inicial.

### Topic 2: Supabase Boot Integration

- **Source**: Supabase Docs
- **Findings**: A melhor forma de integrar o cliente Supabase no Quasar é via "boot files" (`src/boot/`), o que garante que o cliente esteja disponível globalmente e injetado na instância do Vue se necessário.
- **Implications**: Criar `src/boot/supabase.ts`.

### Topic 3: Prisma for Supabase PostgreSQL

- **Source**: Prisma & Supabase Integration Guide
- **Findings**: Prisma pode ser usado apenas para gerenciar o schema e as migrations. O runtime usará o `supabase-js` para aproveitar o RLS e Real-time.
- **Implications**: Prisma será instalado como `devDependencies`.

## Architecture Patterns

- **Hexagonal Architecture**: Isolamento do core via ports.
- **No-Backend (BaaS)**: Uso direto do Supabase via client-side adapters.

## Design Decisions

- **D1**: Estrutura `src/core`, `src/adapters`, `src/stores`.
- **D2**: Uso de `.env` para credenciais do Supabase.

## Risks

- **Drift entre Prisma e Supabase**: Mitigado pela regra de que mudanças no schema só ocorrem via Prisma.
