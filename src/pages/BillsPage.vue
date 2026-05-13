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

    <RecurringExpensesDialog
      v-model="showRecurringDialog"
      :expenses="recurringExpenses"
      @add="onCreateExpense"
      @archive="onArchiveExpense"
    />

    <PaymentDialog
      v-model="showPaymentDialog"
      :bill="selectedBill"
      :expense-name="selectedBill ? getExpenseName(selectedBill.expenseId) : ''"
      :member-options="memberOptions"
      :default-member-id="currentMemberId"
      @confirm="onConfirmPayment"
    />

    <q-dialog v-model="showEditValueDialog">
      <q-card dark class="bg-grey-10" style="min-width: 300px">
        <q-card-section>
          <div class="text-h6">Editar Valor Estimado</div>
        </q-card-section>
        <q-card-section class="q-pt-none">
          <q-input v-model.number="editValueData" dark type="number" filled prefix="R$" />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="primary" v-close-popup />
          <q-btn label="Salvar" color="primary" @click="saveNewValue" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useBillStore } from 'src/stores/bill-store';
import { useHouseholdStore } from 'src/stores/household-store';
import { useAuthStore } from 'src/stores/auth-store';
import BillCard from 'src/components/BillCard.vue';
import RecurringExpensesDialog from 'src/components/RecurringExpensesDialog.vue';
import PaymentDialog from 'src/components/PaymentDialog.vue';
import type { MonthlyBill } from 'src/core/models/monthly-bill';

const billStore = useBillStore();
const householdStore = useHouseholdStore();
const authStore = useAuthStore();

const loading = computed(() => billStore.loading);
const monthlyBills = computed(() => billStore.monthlyBills);
const recurringExpenses = computed(() => billStore.recurringExpenses);

const showRecurringDialog = ref(false);
const showPaymentDialog = ref(false);
const showEditValueDialog = ref(false);
const selectedBill = ref<MonthlyBill | null>(null);
const editValueData = ref(0);

const memberOptions = computed(() => 
  householdStore.members.map(m => ({ label: m.userId, value: m.id }))
);

const currentMemberId = computed(() => 
  householdStore.members.find(m => m.userId === authStore.user?.id)?.id || ''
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

const onCreateExpense = async (data: { name: string, estimatedVal: number, dueDay: number }) => {
  if (!householdStore.currentHousehold) return;
  await billStore.createRecurringExpense(
    householdStore.currentHousehold.id,
    data.name,
    data.estimatedVal,
    data.dueDay
  );
  const today = new Date();
  await billStore.loadMonthlyBills(
    householdStore.currentHousehold.id, 
    today.getMonth() + 1, 
    today.getFullYear()
  );
};

const onArchiveExpense = async (id: string) => {
  await billStore.archiveRecurringExpense(id);
  await billStore.loadRecurringExpenses(householdStore.currentHousehold!.id);
};

const onPayBill = (bill: MonthlyBill) => {
  selectedBill.value = bill;
  showPaymentDialog.value = true;
};

const onConfirmPayment = async (data: { memberId: string, actualVal: number }) => {
  if (!selectedBill.value) return;
  await billStore.registerPayment(
    selectedBill.value.id,
    data.memberId,
    data.actualVal
  );
  showPaymentDialog.value = false;
};

const onEditValue = (bill: MonthlyBill) => {
  selectedBill.value = bill;
  editValueData.value = bill.actualVal;
  showEditValueDialog.value = true;
};

const saveNewValue = async () => {
  if (!selectedBill.value) return;
  await billStore.updateBillValue(selectedBill.value, editValueData.value);
  showEditValueDialog.value = false;
};
</script>

<style scoped>
.max-width-container {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
