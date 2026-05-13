# Design Document: projeto-base

## Overview

Este projeto-base estabelece o alicerce técnico do DIVI, configurando o framework UI (Quasar), a camada de dados (Supabase/Prisma) e a organização de pastas seguindo a Arquitetura Hexagonal.

### Goals

- Inicializar o ambiente de desenvolvimento.
- Garantir a separação de responsabilidades (Hexagonal).
- Configurar a conectividade com o backend Supabase.

### Non-Goals

- Implementar telas de negócio (apenas layouts/scaffolding).
- Configurar CI/CD avançado (apenas o necessário para dev local).

## Boundary Commitments

### This Spec Owns

- Configuração do Quasar e Vite.
- Estrutura de pastas raiz e camadas hexagonal.
- Configuração do Prisma (Schema e Migrations).
- Boot do cliente Supabase.

### Out of Boundary

- Lógica de Autenticação (spec `autenticacao`).
- Definição de tabelas específicas de negócio (serão adicionadas conforme a necessidade das outras specs).

### Allowed Dependencies

- Quasar Framework.
- Supabase-js.
- Prisma.

## Architecture

### Architecture Pattern & Boundary Map

```mermaid
graph TD
    UI[Quasar Components] --> Stores[Pinia Stores]
    Stores --> Services[Core Services]
    Services --> Ports[Core Ports]
    Adapters[Supabase Adapters] --> Ports
    Supabase[(Supabase DB)] <--> Adapters
```

### Technology Stack

| Layer    | Choice / Version  | Role in Feature    | Notes       |
| -------- | ----------------- | ------------------ | ----------- |
| Frontend | Quasar v2 / Vue 3 | Framework UI & PWA | Vite engine |
| Backend  | Supabase          | BaaS (Auth/DB)     | PostgreSQL  |
| Database | Prisma            | Schema & Type Gen  | Dev-only    |
| State    | Pinia             | Global State       |             |

## File Structure Plan

### Directory Structure

```
src/
├── core/                # Camada de Domínio (Lógica Pura)
│   ├── models/          # Entidades de negócio
│   ├── ports/           # Interfaces dos Adapters
│   └── services/        # Serviços de domínio
├── adapters/            # Camada de Infraestrutura
│   └── supabase/        # Implementações Supabase
├── stores/              # Gerenciamento de Estado (Pinia)
├── pages/               # Views Quasar
├── components/          # Componentes Reutilizáveis
├── boot/                # Quasar Boot Files
│   └── supabase.ts      # Inicialização do Cliente
└── layouts/             # Layouts de App
```

## Requirements Traceability

| Requirement | Summary           | Components    | Interfaces |
| ----------- | ----------------- | ------------- | ---------- |
| 1.1         | Quasar Initialize | Quasar CLI    | -          |
| 1.2         | PWA Support       | Quasar Config | -          |
| 2.1         | Hexagonal Folders | FS Structure  | -          |
| 3.1         | Prisma Setup      | Prisma Schema | -          |
| 3.3         | Supabase Client   | Supabase Boot | -          |

## Components and Interfaces

### Infrastructure

#### Supabase Client Boot

- **Intent**: Inicializar o singleton do `supabase-js` para uso em todo o app.
- **Requirements**: 3.3
- **File**: `src/boot/supabase.ts`

## Data Models

### Initial Prisma Schema

```prisma
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}
```

## Testing Strategy

- **Unit Tests**: Verificar se as pastas `core` e `adapters` estão isoladas (sem importações circulares).
- **Integration**: Validar se o cliente Supabase inicializa corretamente com variáveis de ambiente inválidas (deve falhar graciosamente).
