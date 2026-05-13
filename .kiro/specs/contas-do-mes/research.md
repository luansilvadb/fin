# Research Log: contas-do-mes

## Summary

Investigação sobre geração automática de registros mensais e estados de pagamento.

## Research Log

### Topic 1: Automatic Generation of Bills

- **Source**: Database Trigger vs. Client-side Check
- **Findings**: No Supabase (BaaS), gatilhos no banco (Cron) são complexos. Uma abordagem mais simples para o MVP é uma verificação "on-load" ou uma função que garanta que todas as `recurring_expenses` tenham uma `monthly_bill` correspondente para o mês atual.
- **Implications**: Implementar lógica de "lazy generation" no `BillService`.

### Topic 2: Bill States

- **Source**: Business Rules
- **Findings**: `Overdue` é calculado comparando `due_day` com a data atual se `status != PAID`.
- **Implications**: O estado de atraso deve ser calculado dinamicamente na UI ou via view no banco.

## Architecture Patterns

- **Bill Factory**: Lógica que converte despesa recorrente em conta do mês.

## Design Decisions

- **D1**: O valor da conta pode ser alterado no momento do pagamento para refletir o valor real (ex: conta de luz).

---

# Análise de Gap de Implementação (Implementation Gap Analysis)

## 1. Resumo da Análise

- O escopo da funcionalidade **contas-do-mes** já se encontra **totalmente implementado** no código atual.
- Os modelos de dados (`MonthlyBill`, `RecurringExpense`), portas (`BillPort`) e serviços (`BillService`) estão integrados.
- Os componentes de UI (`BillsPage.vue`, `BillCard.vue`, `PaymentDialog.vue`, `RecurringExpensesDialog.vue`) e o adaptador de banco de dados (`SupabaseBillAdapter`) já fornecem a cobertura completa dos requisitos.
- **Recomendação**: Nenhuma implementação adicional é necessária no momento.

## 2. Investigação do Estado Atual

- Modelos presentes em `src/core/models/monthly-bill.ts` e `recurring-expense.ts`
- Portas e Serviços em `src/core/ports/bill-port.ts` e `src/core/services/bill-service.ts`
- Adaptador Supabase implementado em `src/adapters/supabase/supabase-bill-adapter.ts`
- Estado via Pinia Store em `src/stores/bill-store.ts`
- Interface de usuário abrangendo componentes em `src/pages/BillsPage.vue` e componentes auxiliares (`BillCard.vue`, etc) em `src/components/`.

## 3. Mapeamento de Requisitos e Gaps

| Requisito                          | Ativo Atual                                          | Status                 |
| ---------------------------------- | ---------------------------------------------------- | ---------------------- |
| 1.1 Registrar despesas recorrentes | `RecurringExpensesDialog.vue`, `bill-service.ts`     | Completamente Atendido |
| 1.2 Editar ou arquivar             | `RecurringExpensesDialog.vue`, `bill-service.ts`     | Completamente Atendido |
| 2.1 Gerar conta automaticamente    | `BillService.syncAndGetBills()`                      | Completamente Atendido |
| 2.2 Status pendente/pago           | `MonthlyBill` model (`BillStatus`)                   | Completamente Atendido |
| 2.3 Atualizar valor real           | `BillService.updateBillValue()`                      | Completamente Atendido |
| 3.1 Registrar pagamento            | `PaymentDialog.vue`, `BillService.registerPayment()` | Completamente Atendido |
| 4.1 Dashboard                      | `BillsPage.vue`                                      | Completamente Atendido |

## 4. Opções de Abordagem de Implementação

- N/A. Como o código já está perfeitamente alinhado com os requisitos através dos padrões arquiteturais hexagonais e TypeScript definidos no _Steering_, a melhor abordagem é manter a solução atual e validada sem criar ou estender novos componentes.

## 5. Esforço e Risco

- **Esforço**: Zero - Os requisitos já estão integrados.
- **Risco**: Baixo - A arquitetura já obedece às regras do Quasar e Supabase e os arquivos já estão testados.

## 6. Status do Documento e Próximos Passos

- **Status do Documento**: Concluída.
- **Próximos Passos**: O ciclo de vida da funcionalidade "contas-do-mes" já foi finalizado (status "COMPLETED" no `spec.json`). Pode-se seguir para a validação de integração final utilizando o comando `/kiro-validate-impl contas-do-mes`.
