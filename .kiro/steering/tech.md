# Technology Stack

## Architecture

**Hexagonal Architecture (Ports & Adapters)**: Separação clara entre a lógica de negócio (core), a interface (UI) e os serviços externos (Supabase). Isso permite testabilidade e facilidade de substituição de infraestrutura.

## Core Technologies

- **Language**: TypeScript (Strict Mode)
- **Framework**: Quasar v2 (Vue 3 Composition API + Vite)
- **Backend-as-a-Service**: Supabase (Auth, PostgreSQL, RLS, Real-time)
- **Database Schema**: Prisma (Dev-only para migrations e type generation)

## Key Libraries

- **Pinia**: Gerenciamento de estado global.
- **Vue Router**: Navegação SPA.
- **Supabase-js**: Cliente para interação com o backend.

## Development Standards

### Type Safety

- Uso obrigatório de interfaces/types para todos os modelos de domínio.
- Proibido o uso de `any` sem justificativa crítica.

### Code Quality

- **Lints**: ESLint + Prettier seguindo as regras padrão do Quasar.
- **Naming**: PascalCase para componentes, camelCase para funções e variáveis.

### Testing

- **Vitest**: Testes unitários para lógica de negócio no `core/`.

## Development Environment

### Required Tools

- Node.js 18+
- Supabase CLI (para desenvolvimento local de funções e RLS)

### Common Commands

```bash
# Instalar dependências
npm install

# Dev server (Quasar)
npx quasar dev

# Build PWA
npx quasar build -m pwa

# Prisma Generate (Types)
npx prisma generate
```

## Key Technical Decisions

- **D1: Supabase RLS**: Multi-tenancy garantido no banco de dados via `household_id`.
- **D2: Mobile-First PWA**: Prioridade para experiência em smartphone sem o overhead de app nativo.
- **D3: Foco no Mês Atual**: O sistema opera sem histórico ou acumulado no MVP para reduzir complexidade e acelerar o time-to-market.

---

_Stack focada em produtividade (Supabase) e robustez (Hexagonal + TS)._
