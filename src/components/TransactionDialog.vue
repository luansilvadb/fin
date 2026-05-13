<template>
  <q-dialog v-model="show" persistent>
    <q-card style="min-width: 350px">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">Novo Gasto no Cartão</div>
        <q-space /> <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>
      <q-card-section>
        <q-form @submit="onSubmit" class="q-gutter-md">
          <q-select
            v-model="form.cardId"
            label="Cartão Utilizado"
            filled
            :options="cardOptions"
            emit-value
            map-options
            :rules="[(val) => !!val || 'Cartão é obrigatório']"
          />
          <q-input
            v-model="form.description"
            label="Descrição (ex: Mercado, Uber)"
            filled
            :rules="[(val) => !!val || 'Descrição é obrigatória']"
          />
          <div class="row q-col-gutter-sm">
            <q-input
              v-model.number="form.amount"
              label="Valor"
              type="number"
              step="0.01"
              filled
              class="col-6"
              :rules="[(val) => !!val || 'Valor é obrigatório']"
            >
              <template v-slot:prepend>R$</template>
            </q-input>
            <q-input
              v-model="form.date"
              label="Data"
              type="date"
              filled
              class="col-6"
              :rules="[(val) => !!val || 'Data é obrigatória']"
            />
          </div>
          <q-select
            v-model="form.memberId"
            label="Quem se beneficiou?"
            filled
            :options="beneficiaryOptions"
            emit-value
            map-options
            hint="Deixe em branco para dividir entre todos (Household)"
          />
          <q-select
            v-model="form.category"
            label="Categoria"
            filled
            :options="categories"
            :rules="[(val) => !!val || 'Categoria é obrigatória']"
          />
          <div class="row justify-end q-mt-md">
            <q-btn label="Cancelar" flat v-close-popup />
            <q-btn label="Lançar" type="submit" color="primary" :loading="loading" />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
<script setup lang="ts">
import { ref, computed } from 'vue';
import { useHouseholdStore } from 'src/stores/household-store';
import { useCardStore } from 'src/stores/card-store';
import { useQuasar, date } from 'quasar';
const props = defineProps<{ modelValue: boolean; initialCardId?: string }>();
const emit = defineEmits(['update:modelValue', 'saved']);
const $q = useQuasar();
const householdStore = useHouseholdStore();
const cardStore = useCardStore();
const show = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});
const loading = ref(false);
const form = ref({
  cardId: props.initialCardId || '',
  memberId: null as string | null,
  amount: 0,
  description: '',
  category: 'Mercado',
  date: date.formatDate(Date.now(), 'YYYY-MM-DD'),
});
const cardOptions = computed(() => cardStore.cards.map((c) => ({ label: c.name, value: c.id })));
const beneficiaryOptions = computed(() => {
  const options = householdStore.members.map((m) => ({
    label: m.displayName || m.userId.split('@')[0],
    value: m.id,
  }));
  return [{ label: '🏠 Dividir entre todos', value: null }, ...options];
});
const categories = ['Mercado', 'Lazer', 'Saúde', 'Transporte', 'Educação', 'Moradia', 'Outros'];
async function onSubmit() {
  loading.value = true;
  try {
    await cardStore.registerTransaction({
      cardId: form.value.cardId,
      memberId: form.value.memberId,
      amount: form.value.amount,
      description: form.value.description,
      category: form.value.category,
      date: new Date(form.value.date),
    });
    $q.notify({ type: 'positive', message: 'Gasto lançado com sucesso!' });
    emit('saved');
    show.value = false;
    form.value = {
      cardId: '',
      memberId: null,
      amount: 0,
      description: '',
      category: 'Mercado',
      date: date.formatDate(Date.now(), 'YYYY-MM-DD'),
    };
  } catch (_err) {
    $q.notify({ type: 'negative', message: 'Erro ao lançar gasto' });
  } finally {
    loading.value = false;
  }
}
</script>
