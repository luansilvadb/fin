# Research Log: autenticacao

## Summary

Investigação sobre fluxos de autenticação com Supabase Auth e integração com Pinia/Vue Router.

## Research Log

### Topic 1: Supabase Auth Persistence

- **Source**: Supabase Docs
- **Findings**: `supabase-js` gerencia o token JWT no localStorage por padrão. O método `onAuthStateChange` deve ser usado para sincronizar a store Pinia com o estado de autenticação real.
- **Implications**: Usar `onAuthStateChange` no `App.vue` ou em um boot file.

### Topic 2: Navigation Guards

- **Source**: Vue Router Docs
- **Findings**: Guards `beforeEach` podem verificar o estado da store Pinia para decidir se redirecionam para `/login`.
- **Implications**: Implementar lógica de redirecionamento global.

## Architecture Patterns

- **Auth Port**: Interface genérica para métodos de autenticação (signIn, signUp).
- **Supabase Adapter**: Implementação do Port usando `supabase-js`.

## Design Decisions

- **D1**: Guardar perfil básico do usuário (email, id) na store Pinia.
- **D2**: Redirecionar para `/onboarding` após o primeiro registro (se não tiver lar).

---

# Análise de Gap: autenticacao

_Data: 2026-05-12_

## 1. Resumo Executivo

A feature de **autenticação** está **substancialmente implementada**. Todas as 6 tarefas no plano de implementação estão marcadas como `[x]` (concluídas). A análise de gap identifica lacunas pontuais de qualidade e robustez — não de funcionalidade ausente.

**Pontos-chave:**

- ✅ Todos os requisitos (1.1, 2.1–2.3, 3.1–3.2, 4.1) possuem implementação correspondente no codebase
- ⚠️ `onAuthStateChange` não está sendo utilizado (Research Topic 1 não aplicado)
- ⚠️ Cobertura de testes é parcial — cenários de registro, logout e getSession não testados na store
- ⚠️ Perfil de usuário (`1.2 - user profile`) é implícito, sem criação explícita no banco

## 2. Mapa Requisito → Implementação Existente

| Requisito | Descrição                        | Artefatos Existentes                                                              | Status          | Gap                                                                                                                                                                                       |
| --------- | -------------------------------- | --------------------------------------------------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1.1**   | Registro email/senha             | `register-page.vue`, `AuthService.register()`, `SupabaseAuthAdapter.signUp()`     | ✅ Implementado | —                                                                                                                                                                                         |
| **1.2**   | Perfil criado automaticamente    | `User { id, email }` retornado do Supabase                                        | ⚠️ Implícito    | Sem tabela `profiles` dedicada; depende do `auth.users` nativo do Supabase. Para o MVP é suficiente, mas pode ser limitante quando o produto precisar de display_name, avatar, etc.       |
| **2.1**   | Login com credenciais            | `login-page.vue`, `AuthService.login()`, `SupabaseAuthAdapter.signIn()`           | ✅ Implementado | —                                                                                                                                                                                         |
| **2.2**   | Sessão persistente entre reloads | `AuthStore.initSession()` → `getSession()`                                        | ⚠️ Parcial      | Funciona via `getSession()` no router guard, mas não usa `onAuthStateChange` para reatividade. Se o token expirar durante uma sessão ativa, o estado da store pode ficar dessincronizado. |
| **2.3**   | Logout                           | `AuthStore.logout()`, `SupabaseAuthAdapter.signOut()`                             | ✅ Implementado | Logout não redireciona para `/login` automaticamente; depende do componente chamador.                                                                                                     |
| **3.1**   | Proteção de rotas                | `router/routes.ts` com `meta: { requiresAuth: true }`, guard em `router/index.ts` | ✅ Implementado | —                                                                                                                                                                                         |
| **3.2**   | Redirect para login              | `Router.beforeEach` redireciona para `/login`                                     | ✅ Implementado | —                                                                                                                                                                                         |
| **4.1**   | Estado centralizado              | `AuthStore` com `user`, `loading`, `error`, `initialized`                         | ✅ Implementado | —                                                                                                                                                                                         |

