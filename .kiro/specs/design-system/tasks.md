# Implementation Plan: design-system

## Task List

- [x] 1. Foundation: Global Styling Core
- [x] 1.1 Configure official color palette
  - Update `src/css/quasar.variables.scss` with the new color map
  - Set `$primary` to Charcoal Primary (#343433) and `$accent` to Ember Orange (#ff3e00)
  - Configure `$positive` as Meadow Green (#00ca48) and `$negative` as Coral Red (#ff2b3a)
  - Verify that Quasar components automatically inherit these base colors
  - _Requirements: 1.2, 1.3_

- [x] 1.2 Set up global background and base typography
  - Update `src/css/app.scss` to set the `body` background color to "Warm Canvas" (#fbfaf9)
  - Configure the default `font-family` to 'Inter' for all UI text
  - Ensure the 'Fraunces' font is correctly applied to all header levels (h1-h6)
  - The application should render the light canvas background and correct fonts on the first load
  - _Requirements: 1.1, 2.1, 2.2_

- [x] 2. Core Theme Implementation
- [x] 2.1 (P) Standardize buttons to pill shape
  - Implement global overrides for `.q-btn` in `app.scss` with `border-radius: 32px`
  - Define primary buttons as dark background and secondary as light/stone background
  - Add smooth ease transitions (0.2s) for hover states and scale animations
  - All interactive buttons should appear as fully rounded "pills" with tactile feedback
  - _Requirements: 3.1, 3.2, 3.4_
  - _Boundary: Global CSS_

- [x] 2.2 (P) Standardize cards to flat style
  - Implement global overrides for `.q-card` in `app.scss` to remove default drop shadows
  - Apply subtle inset borders using `box-shadow: inset` and `background-color: #ffffff`
  - Set a consistent `border-radius: 10px` for all content cards
  - Content cards should appear flat and integrated with the canvas background
  - _Requirements: 3.3_
  - _Boundary: Global CSS_

- [x] 2.3 (P) Implement typographic density for headings
  - Apply negative `letter-spacing` to large headings in `app.scss`
  - Ensure `h1` and `h2` titles have increased typographic density for the brand look
  - Large section titles should be legible and visually distinct with the 'Fraunces' font
  - _Requirements: 2.3_
  - _Boundary: Global CSS_

- [x] 3. Layout & Structure Refinement
- [x] 3.1 Implement centered max-width layout
  - Update `.q-page-container` in `app.scss` to have a `max-width: 1200px` and auto centering
  - Define global utility classes for generous vertical section spacing (e.g., `q-mb-xl`)
  - Page content should be constrained and properly spaced on large viewports
  - _Requirements: 4.1, 4.2_

- [x] 3.2 Refactor Top Navigation Bar
  - Update `MainLayout.vue` and `app.scss` to style the header with a flat canvas background
  - Remove elevation/shadow from `q-header` and add a subtle bottom border line
  - The navigation bar should blend seamlessly with the "Warm Canvas" background
  - _Requirements: 4.3_

- [x] 4. Legacy Style Cleanup & Integration
- [x] 4.1 (P) Refactor Authentication pages
  - Remove all legacy dark theme styles and *glassmorphism* from `login-page.vue` and `register-page.vue`
  - Delete `background: radial-gradient` and `.glass-card` CSS blocks
  - Ensure these pages inherit the global "Family" theme automatically
  - Login and Register pages should appear light, modern, and consistent with the dashboard
  - _Requirements: 1.1, 1.2, 2.1_
  - _Boundary: LoginPage, RegisterPage_
  - _Depends: 1.2_

- [x] 4.2 (P) Refactor Onboarding page
  - Clean up `onboarding-page.vue` to remove dark background and *backdrop-filter* styles
  - Update action cards to use the new flat style with inset borders
  - The onboarding flow should match the new brand identity "Family"
  - _Requirements: 1.1, 3.3_
  - _Boundary: OnboardingPage_
  - _Depends: 2.2_

- [x] 4.3 (P) Clean up Dashboard and Components
  - Remove `bordered` props and redundant `border-radius` classes from `BalanceCard.vue`, `BillCard.vue`, and `HomePage.vue`
  - Replace inline `grad-text` with standardized primary or charcoal text styles
  - Ensure the dashboard components use the global card and button standards
  - _Requirements: 3.3, 4.1_
  - _Boundary: HomePage, SharedComponents_
  - _Depends: 2.1, 2.2_

- [x] 5. Validation & Verification
- [x] 5.1 Perform visual audit and regression check
  - Audit every page (Home, Bills, Cards, Login, Onboarding) for visual consistency
  - Verify that success/error states use the correct official colors
  - Confirm that all hover animations and transitions are smooth and performant
  - The entire application should present a unified "Family" theme without legacy artifacts
  - _Requirements: 1.1, 1.2, 1.3, 3.4_

- [x] 5.2 (P)* Verify typography and spacing
  - Check font application and letter-spacing on high-resolution screens
  - Validate layout centering and section spacing consistency
  - _Requirements: 2.1, 2.2, 2.3, 4.1, 4.2_
  - _Boundary: Visual Audit_
