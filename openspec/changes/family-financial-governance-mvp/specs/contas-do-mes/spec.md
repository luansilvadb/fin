## ADDED Requirements

### Requirement: Cadastrar despesa recorrente

O sistema DEVE permitir que um admin cadastre uma despesa recorrente com: nome, valor estimado, dia de vencimento e categoria. A divisão segue o modo configurado no lar.

#### Scenario: Despesa criada

- **WHEN** um admin cria "Aluguel" com valor R$1500, vencimento dia 10, categoria "moradia"
- **THEN** a despesa é salva e fica disponível para geração de contas mensais

### Requirement: Editar despesa recorrente

O sistema DEVE permitir que um admin edite qualquer campo de uma despesa recorrente. Alterações afetam apenas contas futuras.

#### Scenario: Atualizar valor estimado

- **WHEN** um admin altera o valor estimado de "Energia" de R$280 para R$320
- **THEN** contas futuras usam R$320 como padrão, contas passadas permanecem inalteradas

### Requirement: Geração automática de contas mensais

O sistema DEVE gerar instâncias mensais de contas a partir de despesas recorrentes ativas no início de cada mês (ou no primeiro acesso do mês). Cada conta gera automaticamente parcelas para cada membro conforme o modo de divisão.

#### Scenario: Geração automática

- **WHEN** um membro abre o app em Junho 2026 e contas de Junho ainda não existem
- **THEN** o sistema DEVE criar uma conta mensal para cada despesa recorrente com status "pendente", valor estimado como padrão e parcelas calculadas por membro

#### Scenario: Contas já existem

- **WHEN** um membro abre o app e contas de Junho já existem
- **THEN** nenhuma conta duplicada é criada

### Requirement: Categorias de despesa

O sistema DEVE suportar 4 categorias: `moradia` (aluguel, condomínio), `utilidades` (energia, água, gás, internet), `alimentação` (mercado, feira) e `outros`.

#### Scenario: Atribuição de categoria

- **WHEN** um admin cria uma despesa
- **THEN** ele DEVE selecionar uma categoria da lista: moradia, utilidades, alimentação ou outros

### Requirement: Atualizar valor real da conta

O sistema DEVE permitir que um admin atualize o valor real de uma conta mensal quando ele difere do estimado. As parcelas dos membros DEVEM ser recalculadas.

#### Scenario: Valor atualizado

- **WHEN** um admin altera "Água - Maio" de R$90 estimado para R$105 real
- **THEN** as parcelas de cada membro DEVEM ser recalculadas com base em R$105

### Requirement: Painel de contas do mês

O sistema DEVE exibir todas as contas do mês atual em lista, mostrando nome, valor, indicador de status e data de vencimento.

#### Scenario: Lista de contas

- **WHEN** um membro abre a página de contas
- **THEN** todas as contas do mês atual são exibidas com indicadores: verde (paga ✅), amarelo (pendente ⏳), vermelho (atrasada 🔴)

#### Scenario: Detecção de atraso

- **WHEN** a data de vencimento de uma conta passa e o status ainda é "pendente"
- **THEN** o status DEVE mudar para "atrasada" com indicador vermelho

### Requirement: Registrar pagamento

O sistema DEVE permitir que um membro registre o pagamento da sua parte em uma conta, informando que pagou e a data.

#### Scenario: Pagamento registrado

- **WHEN** Luan marca sua parte de "Aluguel" (R$500) como paga
- **THEN** o status da parcela muda para "paga", `paid_at` é registrado e o status geral da conta atualiza (para "paga" se todos pagaram, ou "parcial")

### Requirement: Detalhe da conta

O sistema DEVE exibir visão detalhada de cada conta com: nome, valor total, vencimento, status e divisão por membro com status individual.

#### Scenario: Visualizar divisão

- **WHEN** um membro toca em "Energia - Maio"
- **THEN** vê: total R$310, Luan R$103,33 (pago ✅), Luciana R$103,33 (pendente ⏳), Giovanna R$103,34 (pendente ⏳)
