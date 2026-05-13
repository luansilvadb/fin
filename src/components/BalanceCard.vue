<template>
  <q-card class="balance-card q-mb-md">
    <q-card-section class="row items-center no-wrap">
      <q-item-section avatar>
        <q-avatar :color="isDebt ? 'negative' : 'positive'" text-color="white" size="48px">
          <q-icon :name="isDebt ? 'trending_down' : 'trending_up'" />
        </q-avatar>
      </q-item-section>
      <q-item-section>
        <q-item-label class="text-h6 text-weight-bold">
          {{ memberName.split('@')[0] }}
        </q-item-label>
        <q-item-label
          caption
          :class="isDebt ? 'text-negative' : 'text-positive'"
          class="text-weight-medium"
        >
          {{ isDebt ? 'Deve para a casa' : 'Tem crédito na casa' }}
        </q-item-label>
      </q-item-section>
      <q-item-section side>
        <div class="text-h5 text-weight-bolder" :class="isDebt ? 'text-negative' : 'text-positive'">
          {{ formatCurrency(Math.abs(balance)) }}
        </div>
      </q-item-section>
    </q-card-section>
    <q-separator inset />
    <q-card-actions align="right">
      <q-btn flat color="grey-5" label="Ver Detalhes" size="sm" @click="$emit('details')" />
      <q-btn
        v-if="isDebt"
        unelevated
        color="primary"
        label="Fazer Acerto"
        size="sm"
        @click="$emit('settle')"
      />
    </q-card-actions>
  </q-card>
</template>
<script setup lang="ts">
import { computed } from 'vue';
const props = defineProps<{ memberName: string; balance: number }>();
defineEmits(['details', 'settle']);
const isDebt = computed(() => props.balance > 0);
function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}
</script>
<style scoped lang="scss">
.balance-card {
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.4);
  }
}
</style>
