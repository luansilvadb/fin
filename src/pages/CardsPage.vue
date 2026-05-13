<template>
  <q-page class="q-pa-md bg-black text-white">
    <!-- Header -->
    <div class="row items-center q-mb-xl">
      <div class="col">
        <h1 class="text-h3 text-weight-bold q-ma-none gradient-text">
          Cartões Compartilhados
        </h1>
        <p class="text-grey-5 q-mt-sm">
          Gerencie gastos variáveis e transparência de uso.
        </p>
      </div>
      <div class="col-auto">
        <q-btn
          color="primary"
          icon="add"
          label="Novo Cartão"
          class="border-radius-md"
          @click="showCardDialog = true"
        />
      </div>
    </div>

    <!-- Cards List -->
    <div class="row q-col-gutter-lg">
      <div
        v-for="card in cardStore.cards"
        :key="card.id"
        class="col-12 col-md-6 col-lg-4"
      >
        <q-card dark bordered class="bg-grey-10 border-radius-lg shadow-4">
          <q-card-section>
            <div class="row items-center no-wrap">
              <q-icon name="credit_card" color="primary" size="md" />
              <div class="q-ml-md">
                <div class="text-h6 text-weight-bold">{{ card.name }}</div>
                <div class="text-caption text-grey-5">
                  Dono: {{ getMemberName(card.holderId) }}
                </div>
              </div>
              <q-space />
              <q-btn
                flat
                round
                dense
                icon="add"
                color="primary"
                @click="openTransactionDialog(card.id)"
              >
                <q-tooltip>Lançar Gasto</q-tooltip>
              </q-btn>
            </div>

            <q-separator dark class="q-my-md" />

            <!-- Member Usage Summary -->
            <div class="text-subtitle2 q-mb-sm text-grey-5 uppercase-tracking">
              Uso neste Mês
            </div>
            <div
              v-for="(amount, memberId) in memberUsage[card.id]"
              :key="memberId"
              class="row items-center q-mb-xs"
            >
              <div class="col">{{ getMemberName(memberId) }}</div>
              <div class="col-auto text-weight-bold">
                {{ formatCurrency(amount) }}
              </div>
            </div>
            <div
              v-if="
                Object.keys(memberUsage[card.id] || {}).length === 0
              "
              class="text-caption text-grey-6 italic"
            >
              Nenhum gasto este mês.
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Transactions Table -->
    <div class="q-mt-xl">
      <h2 class="text-h4 text-weight-bold q-mb-md">Transações Recentes</h2>
      <q-table
        :rows="cardStore.transactions"
        :columns="columns"
        row-key="id"
        dark
        flat
        bordered
        class="bg-grey-10 border-radius-lg"
        :loading="cardStore.loading"
        no-data-label="Nenhuma transação encontrada para este mês."
      >
        <template v-slot:body-cell-memberId="props">
          <q-td :props="props">
            <q-badge :color="props.value ? 'primary' : 'secondary'">
              {{
                props.value ? getMemberName(props.value) : '🏠 Compartilhado'
              }}
            </q-badge>
          </q-td>
        </template>
        <template v-slot:body-cell-amount="props">
          <q-td :props="props" class="text-weight-bold">
            {{ formatCurrency(props.value) }}
          </q-td>
        </template>
        <template v-slot:body-cell-actions="props">
          <q-td :props="props">
            <q-btn
              flat
              round
              dense
              icon="delete"
              color="negative"
              size="sm"
              @click="deleteTransaction(props.row.id)"
            />
          </q-td>
        </template>
      </q-table>
    </div>

    <!-- Dialogs -->
    <CardDialog v-model="showCardDialog" @saved="onDataChange" />
    <TransactionDialog
      v-model="showTransactionDialog"
      :initial-card-id="selectedCardId"
      @saved="onDataChange"
    />
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, watch } from 'vue';
import { useCardStore } from 'src/stores/card-store';
import { useHouseholdStore } from 'src/stores/household-store';
import { useQuasar, date } from 'quasar';
import CardDialog from 'src/components/CardDialog.vue';
import TransactionDialog from 'src/components/TransactionDialog.vue';

const cardStore = useCardStore();
const householdStore = useHouseholdStore();
const $q = useQuasar();

const showCardDialog = ref(false);
const showTransactionDialog = ref(false);
const selectedCardId = ref('');
const memberUsage = reactive<Record<string, Record<string, number>>>({});

const columns = [
  {
    name: 'date',
    label: 'Data',
    field: 'date',
    format: (val: Date) => date.formatDate(val, 'DD/MM/YYYY'),
    align: 'left' as const,
  },
  {
    name: 'description',
    label: 'Descrição',
    field: 'description',
    align: 'left' as const,
  },
  {
    name: 'card',
    label: 'Cartão',
    field: (row: any) =>
      cardStore.cards.find((c) => c.id === row.cardId)?.name || 'Desconhecido',
    align: 'left' as const,
  },
  {
    name: 'memberId',
    label: 'Beneficiário',
    field: 'memberId',
    align: 'center' as const,
  },
  { name: 'amount', label: 'Valor', field: 'amount', align: 'right' as const },
  { name: 'actions', label: '', field: 'id', align: 'right' as const },
];

onMounted(async () => {
  if (householdStore.currentHousehold?.id) {
    await loadAll();
  }
});

async function loadAll() {
  const hId = householdStore.currentHousehold!.id;
  const now = new Date();
  await Promise.all([
    cardStore.loadCards(hId),
    cardStore.loadTransactions(hId, now.getMonth() + 1, now.getFullYear()),
  ]);
  await calculateAllUsages();
}

async function calculateAllUsages() {
  const now = new Date();
  const m = now.getMonth() + 1;
  const y = now.getFullYear();

  for (const card of cardStore.cards) {
    memberUsage[card.id] = await cardStore.getMemberUsage(
      card.id,
      m,
      y,
      householdStore.members,
      householdStore.currentHousehold?.splitMode as any,
    );
  }
}

function getMemberName(id: string) {
  const member = householdStore.members.find((m) => m.id === id);
  return member?.displayName || member?.userId.split('@')[0] || 'Desconhecido';
}

function formatCurrency(val: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(val);
}

function openTransactionDialog(cardId: string) {
  selectedCardId.value = cardId;
  showTransactionDialog.value = true;
}

async function onDataChange() {
  await loadAll();
}

async function deleteTransaction(id: string) {
  $q.dialog({
    title: 'Confirmar Exclusão',
    message: 'Deseja realmente excluir esta transação?',
    cancel: true,
    persistent: true,
    dark: true,
  }).onOk(async () => {
    try {
      await cardStore.deleteTransaction(id);
      await calculateAllUsages();
      $q.notify({ type: 'positive', message: 'Transação excluída' });
    } catch (err) {
      $q.notify({ type: 'negative', message: 'Erro ao excluir' });
    }
  });
}
</script>

<style scoped>
.gradient-text {
  background: linear-gradient(45deg, #fff 30%, #666 90%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.uppercase-tracking {
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-size: 0.7rem;
}
.border-radius-lg {
  border-radius: 16px;
}
.border-radius-md {
  border-radius: 8px;
}
</style>
