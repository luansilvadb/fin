<template>
  <q-page class="q-pa-lg bg-dark text-white">
    <div class="max-width-container">
      <div class="row items-center justify-between q-mb-xl">
        <h2 class="text-h4 text-weight-bold q-my-none text-primary">
          Contas do Mês
        </h2>
        <q-btn 
          outline 
          color="primary" 
          icon="settings" 
          label="Gerenciar Recorrentes" 
          @click="showRecurringDialog = true"
        />
      </div>

      <div v-if="loading" class="flex flex-center q-pa-xl">
        <q-spinner-dots size="40px" color="primary" />
      </div>

      <div v-else-if="monthlyBills.length === 0" class="flex flex-center column q-pa-xl text-grey-6">
        <q-icon name="receipt_long" size="64px" class="q-mb-md" />
        <div class="text-h6">Nenhuma conta para este mês</div>
        <div class="text-body2">Cadastre despesas recorrentes para começar</div>
      </div>

      <div v-else class="row q-col-gutter-md">
        <div 
          v-for="bill in monthlyBills" 
          :key="bill.id" 
          class="col-12 col-sm-6 col-md-4"
        >
          <BillCard 
            :bill="bill" 
            :expense-name="getExpenseName(bill.expenseId)"
            :due-day="getDueDay(bill.expenseId)"
            @pay="onPayBill"
            @edit-value="onEditValue"
          />
        </div>
      </div>
    </div>

    <!-- Modals (Simplified for Task 3.1, will be refined in 3.2) -->
    <q-dialog v-model="showRecurringDialog">
      <q-card dark class="bg-grey-10" style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">Despesas Recorrentes</div>
        </q-card-section>
        <q-card-section class="q-pt-none">
          <div v-for="exp in recurringExpenses" :key="exp.id" class="q-mb-sm row justify-between items-center">
            <span>{{ exp.name }} (Dia {{ exp.dueDay }})</span>
            <q-btn flat round dense icon="delete" color="negative" size="sm" @click="onArchiveExpense(exp.id)" />
          </div>
          <q-separator dark class="q-my-md" />
          <div class="column q-gutter-sm">
            <q-input v-model="newExpense.name" dark label="Nome (ex: Aluguel)" dense />
            <q-input v-model.number="newExpense.estimatedVal" dark type="number" label="Valor Estimado" dense />
            <q-input v-model.number="newExpense.dueDay" dark type="number" label="Dia de Vencimento" dense />
            <q-btn color="primary" label="Adicionar" class="q-mt-sm" @click="onCreateExpense" />
          </div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Fechar" color="primary" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="showPaymentDialog">
      <q-card dark class="bg-grey-10" style="min-width: 300px">
        <q-card-section>
          <div class="text-h6">Registrar Pagamento</div>
          <div class="text-caption text-grey-5">{{ selectedBill?.expenseId }}</div>
        </q-card-section>
        <q-card-section class="q-pt-none">
          <q-select 
            v-model="paymentData.memberId" 
            :options="memberOptions" 
            dark 
            label="Quem pagou?" 
            emit-value
            map-options
            class="q-mb-md"
          />
          <q-input 
            v-model.number="paymentData.actualVal" 
            dark 
            type="number" 
            label="Valor Real Pago" 
            prefix="R$"
          />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="primary" v-close-popup />
          <q-btn label="Confirmar" color="primary" @click="confirmPayment" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, reactive } from 'vue';
import { useBillStore } from 'src/stores/bill-store';
import { useHouseholdStore } from 'src/stores/household-store';
import { useAuthStore } from 'src/stores/auth-store';
import BillCard from 'src/components/BillCard.vue';
import { MonthlyBill } from 'src/core/models/monthly-bill';

const billStore = useBillStore();
const householdStore = useHouseholdStore();
const authStore = useAuthStore();

const loading = computed(() => billStore.loading);
const monthlyBills = computed(() => billStore.monthlyBills);
const recurringExpenses = computed(() => billStore.recurringExpenses);

const showRecurringDialog = ref(false);
const showPaymentDialog = ref(false);
const selectedBill = ref<MonthlyBill | null>(null);

const newExpense = reactive({
  name: '',
  estimatedVal: 0,
  dueDay: 1
});

const paymentData = reactive({
  memberId: '',
  actualVal: 0
});

const memberOptions = computed(() => 
  householdStore.members.map(m => ({ label: m.userId, value: m.id }))
);

onMounted(async () => {
  if (householdStore.currentHousehold) {
    const today = new Date();
    await billStore.loadRecurringExpenses(householdStore.currentHousehold.id);
    await billStore.loadMonthlyBills(
      householdStore.currentHousehold.id, 
      today.getMonth() + 1, 
      today.getFullYear()
    );
  }
});

const getExpenseName = (id: string) => {
  const exp = recurringExpenses.value.find(e => e.id === id);
  return exp ? exp.name : 'Desconhecido';
};

const getDueDay = (id: string) => {
  const exp = recurringExpenses.value.find(e => e.id === id);
  return exp ? exp.dueDay : 1;
};

const onCreateExpense = async () => {
  if (!householdStore.currentHousehold) return;
  await billStore.createRecurringExpense(
    householdStore.currentHousehold.id,
    newExpense.name,
    newExpense.estimatedVal,
    newExpense.dueDay
  );
  // Refresh bills
  const today = new Date();
  await billStore.loadMonthlyBills(
    householdStore.currentHousehold.id, 
    today.getMonth() + 1, 
    today.getFullYear()
  );
  newExpense.name = '';
  newExpense.estimatedVal = 0;
};

const onArchiveExpense = async (id: string) => {
  await billStore.archiveRecurringExpense(id);
  await billStore.loadRecurringExpenses(householdStore.currentHousehold!.id);
};

const onPayBill = (bill: MonthlyBill) => {
  selectedBill.value = bill;
  paymentData.actualVal = bill.actualVal;
  paymentData.memberId = householdStore.members.find(m => m.userId === authStore.user?.id)?.id || '';
  showPaymentDialog.value = true;
};

const confirmPayment = async () => {
  if (!selectedBill.value) return;
  await billStore.registerPayment(
    selectedBill.value.id,
    paymentData.memberId,
    paymentData.actualVal
  );
  showPaymentDialog.value = false;
};

const onEditValue = (bill: MonthlyBill) => {
  // Simple prompt for now
  const newVal = prompt('Novo valor:', bill.actualVal.toString());
  if (newVal !== null) {
    billStore.updateBillValue(bill, parseFloat(newVal));
  }
};
</script>

<style scoped>
.max-width-container {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
