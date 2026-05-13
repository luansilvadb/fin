## Context

DIVI é um SaaS greenfield para governança financeira de lares compartilhados, voltado para famílias brasileiras. Mobile-first (PWA), multi-tenant, UX nível WhatsApp. O MVP foca exclusivamente no **mês atual** — sem histórico, sem acumulado entre meses, sem comprovantes.

Não existe codebase anterior. Arquitetura hexagonal (ports & adapters) com Quasar como UI e Supabase como backend completo.

## Goals / Non-Goals

**Goals:**

- MVP funcional com: contas do mês, rastreio de cartão, saldo devedor e acertos
- Multi-tenant via PostgreSQL RLS
- PWA instalável
- Hexagonal (adapters substituíveis)
- Zero backend customizado
- Interface pt-BR

**Non-Goals:**

- Google OAuth (P1)
- Upload de comprovantes (P1)
- Navegação entre meses / histórico (P1)
- Resumo mensal consolidado (P1)
- Limites de cartão com alertas (P1)
- Feed de atividades em real-time (P1)
- Sistema de alertas e push notifications (P1)
- Múltiplos lares por usuário (P2)
- Dependentes (P2)
- Saldo acumulado entre meses (P2)
- Divisão personalizada por despesa (P2)
- Edição/exclusão de transações (P2)
- Apps nativos, Open Finance, SSR, i18n, monetização

## Decisions

### D1: Quasar Framework (SPA + PWA)

**Escolha:** Quasar v2 com Vue 3 Composition API, Vite, modo PWA.
**Rationale:** 70+ componentes mobile-first, PWA nativo, caminho futuro para nativo via Capacitor.

### D2: Supabase como Backend Completo

**Escolha:** Supabase para Auth, PostgREST, Real-time e Storage. Sem servidor customizado.
**Rationale:** CRUD-dominante — PostgREST com RLS é superior a hand-writing endpoints para dev solo.

### D3: Prisma Dev-Only

**Escolha:** Schema, migrations e geração de types. Não roda em runtime.
**Rationale:** Source of truth do banco. `prisma generate` cria types TypeScript. Runtime via `supabase-js`.

### D4: RLS para Multi-Tenancy

**Escolha:** Políticas RLS em toda tabela, filtrando por `household_id`.
**Rationale:** Enforced no banco — impossível vazar dados entre famílias.

### D5: Hexagonal (Ports & Adapters)

**Escolha:** Domínio em `core/`, adapters em `adapters/`, UI em Quasar.
**Rationale:** Permite trocar Supabase sem alterar lógica. Facilita testes.

### D6: Deploy Vercel + Supabase

**Escolha:** SPA/PWA no Vercel CDN. Backend no Supabase Cloud.
**Rationale:** Zero-config, R$0/mês no MVP.

### D7: Foco no Mês Atual

**Escolha:** MVP mostra apenas o mês corrente. Sem navegação de meses, sem histórico.
**Rationale:** Reduz 40% da complexidade. O valor core (quem deve o quê AGORA) não depende de histórico.

## Risks / Trade-offs

| Risco                   | Mitigação                                                        |
| ----------------------- | ---------------------------------------------------------------- |
| Vendor lock-in Supabase | Hexagonal — trocar `adapters/supabase/`                          |
| Complexidade RLS        | Começar simples, testar com seed data                            |
| Drift Prisma ↔ Supabase | Regra: schema changes APENAS via Prisma                          |
| Sem comprovantes no MVP | Confiança baseada em transparência do painel, comprovantes em P1 |
| Sem histórico no MVP    | Dados ficam no banco — P1 adiciona navegação sem perda           |
