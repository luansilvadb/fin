# Research Log: gestao-do-lar

## Summary
Investigação sobre multi-tenancy no Supabase usando RLS e geração de códigos de convite amigáveis.

## Research Log

### Topic 1: Supabase RLS for Households
- **Source**: Supabase Multi-tenancy Guide
- **Findings**: A melhor estratégia é ter um `household_id` em cada tabela e uma política RLS que verifica se `auth.uid()` pertence a esse `household_id` na tabela `members`.
- **Implications**: Configurar políticas RLS rigorosas no Supabase.

### Topic 2: Invite Code Generation
- **Source**: Industry Best Practices
- **Findings**: Códigos alfanuméricos curtos (ex: 6 caracteres) em caixa alta são fáceis de ditar e copiar.
- **Implications**: Usar uma função simples para gerar `ABC-123`.

## Architecture Patterns
- **Multi-tenancy Enforcer**: Camada de banco (RLS) garante o isolamento.

## Design Decisions
- **D1**: Um usuário pode pertencer a apenas 1 lar no MVP.
- **D2**: O `household_id` será guardado na sessão do usuário (ou via join no banco).
