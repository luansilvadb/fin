<template>
  <q-page class="q-pa-lg">
    <div v-if="household">
      <div class="row q-col-gutter-xl">
        <!-- Left Side: Household Info and Balances -->
        <div class="col-12 col-md-7">
          <div class="flex items-center q-mb-xl">
            <h1 class="text-h3 text-weight-bolder q-my-none text-primary">Dashboard</h1>
            <q-space />
            <q-btn flat round icon="refresh" color="grey-5" @click="refreshData">
              <q-tooltip>Atualizar dados</q-tooltip>
            </q-btn>
          </div>
          <div class="row q-col-gutter-md q-mb-xl">
            <div class="col-12 col-sm-6">
              <q-card class="stats-card">
                <q-card-section>
                  <div class="text-overline text-grey-5">DÍVIDA TOTAL DO LAR</div>
                  <div class="text-h4 text-weight-bold text-negative">
                    {{ formatCurrency(totalHouseholdDebt) }}
                  </div>
                </q-card-section>
              </q-card>
            </div>
            <div class="col-12 col-sm-6">
              <q-card class="stats-card">
                <q-card-section>
                  <div class="text-overline text-grey-5">MODO DE DIVISÃO</div>
                  <div class="row items-center no-wrap">
                    <q-icon name="balance" color="primary" size="24px" class="q-mr-sm" />
                    <div class="text-h6">
                      {{ household.splitMode === 'EQUAL' ? 'Igualitária' : 'Percentual' }}
                    </div>
                  </div>
                </q-card-section>
              </q-card>
            </div>
          </div>
          <div class="balances-section">
            <div class="text-h5 text-weight-bold q-mb-lg flex items-center">
              <q-icon name="account_balance_wallet" color="primary" class="q-mr-sm" /> Saldos dos
              Membros
            </div>
            <div
              v-if="balanceStore.loading && balances.length === 0"
              class="flex flex-center q-pa-xl"
            >
              <q-spinner-ios color="primary" size="40px" />
            </div>
            <div v-else>
              <BalanceCard
                v-for="bal in balances"
                :key="bal.memberId"
                :member-name="bal.memberName"
                :balance="bal.netBalance"
                @details="showDetails(bal)"
                @settle="openSettlementDialog(bal)"
              />
            </div>
          </div>
        </div>
        <!-- Right Side: Members and Invite -->
        <div class="col-12 col-md-5">
          <div class="q-mb-xl"><InviteCodeCard :invite-code="household.inviteCode" /></div>
          <MembersList :members="members" />
        </div>
      </div>
    </div>
    <!-- Settlement Dialog -->
    <SettlementDialog
      v-model="settlementDialogOpen"
      :target-member="selectedMember"
      @success="refreshData"
    />
    <!-- Breakdown Dialog -->
    <q-dialog v-model="detailsDialogOpen">
      <q-card style="min-width: 350px">
        <q-card-section class="row items-center">
          <div class="text-h6">
            Detalhamento: {{ selectedMember?.memberName?.split('@')[0] ?? '' }}
          </div>
          <q-space /> <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>
        <q-card-section v-if="selectedMember" class="q-pt-none">
          <q-list padding>
            <q-item>
              <q-item-section>
                <q-item-label>Responsabilidade (Contas)</q-item-label>
              </q-item-section>
              <q-item-section side class="">
                {{ formatCurrency(selectedMember.breakdown.billShares) }}
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section> <q-item-label>Pagamentos Diretos</q-item-label> </q-item-section>
              <q-item-section side class="text-positive">
                - {{ formatCurrency(selectedMember.breakdown.directPayments) }}
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section> <q-item-label>Acertos Enviados</q-item-label> </q-item-section>
              <q-item-section side class="text-positive">
                - {{ formatCurrency(selectedMember.breakdown.settlementsSent) }}
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section> <q-item-label>Acertos Recebidos</q-item-label> </q-item-section>
              <q-item-section side class="text-negative">
                + {{ formatCurrency(selectedMember.breakdown.settlementsReceived) }}
              </q-item-section>
            </q-item>
            <q-separator class="q-my-sm" />
            <q-item>
              <q-item-section>
                <q-item-label class="text-weight-bolder">Saldo Final</q-item-label>
              </q-item-section>
              <q-item-section
                side
                :class="selectedMember.netBalance > 0 ? 'text-negative' : 'text-positive'"
                class="text-h6 text-weight-bolder"
              >
                {{ formatCurrency(selectedMember.netBalance) }}
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useHouseholdStore } from 'src/stores/household-store';
import { useBalanceStore } from 'src/stores/balance-store';
import { useBillStore } from 'src/stores/bill-store';
import InviteCodeCard from 'src/components/InviteCodeCard.vue';
import MembersList from 'src/components/MembersList.vue';
import BalanceCard from 'src/components/BalanceCard.vue';
import SettlementDialog from 'src/components/SettlementDialog.vue';
import type { MemberBalance } from 'src/core/services/balance-service';
const householdStore = useHouseholdStore();
const balanceStore = useBalanceStore();
const billStore = useBillStore();
const household = computed(() => householdStore.currentHousehold);
const members = computed(() => householdStore.members);
const balances = computed(() => balanceStore.balances);
const settlementDialogOpen = ref(false);
const detailsDialogOpen = ref(false);
const selectedMember = ref<MemberBalance | null>(null);
const totalHouseholdDebt = computed(() => {
  return billStore.monthlyBills
    .filter((b) => b.status === 'PENDING')
    .reduce((acc, curr) => acc + curr.actualVal, 0);
});
onMounted(async () => {
  if (household.value) {
    await refreshData();
  }
});
async function refreshData() {
  if (!household.value) return;
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  await Promise.all([
    balanceStore.loadBalances(household.value.id, month, year),
    billStore.loadMonthlyBills(household.value.id, month, year),
  ]);
}
function showDetails(bal: MemberBalance) {
  selectedMember.value = bal;
  detailsDialogOpen.value = true;
}
function openSettlementDialog(bal: MemberBalance) {
  selectedMember.value = bal;
  settlementDialogOpen.value = true;
}
function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}
</script>
<style scoped lang="scss">
.stats-card {
  transition: transform 0.3s ease;
  &:hover {
    transform: scale(1.02);
  }
}
</style>
