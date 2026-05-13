<template>
  <q-dialog v-model="show" persistent>
    <q-card style="min-width: 350px" class="bg-dark text-white border-radius-lg">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">Novo Cartão</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section>
        <q-form @submit="onSubmit" class="q-gutter-md">
          <q-input
            v-model="form.name"
            label="Nome do Cartão (ex: Nubank João)"
            dark
            filled
            :rules="[(val) => !!val || 'Nome é obrigatório']"
          />

          <q-select
            v-model="form.holderId"
            label="Dono do Cartão"
            dark
            filled
            :options="memberOptions"
            emit-value
            map-options
            :rules="[(val) => !!val || 'Dono é obrigatório']"
          />

          <div class="row justify-end q-mt-md">
            <q-btn label="Cancelar" flat v-close-popup />
            <q-btn
              label="Salvar"
              type="submit"
              color="primary"
              :loading="loading"
            />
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
import { useQuasar } from 'quasar';

const props = defineProps<{
  modelValue: boolean;
}>();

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
  name: '',
  holderId: '',
});

const memberOptions = computed(() =>
  householdStore.members.map((m) => ({
    label: m.displayName || m.userId.split('@')[0],
    value: m.id,
  })),
);

async function onSubmit() {
  if (!householdStore.currentHousehold?.id) return;

  loading.value = true;
  try {
    await cardStore.createCard({
      householdId: householdStore.currentHousehold.id,
      name: form.value.name,
      holderId: form.value.holderId,
    });
    $q.notify({
      type: 'positive',
      message: 'Cartão cadastrado com sucesso!',
    });
    emit('saved');
    show.value = false;
    form.value = { name: '', holderId: '' };
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: 'Erro ao cadastrar cartão',
    });
  } finally {
    loading.value = false;
  }
}
</script>
