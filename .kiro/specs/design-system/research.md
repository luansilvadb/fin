# Research Log: design-system

## Summary
A fase de descoberta focou na integração do novo Design System "Family" (tema light, acolhedor e transparente) em substituição ao tema legado "Midnight Abyss". A análise revelou que o projeto utiliza Quasar v2 com SCSS e que muitos componentes possuem estilos *scoped* ou *inline* que implementam a identidade antiga (gradientes escuros, glassmorphism, sombras pesadas). O objetivo é centralizar a identidade visual em arquivos globais de CSS, simplificando os componentes e garantindo consistência total.

## Research Log Topics

### 1. Extension Point Analysis
- **Status**: Concluído
- **Source**: Inspeção do código fonte (`src/css/`, `src/pages/`, `src/components/`)
- **Findings**: 
    - `src/css/app.scss` e `src/css/quasar.variables.scss` são os locais ideais para overrides globais.
    - `MainLayout.vue` controla a estrutura de cabeçalho e navegação.
    - Telas de autenticação (`login-page.vue`, `register-page.vue`) e onboarding possuem estilos *scoped* pesados que divergem totalmente do novo design.
- **Implications**: É necessário remover os estilos *scoped* dessas páginas para que herdem o tema global.

### 2. Technology Alignment
- **Status**: Concluído
- **Findings**: 
    - Quasar v2 oferece um sistema robusto de variáveis Sass.
    - As fontes 'Inter' (body) e 'Fraunces' (headers) já estão importadas no `index.html`.
    - O uso de `letter-spacing` negativo para o cabeçalho 'Fraunces' deve ser centralizado no `app.scss`.
- **Decisions**: Utilizar seletores globais do Quasar (`.q-btn`, `.q-card`) para garantir que todos os componentes nativos sigam a nova identidade sem necessidade de classes customizadas em cada instância.

## Design Decisions

### D1: Centralização de Layout
- **Decision**: Mover o `max-width` do container de página e o fundo "Warm Canvas" exclusivamente para o `app.scss` e `MainLayout.vue`.
- **Rationale**: Evita repetição de código em cada página e garante que novas páginas sigam o padrão automaticamente.

### D2: Padronização de Botões (Pill Shape)
- **Decision**: Aplicar `border-radius: 32px` globalmente em `.q-btn`. Definir variações de "Primary" (dark background) e "Secondary" (light background) via variáveis de cor do Quasar.
- **Rationale**: Atende ao requisito 3.1 e 3.2 de forma declarativa.

### D3: Remoção de Sombras (Flat Cards)
- **Decision**: Forçar `box-shadow: none` e aplicar bordas *inset* sutis em `.q-card`.
- **Rationale**: Alinhamento com o requisito 3.3 ("flat backgrounds and subtle inset borders").

## Identified Risks & Mitigations

| Risk | Mitigation |
| :--- | :--- |
| **Regressão Visual**: Mudanças globais podem afetar negativamente diálogos ou componentes complexos. | Testes visuais exaustivos em todos os diálogos (`CardDialog`, `TransactionDialog`, etc.) e uso de `!important` apenas onde estritamente necessário para sobrepor estilos internos do Quasar. |
| **Conflito de Especificidade**: Estilos globais podem não sobrepor estilos *scoped* legados se não forem removidos. | A tarefa de implementação deve incluir explicitamente a limpeza de blocos `<style scoped>` em páginas e componentes. |

---
*Log atualizado em 2026-05-13.*
