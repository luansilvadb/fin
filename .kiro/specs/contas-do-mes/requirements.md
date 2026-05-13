# Requirements Document

## Project Description (Input)

Famílias precisam acompanhar despesas recorrentes e saber o status de cada conta mensal sem depender de anotações manuais.

## Requirements

### 1. Gestão de Despesas Recorrentes

1.1 The system shall allow users to register recurring expenses (e.g., Rent, Internet) with a name, estimated value, and due day.
1.2 The system shall allow users to edit or archive recurring expenses.

### 2. Geração e Status de Contas

2.1 The system shall automatically generate a monthly bill for each active recurring expense at the start of each month.
2.2 The system shall track the status of each monthly bill (Pending, Paid, Overdue).
2.3 The system shall allow users to update the actual value of a monthly bill if it differs from the estimate.

### 3. Registro de Pagamento

3.1 The system shall allow users to register a payment for a monthly bill, identifying who made the payment.
3.2 The system shall mark a bill as 'Paid' only after a payment is registered.

### 4. Visualização

4.1 The system shall provide a dashboard showing all monthly bills for the current household.
