## ADDED Requirements

### Requirement: Cálculo de saldo por membro

O sistema DEVE calcular o saldo de cada membro no mês atual como: total de parcelas devidas + uso de cartão − parcelas pagas − acertos registrados.

#### Scenario: Membro em dia

- **WHEN** Luan pagou todas as suas parcelas de Maio e não tem uso de cartão pendente
- **THEN** seu saldo mostra R$0,00 com indicador verde

#### Scenario: Membro devedor

- **WHEN** Giovanna tem R$500 em parcelas e R$120 em uso de cartão mas pagou apenas R$350
- **THEN** seu saldo mostra "Deve: R$270,00" com indicador vermelho

### Requirement: Painel de saldos

O sistema DEVE exibir na página inicial um painel com os saldos de todos os membros no mês atual, visível para todos.

#### Scenario: Painel na home

- **WHEN** qualquer membro abre a página inicial
- **THEN** vê todos os membros com saldo atual e indicador visual (verde = em dia, vermelho = devedor)

### Requirement: Uso de cartão no saldo

O sistema DEVE incluir transações de cartão no cálculo de saldo. Quando um membro usa o cartão de outro, o valor é adicionado ao débito do usuário.

#### Scenario: Uso de cartão refletido

- **WHEN** Luciana usa o cartão de Luan para R$85 no mercado
- **THEN** o saldo de Luciana DEVE refletir +R$85 devidos

### Requirement: Registrar acerto

O sistema DEVE permitir que membros registrem acertos (transferências entre membros para zerar saldo), informando valor e membro destinatário.

#### Scenario: Acerto parcial

- **WHEN** Giovanna registra acerto de R$150 para Luan
- **THEN** o saldo de Giovanna é reduzido em R$150

#### Scenario: Acerto total

- **WHEN** um membro registra acerto do valor total devedor
- **THEN** o saldo DEVE mostrar R$0,00

### Requirement: Detalhamento do saldo

O sistema DEVE exibir a composição detalhada do saldo de um membro, mostrando cada item: parcelas de contas (pagas e pendentes), transações de cartão e acertos.

#### Scenario: Visualizar detalhamento

- **WHEN** um membro toca no saldo de Giovanna "Deve: R$270"
- **THEN** vê a lista de itens: "Aluguel: R$500 (pagou R$350) = R$150 | Cartão Nubank: R$120"
