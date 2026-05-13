# Research Log: gestao-do-lar

## Summary

Investigação sobre multi-tenancy no Supabase usando RLS e geração de códigos de convite amigáveis.

## Research Log

### Topic 1: Supabase RLS for Households

- **Source**: Supabase Multi-tenancy Guide
- **Findings**: A melhor estratégia é ter um `household_id` em cada tabela e uma política RLS que verifica se `auth.uid()` pertence a esse `household_id` na tabela `members`.
- **Implications**: Configurar políticas RLS rigorosas no Supabase.

### Topic 2: Invite Code Generation

- **Source**: Industry Best Practices
- **Findings**: Códigos alfanuméricos curtos (ex: 6 caracteres) em caixa alta são fáceis de ditar e copiar.
- **Implications**: Usar uma função simples para gerar `ABC-123`.

## Architecture Patterns

- **Multi-tenancy Enforcer**: Camada de banco (RLS) garante o isolamento.

## Design Decisions

- **D1**: Um usuário pode pertencer a apenas 1 lar no MVP.
- **D2**: O `household_id` será guardado na sessão do usuário (ou via join no banco).

---

# Análise de Gap: gestao-do-lar (Pós-Implementação)

**Data**: 2026-05-13
**Objetivo**: Validar a cobertura da implementação existente contra os requisitos aprovados e identificar lacunas, riscos e oportunidades de melhoria.

## 1. Mapa Requisito → Ativo Implementado

| Req. | Descrição                                     | Status      | Ativos Implementados                                                                                 | Gaps / Observações                                                                                                  |
| ---- | --------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| 1.1  | Criar novo household                          | ✅ Completo | `household-service.ts`, `supabase-household-adapter.ts`, `household-store.ts`, `onboarding-page.vue` | Validação de nome vazio presente no service.                                                                        |
| 1.2  | Gerar invite code único e compartilhável      | ⚠️ Parcial  | `supabase-household-adapter.ts` (L150-152), `InviteCodeCard.vue`                                     | Código gerado com `Math.random()` — colisão possível. Sem expiração. Ver [Gap G1].                                  |
| 1.3  | Escolher split mode padrão (Equal/Percentage) | ✅ Completo | `onboarding-page.vue` (`q-btn-toggle`), modelo `Household`, Prisma schema                            | Persistido como string no campo `split_mode`.                                                                       |
| 2.1  | Entrar em household via invite code válido    | ✅ Completo | `supabase-household-adapter.ts` (L48-73), `onboarding-page.vue` (L144-157)                           | Case-insensitive match com `.toUpperCase()`.                                                                        |
| 2.2  | Impedir join com código inválido ou expirado  | ⚠️ Parcial  | `supabase-household-adapter.ts` (L55)                                                                | Código inválido gera erro. **Porém não há conceito de expiração** de código. Ver [Gap G2].                          |
| 3.1  | Exibir lista de membros                       | ✅ Completo | `MembersList.vue`, `household-store.ts`, `HomePage.vue`                                              | Lista renderizada no dashboard com avatar, nome e badge de role.                                                    |
| 3.2  | Identificar criador como 'Admin'              | ✅ Completo | `supabase-household-adapter.ts` (L35: `role: 'ADMIN'`), `MembersList.vue` (L21, L26)                 | Admin definido na criação; badge visual presente.                                                                   |
| 3.3  | Admin pode ver invite code a qualquer momento | ✅ Completo | `InviteCodeCard.vue`, `HomePage.vue` (L69)                                                           | Componente dedicado com copy-to-clipboard. **Porém visível para todos os membros, não apenas Admin.** Ver [Gap G3]. |
| 4.1  | Multi-tenant data isolation                   | ✅ Completo | `prisma/rls.sql`                                                                                     | RLS para `households` (SELECT, INSERT, UPDATE) e `members` (SELECT, INSERT).                                        |

## 2. Gaps Identificados

### G1: Geração de Invite Code — Risco de Colisão (Baixo)

- **Localização**: `supabase-household-adapter.ts` L150-152
- **Problema**: `Math.random().toString(36).substring(2, 8)` gera ~2.1 bilhões de combinações, mas sem verificação de unicidade no banco. O schema Prisma define `@unique` em `invite_code`, então uma colisão causará erro de INSERT, mas o usuário receberá uma mensagem genérica.
- **Tag**: Constraint
- **Risco**: Baixo (probabilidade de colisão negligível no MVP)
- **Recomendação**: Para produção, implementar retry-on-conflict ou usar `nanoid` com alfabeto restrito.

### G2: Ausência de Expiração de Invite Code

- **Localização**: Requisito 2.2 menciona "expired" mas não há campo `expires_at` no schema.
- **Problema**: Códigos de convite vivem indefinidamente. O requisito 2.2 menciona explicitamente "expired", o que não está implementado.
- **Tag**: Missing
- **Risco**: Médio (segurança — qualquer pessoa com um código antigo pode entrar)
- **Recomendação**: Adicionar campo `invite_expires_at` na tabela `households` ou aceitar como decisão consciente de MVP (documentar).

