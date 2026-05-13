# Research Log: cartao-compartilhado

## Summary
Investigação sobre atribuição de gastos em cartões de terceiros e categorização de despesas.

## Research Log

### Topic 1: Transaction Attribution
- **Source**: User Interviews (Family context)
- **Findings**: Em muitos casos, um cartão é usado para compras individuais que devem ser pagas pelo próprio usuário à casa, ou para compras coletivas (mercado) que devem ser divididas.
- **Implications**: O campo `attributed_to` deve suportar um `MemberId` ou uma flag `HOUSEHOLD`.

### Topic 2: Real-time Feedback
- **Source**: UX Patterns
- **Findings**: Usuários querem ver o total acumulado do cartão à medida que inserem transações.
- **Implications**: Usar real-time listeners do Supabase para atualizar a lista de transações instantaneamente.

## Architecture Patterns
- **Card Port/Adapter**: CRUD de cartões e transações.

## Design Decisions
- **D1**: O MVP não gerencia faturas (fechamento/vencimento), apenas o uso dentro do mês civil para simplificar o cálculo de saldo.
