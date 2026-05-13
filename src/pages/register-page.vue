<template>
  <q-page class="flex flex-center">
    <div class="login-container">
      <q-card class="q-pa-md">
        <q-card-section class="text-center q-pb-none">
          <div class="logo-area q-mb-md">
            <q-icon name="person_add" size="64px" color="primary" />
            <h1 class="text-h4 text-weight-bold q-mt-sm q-mb-none">Criar Conta</h1>
            <p class="text-subtitle2 text-grey-5">Junte-se ao DIVI para gerenciar seu lar</p>
          </div>
        </q-card-section>
        <q-card-section>
          <q-form @submit="onSubmit" class="q-gutter-md">
            <q-input
              v-model="email"
              label="Email"
              type="email"
              outlined
              autocomplete="email"
              :rules="[(val) => !!val || 'Email é obrigatório']"
              color="primary"
            >
              <template v-slot:prepend> <q-icon name="email" /> </template>
            </q-input>
            <q-input
              v-model="password"
              label="Senha"
              type="password"
              outlined
              autocomplete="new-password"
              :rules="[
                (val) => !!val || 'Senha é obrigatória',
                (val) => val.length >= 6 || 'A senha deve ter pelo menos 6 caracteres',
              ]"
              color="primary"
            >
              <template v-slot:prepend> <q-icon name="lock" /> </template>
            </q-input>
            <q-input
              v-model="confirmPassword"
              label="Confirmar Senha"
              type="password"
              outlined
              autocomplete="new-password"
              :rules="[
                (val) => !!val || 'Confirmação é obrigatória',
                (val) => val === password || 'As senhas não coincidem',
              ]"
              color="primary"
            >
              <template v-slot:prepend> <q-icon name="lock_clock" /> </template>
            </q-input>
            <div class="q-mt-xl">
              <q-btn
                label="Cadastrar"
                type="submit"
                color="primary"
                class="full-width"
                size="lg"
                unelevated
                :loading="loading"
              />
            </div>
          </q-form>
        </q-card-section>
        <q-card-section class="text-center q-pt-none">
          <p class="text-grey-6">
            Já tem uma conta?
            <router-link to="/login" class="text-primary text-weight-bold no-decoration"
              >Entrar</router-link
            >
          </p>
        </q-card-section>
        <q-banner v-if="error" class="bg-negative text-white q-ma-md rounded-borders">
          <template v-slot:avatar> <q-icon name="error" /> </template> {{ errorMessage }}
        </q-banner>
      </q-card>
    </div>
  </q-page>
</template>
<script setup lang="ts">
import { ref, computed } from 'vue';
import { useAuthStore } from 'src/stores/auth-store';
import { useRouter } from 'vue-router';
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const authStore = useAuthStore();
const router = useRouter();
const loading = computed(() => authStore.loading);
const error = computed(() => authStore.error);
const errorMessage = computed(() => {
  if (!error.value) return '';
  return error.value.message || 'Ocorreu um erro ao cadastrar.';
});
const onSubmit = async () => {
  try {
    await authStore.register(email.value, password.value);
    void router.push('/');
  } catch (_err) {
    // Erro já tratado pela store
  }
};
</script>
<style scoped>
.login-container {
  width: 100%;
  max-width: 420px;
  padding: 20px;
}
.no-decoration {
  text-decoration: none;
}
.rounded-borders {
  border-radius: 10px;
}
</style>
