<template>
  <q-page class="flex flex-center bg-dark text-white q-pa-md">
    <div class="onboarding-card q-pa-xl shadow-10 border-radius-lg">
      <div class="text-center q-mb-xl">
        <q-icon name="home" size="64px" color="primary" class="q-mb-md" />
        <h1 class="text-h4 text-weight-bold q-my-none">Bem-vindo ao DIVI</h1>
        <p class="text-subtitle1 text-grey-5 q-mt-sm">Gestão financeira transparente para o seu lar.</p>
      </div>

      <div class="row q-col-gutter-lg justify-center">
        <div class="col-12 col-sm-6">
          <q-card class="action-card cursor-pointer" @click="showCreateDialog = true">
            <q-card-section class="text-center q-pa-lg">
              <q-icon name="add_circle" size="48px" color="primary" />
              <div class="text-h6 q-mt-md">Criar um Lar</div>
              <p class="text-caption text-grey-5 q-mt-sm">Inicie um novo grupo para sua família ou república.</p>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-6">
          <q-card class="action-card cursor-pointer" @click="showJoinDialog = true">
            <q-card-section class="text-center q-pa-lg">
              <q-icon name="group_add" size="48px" color="secondary" />
              <div class="text-h6 q-mt-md">Entrar com Código</div>
              <p class="text-caption text-grey-5 q-mt-sm">Use um código de convite enviado por um membro.</p>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>

    <!-- Create Dialog -->
    <q-dialog v-model="showCreateDialog" persistent>
      <q-card style="min-width: 350px" class="bg-dark text-white">
        <q-card-section>
          <div class="text-h6">Criar Novo Lar</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-input
            v-model="newHouseholdName"
            label="Nome do Lar"
            dark
            filled
            class="q-mb-md"
            placeholder="Ex: Família Silva"
            autofocus
            @keyup.enter="onCreate"
          />
          <div class="text-caption text-grey-5 q-mb-sm">Modo de Divisão Padrão</div>
          <q-btn-toggle
            v-model="splitMode"
            spread
            no-caps
            rounded
            unelevated
            toggle-color="primary"
            color="grey-9"
            :options="[
              { label: 'Igualitária', value: 'EQUAL' },
              { label: 'Percentual', value: 'PERCENTAGE' }
            ]"
          />
        </q-card-section>

        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat label="Cancelar" v-close-popup color="grey-5" />
          <q-btn unelevated color="primary" label="Criar" @click="onCreate" :loading="loading" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Join Dialog -->
    <q-dialog v-model="showJoinDialog" persistent>
      <q-card style="min-width: 350px" class="bg-dark text-white">
        <q-card-section>
          <div class="text-h6">Entrar em um Lar</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-input
            v-model="inviteCode"
            label="Código de Convite"
            dark
            filled
            mask="AAAAAA"
            hint="Código de 6 caracteres"
            placeholder="ABCDEF"
            autofocus
            @keyup.enter="onJoin"
          />
        </q-card-section>

        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat label="Cancelar" v-close-popup color="grey-5" />
          <q-btn unelevated color="secondary" label="Entrar" @click="onJoin" :loading="loading" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from 'src/stores/auth-store';
import { useHouseholdStore } from 'src/stores/household-store';
import { useQuasar } from 'quasar';

const $q = useQuasar();
const router = useRouter();
const authStore = useAuthStore();
const householdStore = useHouseholdStore();

const showCreateDialog = ref(false);
const showJoinDialog = ref(false);

const newHouseholdName = ref('');
const splitMode = ref<'EQUAL' | 'PERCENTAGE'>('EQUAL');
const inviteCode = ref('');

const loading = computed(() => householdStore.loading);

async function onCreate() {
  if (!newHouseholdName.value) {
    $q.notify({ type: 'warning', message: 'Por favor, insira o nome do lar.' });
    return;
  }
  try {
    await householdStore.createHousehold(
      newHouseholdName.value,
      authStore.user!.id,
      splitMode.value
    );
    $q.notify({ type: 'positive', message: 'Lar criado com sucesso!' });
    router.push('/');
  } catch (err: any) {
    $q.notify({ type: 'negative', message: `Erro: ${err.message}` });
  }
}

async function onJoin() {
  if (!inviteCode.value) {
    $q.notify({ type: 'warning', message: 'Por favor, insira o código.' });
    return;
  }
  try {
    await householdStore.joinByCode(inviteCode.value, authStore.user!.id);
    $q.notify({ type: 'positive', message: 'Você entrou no lar!' });
    router.push('/');
  } catch (err: any) {
    $q.notify({ type: 'negative', message: `Erro: ${err.message}` });
  }
}
</script>

<style lang="scss" scoped>
.onboarding-card {
  max-width: 800px;
  width: 100%;
  background: rgba(30, 30, 30, 0.8);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
}

.action-card {
  background: rgba(45, 45, 45, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.05);
  transition: all 0.3s ease;
  height: 100%;
  border-radius: 12px;

  &:hover {
    transform: translateY(-8px);
    background: rgba(60, 60, 60, 0.8);
    border-color: var(--q-primary);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
  }
}
</style>
