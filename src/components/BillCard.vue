<template>
  <q-card dark bordered class="bill-card bg-grey-10 border-radius-lg shadow-4 q-mb-md">
    <q-card-section>
      <div class="row items-center justify-between no-wrap">
        <div class="column">
          <div class="text-overline text-grey-5">{{ expenseName }}</div>
          <div class="text-h6 text-weight-bold">{{ formatCurrency(bill.actualVal) }}</div>
        </div>
        
        <q-badge 
          :color="statusColor" 
          :label="statusLabel" 
          class="q-pa-sm text-weight-bold" 
          rounded 
        />
      </div>

      <div class="row items-center q-mt-md text-grey-4 text-caption">
        <q-icon name="event" size="16px" class="q-mr-xs" />
        <span>Vencimento dia {{ dueDay }}</span>
        <q-space />
        <div v-if="bill.status === 'PAID'" class="row items-center">
          <q-icon name="check_circle" color="positive" size="16px" class="q-mr-xs" />
          <span>Pago</span>
        </div>
      </div>
    </q-card-section>

    <q-separator dark />

    <q-card-actions align="right" class="q-px-md">
      <q-btn 
        flat 
        color="grey-4" 
        label="Editar Valor" 
        size="sm"
        @click="$emit('edit-value', bill)"
      />
      <q-btn 
        v-if="bill.status === 'PENDING'"
        unelevated 
        color="primary" 
        label="Registrar Pagamento" 
        class="text-weight-bold"
        @click="$emit('pay', bill)"
      />
    </q-card-actions>
  </q-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { MonthlyBill } from 'src/core/models/monthly-bill';

const props = defineProps<{
  bill: MonthlyBill;
  expenseName: string;
  dueDay: number;
}>();

defineEmits(['pay', 'edit-value']);

const statusLabel = computed(() => {
  if (props.bill.status === 'PAID') return 'PAGA';
  // Check if overdue (simplified logic for now)
  const today = new Date();
  if (today.getDate() > props.dueDay && today.getMonth() + 1 === props.bill.month) {
    return 'ATRASADA';
  }
  return 'PENDENTE';
});

const statusColor = computed(() => {
  if (props.bill.status === 'PAID') return 'positive';
  if (statusLabel.value === 'ATRASADA') return 'negative';
  return 'orange-9';
});

const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(val);
};
</script>

<style scoped>
.bill-card {
  transition: transform 0.2s ease;
}
.bill-card:hover {
  transform: translateY(-2px);
}
</style>
