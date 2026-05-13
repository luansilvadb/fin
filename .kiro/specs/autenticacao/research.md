# Research Log: autenticacao

## Summary
Investigação sobre fluxos de autenticação com Supabase Auth e integração com Pinia/Vue Router.

## Research Log

### Topic 1: Supabase Auth Persistence
- **Source**: Supabase Docs
- **Findings**: `supabase-js` gerencia o token JWT no localStorage por padrão. O método `onAuthStateChange` deve ser usado para sincronizar a store Pinia com o estado de autenticação real.
- **Implications**: Usar `onAuthStateChange` no `App.vue` ou em um boot file.

### Topic 2: Navigation Guards
- **Source**: Vue Router Docs
- **Findings**: Guards `beforeEach` podem verificar o estado da store Pinia para decidir se redirecionam para `/login`.
- **Implications**: Implementar lógica de redirecionamento global.

## Architecture Patterns
- **Auth Port**: Interface genérica para métodos de autenticação (signIn, signUp).
- **Supabase Adapter**: Implementação do Port usando `supabase-js`.

## Design Decisions
- **D1**: Guardar perfil básico do usuário (email, id) na store Pinia.
- **D2**: Redirecionar para `/onboarding` após o primeiro registro (se não tiver lar).
