# Implementation Plan

## Task Format Template

- [x] 1. Foundation: Configuração de Variáveis e Tipografia
- [x] 1.1 Configurar fontes e cores base
  - Adicionar importação das fontes 'Inter' e 'Family' no projeto (via `index.html` ou no topo do `app.scss`).
  - Substituir as variáveis nativas (`$primary`, `$secondary`, etc.) e a variável `$typography-font-family` no arquivo `quasar.variables.scss` para refletir as cores "Family".
  - Observable completion: As fontes são carregadas com sucesso na aba de Network e o Quasar aplica nativamente as novas cores hexagonais nas classes utilitárias de cor base.
  - _Requirements: 1, 2_
  - _Boundary: Global SCSS_

- [x] 2. Core: Estilização de Componentes e Layout
- [x] 2.1 Implementar overrides globais de UI
  - Adicionar regras no `app.scss` para garantir botões (`.q-btn`) no formato 'pill' (border-radius de 32px) e curva de easing nas transições de hover.
  - Sobrescrever `box-shadow` dos cartões (`.q-card`) para uma borda interna (inset shadow) sem reflexo projetado, e ajustar o `border-radius` para 10px.
  - Definir o `background-color` principal como "Warm Canvas" e impor regras de `max-width` e espaçamentos no container global do layout.
  - Observable completion: A aparência da aplicação se transforma para o tema light estruturado e os botões e cards adotam os novos formatos sem modificar o HTML individual dos componentes Vue.
  - _Requirements: 1, 3, 4_
  - _Boundary: Global SCSS_

- [x] 3. Validação
- [x] 3.1 Validar consistência visual da interface
  - Navegar visualmente pelas telas já existentes (Home, Cards, Bills, Login).
  - Remover antigas classes ad-hoc e marcações Tailwind obsoletas nos componentes, garantindo que dependam apenas da herança visual do `app.scss` recém-configurado.
  - Observable completion: As telas renderizam o novo design de maneira uniforme, sem estilos conflitantes ou elementos retendo a cor dark/antiga do projeto original.
  - _Requirements: 1, 2, 3, 4_
  - _Boundary: UI Components_
