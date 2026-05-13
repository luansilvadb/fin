## Why

Famílias que dividem moradia enfrentam um problema recorrente de governança financeira: uma pessoa centraliza o dinheiro sem prestação de contas, contas atrasam sem visibilidade, cartão de crédito pessoal é usado como "escape" para cobrir desorganização, e a confiança se deteriora mês após mês em discussões sobre "quem pagou o quê".

DIVI transfere o peso da governança das pessoas para o sistema: um painel compartilhado, auditável, onde cada morador vê cada despesa, cada pagamento e cada saldo em tempo real — eliminando opacidade, arranjos informais e desgaste emocional.

## What Changes

Projeto greenfield. Criação do DIVI como SaaS multi-tenant, mobile-first (PWA), focado no mês atual.

- Autenticação por email/senha com sessão persistente e rotas protegidas
- Criação e gestão de lares com convite por código, papéis admin/membro e divisão configurável (igual ou percentual)
- Cadastro de despesas recorrentes com geração automática de contas mensais e registro de pagamentos
- Rastreio de cartões de crédito compartilhados com atribuição de uso por membro e categorização
- Cálculo de saldo devedor por membro com detalhamento e registro de acertos

Stack técnica: Quasar v2 (Vue 3 + TypeScript), Supabase (Auth + PostgreSQL + RLS + Real-time), Prisma (dev-only), Vite, Vercel. Arquitetura hexagonal (ports & adapters).

## Capabilities

### New Capabilities

**P0 — MVP Core**

- `autenticacao`: Registro e login por email/senha. Sessão persistente, rotas protegidas, perfil criado no registro.
- `gestao-do-lar`: Criar lar com divisão igual/percentual. Código de convite. Papéis admin/membro. Onboarding de novo usuário.
- `contas-do-mes`: Despesas recorrentes (nome, valor, vencimento, categoria). Geração automática de contas mensais. Atualização de valor real. Registro de pagamento. Painel com status paga/pendente/atrasada. Detalhe por membro.
- `cartao-compartilhado`: Cadastro de cartões. Registro de transações com atribuição de uso. Lista de transações. Resumo por membro.
- `saldo-devedor`: Cálculo de saldo (contas + cartão − pagamentos − acertos). Painel de saldos. Detalhamento. Registro de acertos.

**P1 — Pós-lançamento**

- `google-oauth`: Login via Google como opção adicional de autenticação.
- `comprovantes`: Upload de fotos de comprovantes em pagamentos e transações de cartão.
- `navegacao-meses`: Navegação entre meses para visualizar histórico de contas e saldos.
- `resumo-mensal`: Resumo consolidado do mês com totais e contribuição por membro.
- `limites-cartao`: Limite mensal por cartão com alertas ao atingir 80%.
- `feed-de-atividades`: Feed cronológico em tempo real de todas as ações financeiras.
- `sistema-de-alertas`: Lembretes de vencimento, alertas de atraso, notificações push PWA.

**P2 — Futuro**

- `multi-lar`: Suporte a múltiplos lares por usuário com seletor.
- `dependentes`: Cadastro de dependentes com atribuição de custos.
- `saldo-acumulado`: Dívida carregada entre meses automaticamente.
- `divisao-por-despesa`: Override do modo de divisão em despesas individuais.
- `edicao-transacoes`: Editar/excluir transações de cartão com regra de 48h.
- `integracao-bancaria`: Open Finance para importação automática.

### Modified Capabilities

_(nenhuma — projeto greenfield)_

## Impact

- **Código**: projeto Quasar + TypeScript criado do zero com ~10 tabelas PostgreSQL, RLS para multi-tenancy, arquitetura hexagonal
- **Dependências externas**: Supabase (auth, banco, real-time), Vercel (hosting estático)
- **Custo operacional**: R$0/mês nos tiers gratuitos durante o MVP
- **Risco de vendor lock-in**: mitigado pela arquitetura hexagonal (adapters substituíveis)
- **Escopo do MVP**: foco exclusivo no mês atual — sem histórico, sem acumulado, sem comprovantes
- **Problema eliminado**: dependência de "tesoureiro" humano, uso descontrolado de cartão pessoal, falta de visibilidade sobre quem deve o quê
