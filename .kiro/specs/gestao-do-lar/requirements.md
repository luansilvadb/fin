# Requirements Document

## Project Description (Input)

O DIVI é multi-tenant. Usuários precisam pertencer a um "Lar" para compartilhar despesas e saldos.

## Requirements

### 1. Onboarding e Criação de Lar

1.1 The system shall allow authenticated users to create a new household.
1.2 When a household is created, the system shall generate a unique and shareable invite code.
1.3 The system shall allow users to choose a default split mode (Equal or Percentage) during creation.

### 2. Admissão de Membros

2.1 The system shall allow users to join an existing household using a valid invite code.
2.2 The system shall prevent users from joining a household if the invite code is invalid or expired.

### 3. Governança e Membros

3.1 The system shall display a list of all members currently in the household.
3.2 The system shall identify the household creator as the 'Admin'.
3.3 The system shall allow the Admin to see the household invite code at any time to share with others.

### 4. Segurança Multi-tenant

4.1 The system shall ensure that users only see data related to the household they belong to.
