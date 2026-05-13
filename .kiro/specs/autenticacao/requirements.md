# Requirements Document

## Project Description (Input)

Usuários precisam se identificar para acessar seus dados financeiros de forma segura e persistente.

## Requirements

### 1. Registro de Usuário

1.1 The system shall allow new users to register using email and password.
1.2 The system shall create a user profile automatically upon successful registration.

### 2. Autenticação e Sessão

2.1 The system shall allow registered users to log in using their credentials.
2.2 The system shall maintain a persistent session across browser reloads.
2.3 The system shall allow users to log out of their account.

### 3. Proteção de Rotas

3.1 The system shall prevent unauthenticated users from accessing protected pages (e.g., Dashboard).
3.2 The system shall redirect unauthenticated users to the Login page when accessing protected routes.

### 4. Gestão de Estado

4.1 The system shall provide a centralized state for the current authenticated user's session and profile.
