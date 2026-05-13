## ADDED Requirements

### Requirement: Registro por email e senha

O sistema DEVE permitir que um usuário se registre com email e senha via Supabase Auth. No registro, um perfil é criado automaticamente com `display_name` derivado do prefixo do email.

#### Scenario: Registro bem-sucedido

- **WHEN** um usuário submete email válido e senha (mínimo 8 caracteres)
- **THEN** a conta é criada no Supabase Auth, um perfil é criado na tabela `profiles` e o usuário é redirecionado ao onboarding

#### Scenario: Email duplicado

- **WHEN** um usuário tenta registrar com email já em uso
- **THEN** o sistema DEVE exibir erro indicando que o email já está cadastrado

### Requirement: Login por email e senha

O sistema DEVE permitir que usuários registrados façam login com email e senha.

#### Scenario: Login bem-sucedido

- **WHEN** um usuário submete credenciais válidas
- **THEN** uma sessão é criada, o JWT é armazenado e o usuário é redirecionado ao dashboard (ou onboarding se não tiver lar)

#### Scenario: Credenciais inválidas

- **WHEN** um usuário submete email ou senha incorretos
- **THEN** o sistema DEVE exibir erro genérico ("Email ou senha inválidos")

### Requirement: Persistência de sessão

O sistema DEVE manter a sessão do usuário entre recarregamentos de página e reaberturas do PWA usando o gerenciamento de sessão nativo do Supabase.

#### Scenario: Sessão sobrevive ao refresh

- **WHEN** um usuário logado recarrega a página ou reabre o PWA
- **THEN** a sessão é restaurada automaticamente sem exigir novo login

### Requirement: Rotas protegidas

O sistema DEVE redirecionar usuários não autenticados para a página de login ao acessar qualquer rota protegida.

#### Scenario: Acesso não autenticado

- **WHEN** um usuário não autenticado navega para /home
- **THEN** o sistema DEVE redirecionar para /login preservando a rota original para redirecionamento pós-login

### Requirement: Logout

O sistema DEVE permitir que o usuário saia, destruindo a sessão e redirecionando para a página de login.

#### Scenario: Logout bem-sucedido

- **WHEN** um usuário clica em "Sair"
- **THEN** a sessão Supabase é destruída, o estado local é limpo e o usuário é redirecionado para /login
