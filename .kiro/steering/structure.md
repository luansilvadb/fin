# Project Structure

## Organization Philosophy

**Feature-First + Hexagonal Layers**: O projeto é organizado por camadas arquiteturais, mas mantendo a separação de responsabilidades dentro de cada camada.

## Directory Patterns

### Core (Domain)

**Location**: `src/core/`  
**Purpose**: Modelos de dados, portas (interfaces) e serviços de lógica pura.  
**Example**: `src/core/services/BalanceService.ts`

### Adapters (Infrastructure)

**Location**: `src/adapters/`  
**Purpose**: Implementação das portas para serviços externos.  
**Example**: `src/adapters/supabase/SupabaseAuthAdapter.ts`

### UI (View)

**Location**: `src/pages/`, `src/components/`, `src/layouts/`  
**Purpose**: Componentes Vue e layouts Quasar.

### State (Stores)

**Location**: `src/stores/`  
**Purpose**: Pinia stores que orquestram a comunicação entre UI e Core.

## Naming Conventions

- **Files**: kebab-case (ex: `login-page.vue`, `balance-service.ts`)
- **Components**: PascalCase (ex: `BalanceCard.vue`)
- **Functions**: camelCase (ex: `calculateDebt()`)

## Import Organization

```typescript
import { BalanceService } from 'src/core/services/BalanceService';
import { useAuthStore } from 'src/stores/auth-store';
```

**Path Aliases**:

- `src/`: Raiz do código fonte (configurado no Quasar/TS)

## Code Organization Principles

- **Unidirectional Flow**: UI -> Store -> Service -> Adapter.
- **Dependency Rule**: O `core` não pode importar nada de `adapters` ou `ui`. As dependências devem apontar para dentro.
- **Business Logic belongs in Services**: Evitar lógica complexa dentro de stores ou componentes.

---

_Estrutura desenhada para escalabilidade e manutenção desacoplada._
