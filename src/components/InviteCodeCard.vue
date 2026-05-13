<template>
  <q-card class="bg-grey-10 text-white border-radius-lg overflow-hidden shadow-8">
    <q-card-section class="q-pa-lg">
      <div class="row items-center justify-between">
        <div>
          <div class="text-overline text-primary text-weight-bold">CÓDIGO DE CONVITE</div>
          <div class="text-h4 text-weight-bolder letter-spacing-lg q-mt-xs font-mono">
            {{ inviteCode }}
          </div>
        </div>
        <q-btn
          round
          unelevated
          color="primary"
          icon="content_copy"
          @click="copyCode"
          class="shadow-2"
        >
          <q-tooltip>Copiar código</q-tooltip>
        </q-btn>
      </div>
      <p class="text-caption text-grey-5 q-mt-md q-mb-none">
        Compartilhe este código com as pessoas que moram com você para que elas entrem no seu Lar.
      </p>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { copyToClipboard, useQuasar } from 'quasar';

const props = defineProps<{
  inviteCode: string;
}>();

const $q = useQuasar();

function copyCode() {
  copyToClipboard(props.inviteCode)
    .then(() => {
      $q.notify({
        type: 'positive',
        message: 'Código copiado!',
        timeout: 1000,
        position: 'top'
      });
    })
    .catch(() => {
      $q.notify({
        type: 'negative',
        message: 'Erro ao copiar código.',
        position: 'top'
      });
    });
}
</script>

<style scoped lang="scss">
.letter-spacing-lg {
  letter-spacing: 6px;
}
.font-mono {
  font-family: 'Courier New', Courier, monospace;
}
</style>
