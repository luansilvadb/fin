# Requirements Document

## Project Description (Input)

O uso de cartões de crédito pessoais para despesas da casa gera confusão sobre quem gastou quanto e dificulta o acerto final.

## Requirements

### 1. Gestão de Cartões

1.1 The system shall allow users to register shared credit cards (e.g., "Cartão do João", "Nubank da Maria").
1.2 The system shall identify the 'Owner' (holder) of each registered card.

### 2. Registro de Transações

2.1 The system shall allow users to log individual transactions for a card.
2.2 For each transaction, the system shall capture: value, description, date, category, and the member who benefited from the purchase (attribution).
2.3 By default, transactions shall be attributed to the entire household (shared).

### 3. Visualização e Resumo

3.1 The system shall provide a list of all transactions logged in the current month.
3.2 The system shall show a summary of usage per member for each card (how much each person spent on that card).

### 4. Controle de Gastos

4.1 The system shall allow filtering transactions by card.
