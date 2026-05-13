<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card dark class="bg-grey-10 border-radius-lg shadow-24" style="min-width: 350px">
      <q-card-section class="row items-center">
        <div class="text-h6 text-weight-bold">Registrar Pagamento</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div class="text-subtitle2 text-grey-5 q-mb-lg">
          Confirmar o pagamento de <strong>{{ expenseName }}</strong>.
        </div>

        <div class="column q-gutter-lg">
          <q-select 
            v-model="form.memberId" 
            :options="memberOptions" 
            dark 
            filled
            label="Quem realizou o pagamento?" 
            emit-value
            map-options
          >
            <template v-slot:prepend>
              <q-icon name="person" color="primary" />
            </template>
          </q-select>

          <q-input 
            v-model.number="form.actualVal" 
            dark 
            filled 
            type="number" 
            label="Valor Total Pago" 
            prefix="R$"
            hint="Informe o valor exato que saiu da conta"
          >
            <template v-slot:prepend>
              <q-icon name="payments" color="primary" />
            </template>
          </q-input>
        </div>
      </q-card-section>

      <q-card-actions align="right" class="q-pa-md q-gutter-sm">
        <q-btn flat label="Cancelar" color="grey-5" v-close-popup class="text-weight-bold" />
        <q-btn 
          unelevated 
          color="primary" 
          label="Confirmar Pagamento" 
          class="text-weight-bold px-lg"
          @click="onConfirm"
          :disable="!form.memberId || form.actualVal <= 0"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import type { MonthlyBill } from 'src/core/models/monthly-bill';

const props = defineProps<{
  modelValue: boolean;
  bill: MonthlyBill | null;
  expenseName: string;
  memberOptions: { label: string; value: string }[];
  defaultMemberId: string;
}>();

const emit = defineEmits(['update:modelValue', 'confirm']);

const form = reactive({
  memberId: '',
  actualVal: 0
});

watch(() => props.modelValue, (isOpen) => {
  if (isOpen && props.bill) {
    form.actualVal = props.bill.actualVal;
    form.memberId = props.defaultMemberId;
  }
});

const onConfirm = () => {
  emit('confirm', { ...form });
};
</script>
