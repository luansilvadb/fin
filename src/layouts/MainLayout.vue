<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="toggleLeftDrawer" />

        <q-toolbar-title> Quasar App </q-toolbar-title>

        <div>Quasar v{{ $q.version }}</div>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item-label header> Essential Links </q-item-label>

        <EssentialLink v-for="link in linksList" :key="link.title" v-bind="link" />
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from 'src/stores/auth-store';
import { useHouseholdStore } from 'src/stores/household-store';
import EssentialLink, { type EssentialLinkProps } from 'components/EssentialLink.vue';

const authStore = useAuthStore();
const householdStore = useHouseholdStore();
const router = useRouter();
const route = useRoute();

const linksList: EssentialLinkProps[] = [
  {
    title: 'Início',
    caption: 'Painel Geral',
    icon: 'dashboard',
    link: '/',
  },
  {
    title: 'Meu Lar',
    caption: 'Membros e Configurações',
    icon: 'home',
    link: '/',
  },
  {
    title: 'Contas do Mês',
    caption: 'Despesas Recorrentes',
    icon: 'receipt_long',
    link: '/bills',
  },
];

const leftDrawerOpen = ref(false);

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}

async function checkHousehold() {
  if (authStore.isAuthenticated && !householdStore.hasHousehold) {
    await householdStore.loadHousehold(authStore.user!.id);
    if (!householdStore.hasHousehold && route.path !== '/onboarding') {
      router.push('/onboarding');
    }
  }
}

onMounted(async () => {
  await authStore.initSession();
  await checkHousehold();
});

watch(
  () => authStore.isAuthenticated,
  async (isAuth) => {
    if (isAuth) await checkHousehold();
  }
);

</script>