### G3: Visibilidade do Invite Code — Todos vs. Admin Only

- **Localização**: `HomePage.vue` L69, `InviteCodeCard.vue`
- **Problema**: O requisito 3.3 diz _"Admin pode ver o invite code"_, mas a implementação mostra o código para **todos** os membros (não há filtro por role).
- **Tag**: Constraint
- **Risco**: Baixo (funcionalidade extra, não uma restrição violada — membros verem o código pode ser desejável)
- **Recomendação**: Avaliar se é intencional. Se restritivo, adicionar condicional `v-if="isAdmin"` no `HomePage.vue`.

### G4: Ausência de Teste Unitário para o Adapter

- **Localização**: `src/adapters/supabase/supabase-household-adapter.ts` — não há `*.spec.ts` correspondente.
- **Problema**: O adapter tem 154 linhas de lógica de mapeamento e integração que não são testadas diretamente.
- **Tag**: Missing
- **Risco**: Baixo (adapter é fino e mapeamento é simples, mas bugs de campo como `invite_code` vs `inviteCode` podem escapar)
- **Recomendação**: Criar spec mockando `supabase.from()` para cobrir happy-path e erros.

### G5: Nome do Membro — Exibe `userId` em vez de Nome Real

- **Localização**: `MembersList.vue` L18, `HomePage.vue` L87
- **Problema**: O sistema exibe `member.userId.split('@')[0]` como nome, mas `userId` é um UUID do Supabase Auth (não um e-mail). Isso resulta em labels ilegíveis como `a1b2c3d4`.
- **Tag**: Constraint
- **Risco**: Alto (UX quebrada — membros são identificados por UUIDs cortados)
- **Recomendação**: Usar perfil de usuário (`user_metadata.name` do Supabase Auth) ou adicionar campo `display_name` na tabela `members`.

### G6: Prevenção de Join Duplicado

- **Localização**: `supabase-household-adapter.ts` L57-63
- **Problema**: Se um usuário já pertence a um household e tenta entrar novamente (ou em outro), o Prisma/Supabase irá falhar silenciosamente com erro de constraint `@unique` em `user_id`. Não há verificação explícita no adapter.
- **Tag**: Constraint
- **Risco**: Médio (erro genérico sem mensagem amigável)
- **Recomendação**: Verificar se `userId` já possui membership antes de inserir, e retornar erro amigável.

## 3. Complexidade e Risco

| Dimensão    | Classificação    | Justificativa                                                                       |
| ----------- | ---------------- | ----------------------------------------------------------------------------------- |
| **Esforço** | **S** (1-3 dias) | Feature core implementada; gaps são refinamentos.                                   |
| **Risco**   | **Médio**        | G5 (UX de nomes) e G2 (expiração) impactam experiência e segurança respectivamente. |

## 4. Avaliação das Abordagens

### Opção A: Aceitar Como Está (MVP)

- ✅ Nenhum esforço adicional
- ✅ Funcionalidade core atende requisitos 1.x, 2.1, 3.x, 4.1
- ❌ G5 causa UX degradada (nomes ilegíveis)
- ❌ G2 e G6 são dívida técnica consciente

**Recomendação**: Aceitável se G5 for corrigido isoladamente.

### Opção B: Corrigir Gaps Críticos (G5 + G6)

- Resolver nomes de membros via `user_metadata` ou tabela de perfil
- Adicionar verificação de membership duplicada no adapter
- ✅ Melhoria de UX significativa
- ✅ ~1 dia de esforço
- ❌ Pode exigir mudanças cross-spec (tabela de perfis pertence a `autenticacao`)

**Recomendação**: Abordagem preferida para MVP funcional.

### Opção C: Feature-Complete (G1-G6)

- Incluir expiração de invite code, restrição de visibilidade por role, testes do adapter
- ✅ Cobertura completa dos requisitos
- ❌ 2-3 dias adicionais
- ❌ Expiração requer migration + lógica adicional

**Recomendação**: Para pós-MVP ou sprint de hardening.

## 5. Recomendações para Fase de Design / Revisão

1. **Decisão obrigatória**: Definir se `userId` exibido é intencional ou se precisa de `display_name` (impacto cross-spec com `autenticacao`).
2. **Documentar**: Aceitação consciente de que invite codes não expiram no MVP.
3. **Research Needed**: Se `supabase.auth.admin.getUserById()` retorna `user_metadata` pelo client-side SDK (pode exigir Edge Function).
4. **Próximos passos**: Se gaps forem aceitos, a spec pode ser considerada completa. Se G5 for priorizado, abrir uma spec de refinamento ou task adicional.
