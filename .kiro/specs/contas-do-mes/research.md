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
