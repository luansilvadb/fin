## ADDED Requirements

### Requirement: Criar lar

O sistema DEVE permitir que um usuário autenticado crie um novo lar com nome e modo de divisão (igual ou percentual). O usuário criador é automaticamente adicionado como admin.

#### Scenario: Lar criado com divisão igual

- **WHEN** um usuário cria um lar com nome "Casa da Família" e modo "igual"
- **THEN** o lar é criado, o usuário é adicionado como admin e um código de convite de 6 caracteres é gerado

#### Scenario: Lar criado com divisão percentual

- **WHEN** um usuário cria um lar com nome "Apartamento" e modo "percentual"
- **THEN** o lar é criado e o usuário é adicionado como admin com percentual configurável

### Requirement: Código de convite

O sistema DEVE gerar um código alfanumérico único de 6 caracteres para cada lar. O código é exibido nas configurações com opção de copiar e compartilhar.

#### Scenario: Código exibido e copiado

- **WHEN** um admin acessa as configurações do lar
- **THEN** o código atual é exibido com ações "Copiar" e "Compartilhar" (via Web Share API)

### Requirement: Entrar em lar via código

O sistema DEVE permitir que um usuário autenticado entre em um lar existente informando um código de convite válido.

#### Scenario: Código válido

- **WHEN** um usuário informa um código de convite válido
- **THEN** ele é adicionado como membro (role: member) ao lar correspondente e redirecionado ao dashboard

#### Scenario: Código inválido

- **WHEN** um usuário informa um código inválido
- **THEN** o sistema DEVE exibir: "Código inválido"

#### Scenario: Já é membro

- **WHEN** um usuário que já é membro informa o código do próprio lar
- **THEN** o sistema DEVE exibir: "Você já faz parte deste lar"

### Requirement: Papéis de membro

O sistema DEVE suportar dois papéis: `admin` (gerencia configurações, membros e despesas) e `member` (visualiza tudo, registra pagamentos e uso de cartão).

#### Scenario: Capacidades do admin

- **WHEN** um admin acessa o lar
- **THEN** ele DEVE poder: editar nome, alterar modo de divisão, ajustar percentuais, gerenciar despesas e compartilhar código de convite

#### Scenario: Capacidades do membro

- **WHEN** um membro acessa o lar
- **THEN** ele DEVE poder: visualizar despesas e contas, registrar pagamentos, registrar uso de cartão e visualizar saldos

### Requirement: Configuração do modo de divisão

O sistema DEVE suportar dois modos: `igual` (custos divididos igualmente entre todos os membros) e `percentual` (cada membro tem um percentual que DEVE totalizar 100%).

#### Scenario: Divisão igual

- **WHEN** o lar tem 3 membros e modo "igual"
- **THEN** a parte de cada membro DEVE ser `valor / 3`

#### Scenario: Configuração de percentuais

- **WHEN** um admin define: Luan 40%, Luciana 30%, Giovanna 30%
- **THEN** o sistema DEVE validar que totaliza 100% e aplicar nas despesas

#### Scenario: Percentuais inválidos

- **WHEN** um admin tenta salvar percentuais que não totalizam 100%
- **THEN** o sistema DEVE exibir erro e impedir a gravação

### Requirement: Onboarding de novo usuário

O sistema DEVE exibir uma tela de onboarding quando o usuário não pertence a nenhum lar, com opções de criar ou entrar em um lar existente.

#### Scenario: Sem lar

- **WHEN** um usuário recém-registrado faz login e não tem lar
- **THEN** o app DEVE exibir tela com opções "Criar um lar" ou "Entrar com código"
