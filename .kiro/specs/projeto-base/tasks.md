# Implementation Plan: projeto-base

## 1. Scaffold e Estrutura Inicial

- [x] 1.1 Inicializar o projeto Quasar v2 com Vite e PWA (P)
  - Executar `npm init quasar` e selecionar: Quasar v2, Vue 3, Vite, TypeScript, PWA, Pinia, ESLint + Prettier.
  - O projeto deve compilar e abrir no browser via `npx quasar dev`.
  - _Requirements: 1.1, 1.2, 1.3_
  - _Boundary: ProjectRoot_

- [x] 1.2 Criar diretórios da Arquitetura Hexagonal (P)
  - Criar pastas: `src/core/models`, `src/core/ports`, `src/core/services`, `src/adapters/supabase`, `src/stores`.
  - Pastas devem estar vazias ou conter apenas arquivos `.gitkeep`.
  - _Requirements: 2.1_
  - _Boundary: src/_

## 2. Infraestrutura de Dados e Backend

- [x] 2.1 Configurar Prisma para gerenciamento de Schema (P)
  - Instalar `prisma` como dev dependency.
  - Inicializar com `npx prisma init` e configurar `prisma/schema.prisma` para PostgreSQL.
  - _Requirements: 3.1_
  - _Boundary: prisma/_

- [x] 2.2 Configurar Cliente Supabase e Boot File
  - Instalar `@supabase/supabase-js`.
  - Criar `src/boot/supabase.ts` que inicializa o cliente usando `process.env`.
  - Adicionar o boot file ao arquivo `quasar.config.js`.
  - O console não deve apresentar erros de inicialização ao rodar o app.
  - _Requirements: 3.2, 3.3_
  - _Boundary: src/boot/supabase.ts_

- [x] 2.3 Criar arquivo de exemplo de ambiente (P)
  - Criar `.env.example` com as chaves `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
  - _Requirements: 4.1_
  - _Boundary: .env.example_
