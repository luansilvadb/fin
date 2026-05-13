# Requirements Document

## Project Description (Input)

Necessidade de uma base técnica sólida e padronizada para sustentar a arquitetura hexagonal e as integrações com Supabase e Prisma.

## Requirements

### 1. Scaffold do Projeto

1.1 The system shall be initialized as a Quasar v2 project using Vue 3 Composition API, TypeScript, and Vite.
1.2 The system shall support PWA (Progressive Web App) mode.
1.3 The system shall include standard linting and formatting via ESLint and Prettier.

### 2. Arquitetura Hexagonal

2.1 The system shall have a directory structure organized into `src/core` (Domain), `src/adapters` (Infrastructure), and `src/stores` (State).
2.2 The system shall enforce dependency isolation where the `core` layer does not import from `adapters` or `ui`.

### 3. Persistência e Backend

3.1 The system shall include Prisma as a development-only dependency for schema management and type generation.
3.2 The system shall connect to a Supabase PostgreSQL instance via environment variables.
3.3 The system shall initialize the Supabase client through a Quasar boot file.

### 4. Configuração de Ambiente

4.1 The system shall provide a `.env.example` file containing placeholders for `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