## 3. Investigação do Estado Atual

### 3.1. Arquivos e Camadas

| Camada           | Arquivo                                          | Linhas | Observações                                 |
| ---------------- | ------------------------------------------------ | ------ | ------------------------------------------- |
| **Domain Model** | `src/core/models/user.ts`                        | 5      | Interface mínima `{ id, email }`            |
| **Domain Model** | `src/core/models/auth-error.ts`                  | 12     | Error class com 3 códigos tipados           |
| **Port**         | `src/core/ports/auth-port.ts`                    | 9      | Interface com 4 métodos                     |
| **Service**      | `src/core/services/auth-service.ts`              | 23     | Delegação pura para o port (thin service)   |
| **Adapter**      | `src/adapters/supabase/supabase-auth-adapter.ts` | 79     | Implementação completa com error mapping    |
| **Store**        | `src/stores/auth-store.ts`                       | 79     | Pinia store com actions e error handling    |
| **UI**           | `src/pages/login-page.vue`                       | 150    | Glassmorphism design, validação client-side |
| **UI**           | `src/pages/register-page.vue`                    | 171    | Confirmação de senha, design premium        |
| **Layout**       | `src/layouts/BlankLayout.vue`                    | 12     | Layout sem header/drawer para auth pages    |
| **Routing**      | `src/router/routes.ts`                           | 42     | Rotas públicas e protegidas definidas       |
| **Routing**      | `src/router/index.ts`                            | 57     | Navigation guard com initSession            |
| **Boot**         | `src/boot/supabase.ts`                           | 12     | Cliente Supabase inicializado               |

### 3.2. Cobertura de Testes

| Arquivo de Teste                            | Cenários Cobertos                            | Cenários Faltando                                                  |
| ------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------ |
| `auth-store.spec.ts` (67 linhas)            | Login sucesso, login falha                   | Registro, logout, initSession, sessão expirada                     |
| `supabase-auth-adapter.spec.ts` (52 linhas) | signIn erro, signIn sucesso, getSession null | signUp, signOut, getSession com sessão válida, mapError edge cases |

### 3.3. Convenções Extraídas

- **Naming**: Arquivos em kebab-case (`auth-store.ts`, `login-page.vue`) ✅
- **Hexagonal**: `UI → Store → Service → Port ← Adapter` respeitado ✅
- **Dependency Rule**: Core não importa adapters ✅
- **Error Handling**: `AuthError` typed com codes mapeados ✅
- **Estado**: Pinia Options API (não Composition API) ✅

## 4. Gaps Identificados

### Gap G1: `onAuthStateChange` não implementado

- **Impacto**: Médio
- **Descrição**: O Research Topic 1 recomendou usar `onAuthStateChange` para sincronizar a store, mas a implementação atual depende exclusivamente de `getSession()` chamado manualmente. Isso significa que se o token expirar ou o usuário fizer logout em outra aba, o estado local ficará stale.
- **Tag**: ⚠️ Constraint (decisão de simplificação do MVP)

### Gap G2: Cobertura de testes parcial

- **Impacto**: Médio
- **Descrição**: Apenas 2 cenários na store e 3 no adapter. Faltam cenários de registro, logout, e edge cases de sessão.
- **Tag**: Missing

### Gap G3: Logout sem redirect automático

- **Impacto**: Baixo
- **Descrição**: `AuthStore.logout()` limpa o `user` mas não navega para `/login`. O navigation guard eventualmente fará o redirect, mas há um momento de UI inconsistente.
- **Tag**: Missing

### Gap G4: Perfil de usuário implícito (Req 1.2)

- **Impacto**: Baixo (MVP suficiente)
- **Descrição**: Não existe tabela `profiles` dedicada. O modelo `User` é construído a partir de `auth.users` do Supabase. Para o MVP é aceitável, mas limita extensibilidade futura (display_name, avatar, preferências).
- **Tag**: Constraint

### Gap G5: Estilos CSS duplicados entre login e register

