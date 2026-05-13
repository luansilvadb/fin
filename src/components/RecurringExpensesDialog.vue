<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card dark class="bg-grey-10 border-radius-lg shadow-24" style="min-width: 400px">
      <q-card-section class="row items-center">
        <div class="text-h6 text-weight-bold">Despesas Recorrentes</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div class="text-subtitle2 text-grey-5 q-mb-md">Gerencie as contas que se repetem todo mês.</div>
        
        <q-list dark bordered separator class="border-radius-md bg-grey-9">
          <q-item v-for="exp in expenses" :key="exp.id" class="q-py-md">
            <q-item-section>
              <q-item-label class="text-weight-bold">{{ exp.name }}</q-item-label>
              <q-item-label caption class="text-grey-5">
                Vence dia {{ exp.dueDay }} • Estimado: {{ formatCurrency(exp.estimatedVal) }}
              </q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-btn 
                flat 
                round 
                dense 
                icon="delete" 
                color="negative" 
                @click="$emit('archive', exp.id)"
              >
                <q-tooltip>Arquivar</q-tooltip>
              </q-btn>
            </q-item-section>
          </q-item>
          
          <q-item v-if="expenses.length === 0">
            <q-item-section class="text-center text-grey-6 q-pa-md">
              Nenhuma despesa cadastrada.
            </q-item-section>
          </q-item>
        </q-list>

        <div class="q-mt-xl">
          <div class="text-subtitle2 text-primary q-mb-md">Adicionar Nova</div>
          <div class="column q-gutter-md">
            <q-input 
              v-model="form.name" 
              dark 
              filled 
              label="Nome da Conta" 
              placeholder="ex: Internet, Aluguel"
              dense
            />
            <div class="row q-col-gutter-md">
              <div class="col-6">
                <q-input 
                  v-model.number="form.estimatedVal" 
                  dark 
                  filled 
                  type="number" 
                  label="Valor Estimado" 
                  prefix="R$"
                  dense
                />
              </div>
              <div class="col-6">
                <q-input 
                  v-model.number="form.dueDay" 
                  dark 
                  filled 
                  type="number" 
                  label="Dia Vencimento" 
                  dense
                  :rules="[val => val >= 1 && val <= 31 || 'Dia inválido']"
                />
              </div>
            </div>
            <q-btn 
              unelevated 
              color="primary" 
              label="Cadastrar Despesa" 
              class="text-weight-bold full-width"
              @click="onAdd"
              :disable="!form.name || form.estimatedVal <= 0"
            />
          </div>
        </div>
      </q-card-section>

      <q-card-actions align="right" class="q-pa-md">
        <q-btn flat label="Concluído" color="primary" v-close-popup class="text-weight-bold" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import type { RecurringExpense } from 'src/core/models/recurring-expense';

const props = defineProps<{
  modelValue: boolean;
  expenses: RecurringExpense[];
}>();

const emit = defineEmits(['update:modelValue', 'add', 'archive']);

const form = reactive({
  name: '',
  estimatedVal: 0,
  dueDay: 1
});

const onAdd = () => {
  emit('add', { ...form });
  form.name = '';
  form.estimatedVal = 0;
  form.dueDay = 1;
};

const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(val);
};
</script>
