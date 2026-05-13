# Brief: design-system

## Problem

A aplicação atualmente não possui uma identidade visual consistente ou está configurada para um tema antigo (Midnight Abyss), enquanto a nova direção artística definida no `DESIGN.md` (tema "Family") propõe um light theme lúdico, limpo e estruturado. É necessário unificar e padronizar toda a interface baseando-se no novo Design System.

## Current State

O aplicativo possui componentes com estilos padrão do Quasar ou CSS ad-hoc. As variáveis SCSS do Quasar não refletem as novas paletas (Warm Canvas, Charcoal Primary, Ember Orange, etc.), nem a tipografia (Inter) ou o sistema de layout via bordas internas (inset shadow) exigido no guia.

## Desired Outcome

Todos os componentes globais e a base CSS refletirem rigorosamente as definições do `DESIGN.md`. A base de SCSS/Quasar deve utilizar de maneira consistente as novas variáveis, e a tipografia (Inter/Family) deve ser o padrão em toda a aplicação.

## Approach

Abordagem centralizada. Criaremos uma especificação única focada na camada de UI. Essa spec configurará as variáveis SCSS (`quasar.variables.scss`, `app.scss`), importará a tipografia e atualizará os componentes compartilhados (Buttons, Cards, Dialogs), refletindo imediatamente por toda a aplicação.

## Scope

- **In**:
  - Configuração global de SCSS (Variáveis de cores, bordas, sombras, fontes)
  - Importação de tipografia (Inter e Family)
  - Refatoração de Componentes Base do Quasar e componentes do Vue (Botões, Cards, Modais)
  - Aplicação dos estilos na estrutura de Layout geral (Header, Background)
- **Out**:
  - Criação de lógicas de negócio
  - Banco de dados, endpoints Supabase ou regras financeiras

## Boundary Candidates

- Infraestrutura CSS (Variáveis globais e importação de fontes)
- Refatoração de Componentes
- Aplicação e Ajuste nos Layouts/Páginas existentes

## Out of Boundary

- Ajustes estruturais em funcionalidades de cálculos de saldo

## Upstream / Downstream

- **Upstream**: Depende de todo o código construído anteriormente (projeto-base e outras specs).
- **Downstream**: Todas as specs criadas futuramente seguirão esse novo visual automaticamente.

## Existing Spec Touchpoints

- **Extends**: `projeto-base` (onde residem o layout global e configurações css).
- **Adjacent**: O design afetará telas de `autenticacao`, `gestao-do-lar`, `contas-do-mes`, etc.

## Constraints

- Utilizar estritamente SCSS e o sistema utilitário do Quasar (sem Tailwind CSS).
- Respeitar rigorosamente a estética do DESIGN.md (sombras inset em vez de drop-shadows, botões 'pill', fundo Warm Canvas).