- **Impacto**: Baixo
- **Descrição**: `login-page.vue` e `register-page.vue` compartilham blocos CSS idênticos (~40 linhas). Violação de DRY que pode ser resolvida com classes globais ou um componente wrapper.
- **Tag**: Constraint

## 5. Opções de Abordagem

### Opção A: Aceitar como está (MVP Done)

**Quando considerar**: O foco é avançar para features dependentes (gestao-do-lar, contas-do-mes).

- Todas as tarefas estão `[x]` e o fluxo funcional existe
- Os gaps são de robustez, não de funcionalidade
- O navigation guard cobre o redirect de logout indiretamente

**Trade-offs**:

- ✅ Zero retrabalho, foco em valor de negócio
- ✅ Feature completa do ponto de vista do usuário
- ❌ Testes incompletos podem mascarar regressões futuras
- ❌ `onAuthStateChange` ausente pode causar bugs em cenários multi-aba

### Opção B: Completar cobertura de testes + onAuthStateChange

**Quando considerar**: Investir em robustez antes de avançar.

- Adicionar testes para registro, logout e initSession na store
- Adicionar testes para signUp e signOut no adapter
- Integrar `onAuthStateChange` no boot ou na store

**Trade-offs**:

- ✅ Base sólida para evolução futura
- ✅ Sessão reativa e sincronizada com o backend
- ❌ ~1 dia de esforço extra antes de avançar para próximas features
- ❌ `onAuthStateChange` pode introduzir complexidade na gestão do lifecycle

### Opção C: Híbrido — Testes + DRY CSS (sem onAuthStateChange)

**Quando considerar**: Balanço entre qualidade e velocidade.

- Adicionar testes faltantes (G2)
- Extrair CSS compartilhado (G5)
- Adiar `onAuthStateChange` para iteração futura (G1)
- Logout redirect fica como está (coberto pelo guard)

**Trade-offs**:

- ✅ Qualidade de testes melhorada sem complexidade de lifecycle
- ✅ Codebase mais limpo
- ❌ Sessão stale ainda possível (edge case aceitável no MVP)

## 6. Esforço e Risco

| Dimensão    | Classificação    | Justificativa                                                                                                                    |
| ----------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Esforço** | **S** (1–2 dias) | A feature já está implementada; qualquer trabalho é incremental sobre padrões existentes.                                        |
| **Risco**   | **Baixo**        | Tech stack familiar, padrões estabelecidos, escopo claro. Único risco menor é a sincronização de sessão sem `onAuthStateChange`. |

## 7. Recomendações para Fase de Design

1. **Abordagem preferida**: **Opção A** — a feature está funcional e completa para o MVP. Os gaps identificados são melhorias incrementais que podem ser endereçadas em iterações futuras.
2. **Se houver tempo**: Opção C para melhorar a cobertura de testes antes de avançar.
3. **Items de pesquisa a carregar**: Nenhum — a stack é bem compreendida e os padrões estão estabelecidos.
4. **Decisão pendente**: Quando (não se) implementar `onAuthStateChange` — anotar como dívida técnica.

---

# Síntese de Design: autenticacao

_Data: 2026-05-12_

## Generalização

- `AuthPort` já generaliza corretamente as operações de identidade (signUp, signIn, signOut, getSession)
- O modelo `User { id, email }` é a menor representação viável — extensível via composição quando necessário (display_name, avatar)
- `AuthError` com códigos discriminados é um padrão reutilizável para outras features

## Build vs Adopt

- **Adotado**: Supabase Auth para toda a lógica de identidade (hashing, JWT, refresh)
- **Adotado**: `supabase-js` para persistência automática de sessão via localStorage
- **Construído**: `AuthPort`/`AuthService` — thin wrappers justificados pela steering constraint hexagonal
- **Decisão**: Não construir tabela `profiles` no MVP — `auth.users` nativo é suficiente

## Simplificação

- `AuthService` é delegação pura — mantido por compliance com hexagonal, não por necessidade funcional
- Sem abstração extra para error mapping — mapeamento direto no adapter é suficiente para 3 códigos de erro
- CSS duplicado entre login/register aceito no MVP para evitar premature extraction
