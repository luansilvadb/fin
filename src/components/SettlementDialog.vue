<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:model-value', $event)">
    <q-card style="min-width: 400px">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">Registrar Acerto (Pagamento)</div>
        <q-space /> <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>
      <q-card-section class="q-pa-lg">
        <p class="text-grey-5 q-mb-lg">
          Use este formulário para registrar quando você transfere dinheiro diretamente para outro
          membro (ex: via PIX) para quitar sua parte das dívidas.
        </p>
        <q-form @submit="onSubmit" class="q-gutter-md">
          <q-select
            v-model="targetMemberId"
            :options="memberOptions"
            label="Para quem você pagou?"
            filled
            emit-value
            map-options
            :rules="[(val) => !!val || 'Obrigatório']"
          >
            <template v-slot:option="scope">
              <q-item v-bind="scope.itemProps">
                <q-item-section avatar>
                  <q-avatar color="primary" text-color="white" size="32px">
                    {{ scope.opt.label.charAt(0) }}
                  </q-avatar>
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ scope.opt.label }}</q-item-label>
                </q-item-section>
              </q-item>
            </template>
          </q-select>
          <q-input
            v-model.number="amount"
            type="number"
            label="Valor do Acerto (R$)"
            filled
            step="0.01"
            :rules="[(val) => val > 0 || 'Valor deve ser maior que zero']"
          >
            <template v-slot:prepend> <span class="text-subtitle1">R$</span> </template>
          </q-input>
          <div class="row justify-end q-mt-lg">
            <q-btn flat label="Cancelar" color="grey-5" v-close-popup />
            <q-btn
              unelevated
              label="Registrar Acerto"
              color="primary"
              type="submit"
              :loading="loading"
            />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useHouseholdStore } from 'src/stores/household-store';
import { useAuthStore } from 'src/stores/auth-store';
import { useBalanceStore } from 'src/stores/balance-store';
import { useQuasar } from 'quasar';
import type { MemberBalance } from 'src/core/services/balance-service';

const props = defineProps<{ modelValue: boolean; targetMember: MemberBalance | null }>();
const emit = defineEmits(['update:model-value', 'success']);

const $q = useQuasar();
const householdStore = useHouseholdStore();
const authStore = useAuthStore();
const balanceStore = useBalanceStore();

const targetMemberId = ref<string | null>(null);
const amount = ref<number>(0);
const loading = ref(false);

const currentMember = computed(() => {
  return householdStore.members.find((m) => m.userId === authStore.user?.id);
});

const memberOptions = computed(() => {
  return householdStore.members
    .filter((m) => m.id !== currentMember.value?.id)
    .map((m) => ({
      label: m.displayName?.split('@')[0] ?? m.userId.substring(0, 8),
      value: m.id,
    }));
});

watch(
  () => props.targetMember,
  (newVal) => {
    if (newVal) {
      targetMemberId.value = newVal.memberId;
      // Set amount to the debt if they are in debt, otherwise 0
      amount.value = newVal.netBalance > 0 ? newVal.netBalance : 0;
    }
  },
  { immediate: true },
);

async function onSubmit() {
  if (!currentMember.value || !targetMemberId.value || !householdStore.currentHousehold) return;
  loading.value = true;
  try {
    await balanceStore.registerSettlement({
      householdId: householdStore.currentHousehold.id,
      fromMemberId: currentMember.value.id,
      toMemberId: targetMemberId.value,
      amount: amount.value,
    });
    $q.notify({ type: 'positive', message: 'Acerto registrado com sucesso!', position: 'top' });
    emit('success');
    emit('update:model-value', false);
  } catch (err: unknown) {
    $q.notify({
      type: 'negative',
      message: 'Erro ao registrar acerto: ' + (err instanceof Error ? err.message : String(err)),
      position: 'top',
    });
  } finally {
    loading.value = false;
  }
}
</script>
