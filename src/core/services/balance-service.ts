import type { Settlement } from '../models/settlement';
import type { BalancePort } from '../ports/balance-port';
import type { BillPort } from '../ports/bill-port';
import type { HouseholdPort } from '../ports/household-port';
import type { CardPort } from '../ports/card-port';

export interface MemberBalance {
  memberId: string;
  memberName: string;
  totalResponsibility: number;
  totalPaid: number;
  netBalance: number;
  breakdown: {
    billShares: number;
    cardTransactions: number;
    directPayments: number;
    cardPayments: number; // Valor gasto no cartão do membro por terceiros
    settlementsSent: number;
    settlementsReceived: number;
  };
}

export class BalanceService {
  constructor(
    private balancePort: BalancePort,
    private billPort: BillPort,
    private householdPort: HouseholdPort,
    private cardPort: CardPort,
  ) {}

  async calculateBalances(
    householdId: string,
    month: number,
    year: number,
  ): Promise<MemberBalance[]> {
    const household = await this.householdPort.getById(householdId);
    if (!household) throw new Error('Household not found');

    const members = await this.householdPort.getMembers(householdId);
    const bills = await this.billPort.getMonthlyBills(householdId, month, year);
    const settlements = await this.balancePort.getSettlements(householdId);
    const cards = await this.cardPort.getCards(householdId);
    const cardTransactions = await this.cardPort.getTransactions(householdId, month, year);

    const currentMonthSettlements = settlements.filter((s) => {
      const date = new Date(s.createdAt);
      return date.getMonth() + 1 === month && date.getFullYear() === year;
    });

    const balances: MemberBalance[] = members.map((member) => {
      const breakdown = {
        billShares: 0,
        cardTransactions: 0,
        directPayments: 0,
        cardPayments: 0,
        settlementsSent: 0,
        settlementsReceived: 0,
      };

      // 1. Bill Shares & Direct Payments
      for (const bill of bills) {
        let share = 0;
        if (household.splitMode === 'EQUAL') {
          share = bill.actualVal / members.length;
        } else if (household.splitMode === 'PERCENTAGE' && member.percentage) {
          share = (bill.actualVal * member.percentage) / 100;
        }
        breakdown.billShares += share;

        if (bill.status === 'PAID' && bill.paidBy === member.id) {
          breakdown.directPayments += bill.actualVal;
        }
      }

      // 2. Card Transactions
      for (const t of cardTransactions) {
        // Responsabilidade (Quem consumiu)
        if (t.memberId) {
          if (t.memberId === member.id) {
            breakdown.cardTransactions += t.amount;
          }
        } else {
          let share = 0;
          if (household.splitMode === 'EQUAL') {
            share = t.amount / members.length;
          } else if (household.splitMode === 'PERCENTAGE' && member.percentage) {
            share = (t.amount * member.percentage) / 100;
          }
          breakdown.cardTransactions += share;
        }

        // Pagamento (Dono do cartão)
        const card = cards.find((c) => c.id === t.cardId);
        if (card && card.holderId === member.id) {
          breakdown.cardPayments += t.amount;
        }
      }

      // 3. Settlements
      for (const settlement of currentMonthSettlements) {
        if (settlement.fromMemberId === member.id) {
          breakdown.settlementsSent += settlement.amount;
        }
        if (settlement.toMemberId === member.id) {
          breakdown.settlementsReceived += settlement.amount;
        }
      }

      const totalResponsibility = breakdown.billShares + breakdown.cardTransactions;
      const totalPaid =
        breakdown.directPayments +
        breakdown.cardPayments +
        breakdown.settlementsSent -
        breakdown.settlementsReceived;
      const netBalance = totalResponsibility - totalPaid;

      return {
        memberId: member.id,
        memberName: member.displayName ?? member.userId,
        totalResponsibility,
        totalPaid,
        netBalance,
        breakdown,
      };
    });

    return balances;
  }

  async registerSettlement(settlement: Omit<Settlement, 'id' | 'createdAt'>): Promise<Settlement> {
    return this.balancePort.registerSettlement(settlement);
  }

  async getSettlements(householdId: string): Promise<Settlement[]> {
    return this.balancePort.getSettlements(householdId);
  }
}
