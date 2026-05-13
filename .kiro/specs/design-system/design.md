# Technical Design: design-system

## Overview
Este design formaliza a implementação do sistema visual "Family", transicionando a aplicação da estética antiga "Midnight Abyss" para uma nova identidade moderna, light e transparente. O foco é a centralização dos estilos globais e a padronização de componentes base para garantir consistência em todas as telas existentes e futuras.

### Goals
- Implementar o tema visual global "Family" conforme o `DESIGN.md`.
- Padronizar tipografia (Inter e Fraunces) e espaçamentos.
- Unificar o estilo de botões (pill-shape) e cards (flat com bordas inset).
- Remover estilos legados (*scoped* e *inline*) que divergem do novo tema.

### Non-Goals
- Alterar fluxos de navegação ou lógica de negócio.
- Criar novos componentes funcionais.
- Modificar o esquema de banco de dados ou APIs.

## Boundary Commitments

### This Spec Owns
- Definição e aplicação das variáveis globais de estilo (`quasar.variables.scss`).
- Regras de override globais para componentes Quasar (`app.scss`).
- Refatoração visual de layouts e páginas para conformidade temática.
- Padronização de transições e animações visuais.

### Out of Boundary
- Lógica de autenticação ou gerenciamento de estado.
- Implementação de novas funcionalidades financeiras.
- Otimização de performance de renderização (exceto onde relacionado a animações CSS).

### Allowed Dependencies
- Quasar Framework v2 (Sistema de componentes e variáveis Sass).
- Google Fonts (Inter e Fraunces).
- `MainLayout.vue` como container principal de layout.

### Revalidation Triggers
- Alterações significativas nas cores de marca ou fontes.
- Atualização maior do Quasar que altere a estrutura do DOM dos componentes base.

## Architecture

### Architecture Pattern & Boundary Map
A arquitetura de estilos segue o padrão **Centralized Global Theming**, onde o núcleo da identidade visual reside nos arquivos de configuração do Quasar, minimizando a necessidade de estilos locais nos componentes.

```mermaid
graph TB
    Variables[quasar.variables.scss] --> AppSCSS[app.scss]
    AppSCSS --> GlobalStyles[Global Component Overrides]
    GlobalStyles --> Pages[Pages & Components]
    MainLayout[MainLayout.vue] --> Pages
```

### Technology Stack

| Layer | Choice / Version | Role in Feature | Notes |
| :--- | :--- | :--- | :--- |
| Frontend | Quasar v2 / Vue 3 | Framework UI | Utiliza Composition API e Sass/SCSS. |
| Styling | SCSS | Linguagem de Estilo | Centralizado em app.scss. |
| Typography | Google Fonts | Fontes Oficiais | Fraunces e Inter. |

## File Structure Plan

### Modified Files
- `src/css/quasar.variables.scss` — Define o mapa de cores oficial (Primary, Accent, etc.).
- `src/css/app.scss` — Implementa os overrides globais para `.q-btn`, `.q-card`, tipografia e layout centralizado.
- `src/layouts/MainLayout.vue` — Ajusta o cabeçalho, navegação e estrutura de containers globais.
- `src/pages/HomePage.vue` — Limpeza de estilos *scoped* e padronização de títulos.
- `src/pages/login-page.vue` — Remoção completa do tema escuro/glassmorphism legacy.
- `src/pages/register-page.vue` — Remoção completa do tema escuro/glassmorphism legacy.
- `src/pages/onboarding-page.vue` — Atualização para fundo light e cards flat.
- `src/components/BalanceCard.vue` — Remoção de classes de borda redundantes.
- `src/components/BillCard.vue` — Remoção de classes de borda redundantes.
- `src/components/*.vue` — Auditoria geral para remoção de `border-radius` hardcoded.

## Requirements Traceability

| Requirement | Summary | Components | Interfaces | Flows |
| :--- | :--- | :--- | :--- | :--- |
| 1.1 | Background Warm Canvas | `app.scss` | Global CSS | N/A |
| 1.2 | Charcoal & Ember colors | `quasar.variables.scss` | Sass Variables | N/A |
| 2.1 | Inter for standard UI | `app.scss`, `index.html` | Typography | N/A |
| 2.2 | Fraunces for Heros | `app.scss` | Typography | N/A |
| 2.3 | Negative letter-spacing | `app.scss` | Typography | N/A |
| 3.1 | Primary pill shape buttons | `app.scss` | `.q-btn` override | N/A |
| 3.2 | Secondary pill shape buttons | `app.scss` | `.q-btn` override | N/A |
| 3.3 | Flat cards with inset borders | `app.scss` | `.q-card` override | N/A |
| 3.4 | Smooth ease transitions | `app.scss` | CSS Transitions | N/A |
| 4.1 | Centered max-width layout | `app.scss` | `.q-page-container` | N/A |
| 4.3 | Flat navigation bar | `MainLayout.vue`, `app.scss` | Header style | N/A |

## Components and Interfaces

### Global Styles

| Component | Domain/Layer | Intent | Req Coverage | Key Dependencies | Contracts |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Core Styles | Styling | Centraliza identidade visual | Todas | Quasar Vars | State (CSS) |

**Responsibilities & Constraints**
- Garantir que `body` tenha a cor `Warm Canvas`.
- Forçar tipografia `Fraunces` em todos os `h1`-`h6` e classes `.text-h*`.
- Redefinir `border-radius` e `box-shadow` de botões e cards de forma global.

**Implementation Notes**
- **Integration**: Utiliza seletores de tag e classes internas do Quasar para garantir aplicação universal.
- **Validation**: Verificação visual em múltiplos dispositivos e tamanhos de tela.

## Testing Strategy

### Visual/UI Tests
- Verificar cor de fundo (`#fbfaf9`) e cor de texto (`#343433`) em todas as páginas.
- Confirmar que botões primários e secundários têm forma de "pílula" (totalmente arredondados).
- Validar que cards não possuem sombras externas e sim bordas internas sutis (`#f2f0ed`).
- Verificar se títulos `h1` possuem o `letter-spacing` negativo correto.
- Testar responsividade em 320px, 768px e 1440px para garantir o `max-width` centralizado.
- Confirmar transição suave ao passar o mouse sobre botões.

### Regression Tests
- Garantir que telas de Login e Registro estão legíveis no novo tema claro.
- Verificar se diálogos de ação (`TransactionDialog`, etc.) não tiveram quebras de layout devido aos novos estilos globais.
