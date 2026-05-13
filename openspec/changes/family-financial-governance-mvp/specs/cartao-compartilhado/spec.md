## ADDED Requirements

### Requirement: Cadastrar cartão compartilhado

O sistema DEVE permitir que um admin cadastre um cartão de crédito compartilhado com: membro dono, apelido (ex: "Nubank do Luan") e últimos 4 dígitos.

#### Scenario: Cartão cadastrado

- **WHEN** um admin cadastra um cartão com dono "Luan", apelido "Nubank do Luan", últimos dígitos "4532"
- **THEN** o cartão é salvo e visível para todos os membros do lar

### Requirement: Registrar transação no cartão

O sistema DEVE permitir que qualquer membro registre uma transação em um cartão compartilhado com: valor, descrição e categoria. O sistema DEVE registrar automaticamente QUEM usou e QUANDO.

#### Scenario: Transação registrada

- **WHEN** Luciana registra uma transação no "Nubank do Luan" de R$85 no "Mercado São João" categoria "alimentação"
- **THEN** a transação é salva com `usado_por: Luciana`, `valor: 85`, `descricao: "Mercado São João"`, `categoria: alimentação`, `data: agora`

### Requirement: Lista de transações do cartão

O sistema DEVE exibir todas as transações de um cartão no mês atual em ordem cronológica reversa, mostrando quem usou, valor, descrição e categoria.

#### Scenario: Lista exibida

- **WHEN** um membro abre a página do cartão "Nubank do Luan"
- **THEN** todas as transações do mês são exibidas com avatar do membro, descrição, valor e ícone de categoria

### Requirement: Resumo de uso por membro

O sistema DEVE exibir um resumo de uso do cartão por membro no mês atual, mostrando valor total e quantidade de transações.

#### Scenario: Resumo de uso

- **WHEN** um membro visualiza o resumo do cartão em Maio 2026
- **THEN** vê: "Luciana: R$340 (5 compras) | Giovanna: R$120 (2 compras) | Luan: R$85 (1 compra)"
