# Research & Design Decisions: cartao-compartilhado

---

## Summary

- **Feature**: cartao-compartilhado
- **Discovery Scope**: New Feature
- **Key Findings**:
  - Necessidade de distinção clara entre "Dono do Cartão" (holder) e "Beneficiário da Transação" (memberId).
  - A atribuição padrão de transações deve ser "Household" (compartilhada entre todos).
  - Integração crítica com `BalanceService` para incluir gastos de cartão no cálculo do Net Settle.

## Research Log

### Modelagem de Atribuição de Transações

- **Contexto**: Como lidar com transações que beneficiam apenas uma pessoa vs. o lar todo.
- **Fontes Consultadas**: Análise de workflows do Splitwise e Tricount.
- **Findings**:
  - Transações individuais: Responsabilidade 100% do membro selecionado.
  - Transações compartilhadas: Divididas conforme o modo de divisão do lar (Igualitário ou Percentual).
- **Implicações**: O modelo `CardTransaction` precisa de um campo `memberId` opcional. Se `null`, a lógica de cálculo deve aplicar a regra de divisão do lar.

### Integração com Saldo Devedor (Net Settle)

- **Contexto**: Como o gasto no cartão de terceiros afeta o saldo.
- **Findings**:
  - Se Maria gasta R$100 no cartão do João (atribuição para Maria):
    - Maria aumenta sua Responsabilidade em R$100.
    - João aumenta seu Total Pago em R$100 (pois a fatura virá para ele).
    - Net Settle: Maria deve R$100 a mais, João tem R$100 de crédito a mais.
- **Implicações**: O `BalanceService` precisará iterar sobre as transações de cartão para ajustar `totalResponsibility` (beneficiário) e `totalPaid` (dono do cartão).

## Architecture Pattern Evaluation

| Option    | Description                                     | Strengths                              | Risks / Limitations             | Notes                               |
| --------- | ----------------------------------------------- | -------------------------------------- | ------------------------------- | ----------------------------------- |
| Hexagonal | Ports & adapters abstraction around core domain | Consistência com o restante do projeto | Pequeno overhead de boilerplate | Essencial para manter o padrão DIVI |

## Design Decisions

### Decision: Atribuição Nula como "Compartilhada"

- **Contexto**: Como representar uma transação que deve ser dividida por todos.
- **Alternativas Consideradas**:
  1. Campo boolean `isShared`.
  2. ID especial "HOUSEHOLD".
  3. `memberId` opcional (null = compartilhado).
- **Selected Approach**: Opção 3 (`memberId: string | null`).
- **Rationale**: Simplicidade no modelo de dados e alinhamento com o comportamento do Prisma.
- **Trade-offs**: Requer verificação explícita de nulidade na lógica de serviço.

## Risks & Mitigations

- **Complexidade de Cálculo**: O algoritmo de saldo pode se tornar difícil de debugar. -> Mitigação: Testes unitários exaustivos no `BalanceService` com mocks de cartões.
- **Performance**: Muitos registros de transações podem lentificar o carregamento. -> Mitigação: Filtragem por mês/ano no nível do adapter.

## References

- [DIVI Steering - Tech](file:///d:/DIVI/.kiro/steering/tech.md)
- [DIVI Steering - Structure](file:///d:/DIVI/.kiro/steering/structure.md)
