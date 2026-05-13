# Requirements Document

## Project Description (Input)

A maior dor das famílias é calcular o "net settle" final: quanto eu devo para a casa após descontar o que eu já paguei.

## Requirements

### 1. Cálculo de Saldo Individual

1.1 The system shall calculate the net balance for each member in the current month.
1.2 The balance calculation shall consider: (Allocated Bill Shares) + (Card Transactions Attributed to Member) + (Shared Card Transactions Split by Member) - (Payments made by Member to external bills) - (Settlements made by Member to other members).

### 2. Painel de Saldos

2.1 The system shall display a dashboard showing each member's balance with a clear visual indication of whether they are 'In Debt' (Red) or 'In Credit' (Green).
2.2 The system shall allow users to see a detailed breakdown of how their balance was calculated.

### 3. Registro de Acertos (Settlements)

3.1 The system shall allow members to register 'Settlements' (direct payments between members, e.g., via PIX) to zero out their debts.
3.2 Registered settlements shall update the involved members' balances in real-time.

### 4. Visibilidade do Lar

4.1 The system shall show the total household debt for the month (sum of all unpaid bills and card totals).
