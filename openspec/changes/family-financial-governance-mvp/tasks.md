## 1. Scaffold do Projeto

- [ ] 1.1 Inicializar projeto Quasar v2 com Vue 3 Composition API, TypeScript, Vite, modo PWA, Pinia, Vue Router, ESLint + Prettier
- [ ] 1.2 Criar estrutura hexagonal: `src/core/{models,ports,services}`, `src/adapters/supabase/`, `src/stores/`, `src/pages/`, `src/components/`, `src/boot/`, `src/layouts/`
- [ ] 1.3 Instalar Prisma como dev dependency, criar `prisma/schema.prisma` com connection string via env var
- [ ] 1.4 Criar `.env.example` com VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
- [ ] 1.5 Criar boot file `src/boot/supabase.ts` que inicializa o cliente Supabase
- [ ] 1.6 Configurar PWA manifest (nome "DIVI", cores, ícones) e service worker básico

## 2. Schema do Banco e RLS

- [ ] 2.1 Definir schema Prisma: `profiles`, `households`, `members`
- [ ] 2.2 Definir schema Prisma: `recurring_expenses`, `monthly_bills`, `bill_shares`
- [ ] 2.3 Definir schema Prisma: `shared_cards`, `card_transactions`
- [ ] 2.4 Definir schema Prisma: `settlements`
- [ ] 2.5 Rodar `prisma migrate dev` para criar tabelas no Supabase
- [ ] 2.6 Criar políticas RLS para todas as tabelas filtrando por `household_id`
- [ ] 2.7 Criar seed script com dados de exemplo

## 3. Core (Ports, Models, Services)

- [ ] 3.1 Definir modelos TypeScript: `Household`, `Member`, `RecurringExpense`, `MonthlyBill`, `BillShare`, `SharedCard`, `CardTransaction`, `Settlement`
- [ ] 3.2 Definir ports: `AuthPort`, `HouseholdPort`, `ExpensePort`, `BillPort`, `CardPort`, `BalancePort`
- [ ] 3.3 Implementar `BillSplitService` — calcula parcelas por membro (igual ou percentual)
- [ ] 3.4 Implementar `BalanceService` — calcula saldo: parcelas + cartão − pagamentos − acertos

## 4. Adapters Supabase

- [ ] 4.1 Implementar `SupabaseAuthAdapter`: signUp, signIn, signOut, getSession, onAuthStateChange
- [ ] 4.2 Implementar `SupabaseHouseholdAdapter`: createHousehold, joinByCode, getMembers, updateSplitMode
- [ ] 4.3 Implementar `SupabaseExpenseAdapter`: CRUD despesas recorrentes, gerar contas mensais
- [ ] 4.4 Implementar `SupabaseBillAdapter`: listar contas do mês, registrar pagamento, atualizar status
- [ ] 4.5 Implementar `SupabaseCardAdapter`: cadastrar cartão, registrar transação, listar transações, resumo por membro
- [ ] 4.6 Implementar `SupabaseBalanceAdapter`: saldos por membro, registrar acerto, detalhamento

## 5. Pinia Stores

- [ ] 5.1 Criar `useAuthStore` — sessão, perfil, loading/erro
- [ ] 5.2 Criar `useHouseholdStore` — lar atual, membros, configuração
- [ ] 5.3 Criar `useExpenseStore` — despesas recorrentes, geração de contas
- [ ] 5.4 Criar `useBillStore` — contas do mês, parcelas, pagamentos
- [ ] 5.5 Criar `useCardStore` — cartões, transações, resumos
- [ ] 5.6 Criar `useBalanceStore` — saldos, acertos, detalhamento

## 6. UI — Autenticação e Onboarding

- [ ] 6.1 Criar `LoginPage.vue` com formulário email/senha
- [ ] 6.2 Criar `RegisterPage.vue` com formulário de registro
- [ ] 6.3 Implementar navigation guards para rotas protegidas
- [ ] 6.4 Criar `OnboardingPage.vue` — "Criar um lar" ou "Entrar com código"

## 7. UI — Layout e Navegação

- [ ] 7.1 Criar `MainLayout.vue` com bottom tab navigation (Home, Contas, Cartão, Perfil)
- [ ] 7.2 Configurar rotas: /login, /register, /onboarding, /home, /bills, /bills/:id, /cards, /profile, /settings

## 8. UI — Home (Dashboard)

- [ ] 8.1 Criar `HomePage.vue` com saudação, card de saldo pessoal e lista resumida de contas do mês
- [ ] 8.2 Criar `BalanceSummaryCard.vue` — saldo do usuário com indicador verde/vermelho
- [ ] 8.3 Criar `MembersBalanceList.vue` — saldo de todos os membros do lar
- [ ] 8.4 Criar `BillsQuickList.vue` — contas do mês com status (✅ ⏳ 🔴)

## 9. UI — Contas do Mês

- [ ] 9.1 Criar `BillsPage.vue` com lista de contas do mês atual e indicadores de status
- [ ] 9.2 Criar `BillCard.vue` — nome, valor, vencimento, status colorido
- [ ] 9.3 Criar `BillDetailPage.vue` — detalhe com divisão por membro e status individual
- [ ] 9.4 Criar `PaymentDialog.vue` — modal para registrar pagamento

## 10. UI — Cartão Compartilhado

- [ ] 10.1 Criar `CardsPage.vue` com lista de transações do mês e resumo por membro
- [ ] 10.2 Criar `TransactionItem.vue` — avatar, descrição, valor, categoria
- [ ] 10.3 Criar `LogTransactionDialog.vue` — modal para registrar transação (valor, descrição, categoria)
- [ ] 10.4 Criar `MemberUsageSummary.vue` — uso por membro com total e quantidade

## 11. UI — Configurações

- [ ] 11.1 Criar `ProfilePage.vue` com info do usuário e botão logout
- [ ] 11.2 Criar `SettingsPage.vue` — nome do lar, modo de divisão, percentuais, código de convite, lista de membros
- [ ] 11.3 Criar `InviteCodeCard.vue` — código, copiar, compartilhar

## 12. Testes

- [ ] 12.1 Configurar Vitest com Vue Test Utils
- [ ] 12.2 Testes unitários do `BillSplitService` (divisão igual e percentual)
- [ ] 12.3 Testes unitários do `BalanceService` (cálculo de saldo e acertos)

## 13. Deploy

- [ ] 13.1 Configurar Vercel com build `quasar build -m pwa` e output `dist/pwa`
- [ ] 13.2 Configurar variáveis de ambiente no Vercel
