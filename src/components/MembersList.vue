<template>
  <div class="members-list">
    <div class="text-h6 q-mb-md flex items-center text-white">
      <q-icon name="groups" color="primary" class="q-mr-sm" />
      Membros do Lar ({{ members.length }})
    </div>
    
    <q-list dark bordered separator class="border-radius-lg overflow-hidden bg-grey-10 shadow-4">
      <q-item v-for="member in members" :key="member.id" class="q-py-md">
        <q-item-section avatar>
          <q-avatar color="primary" text-color="white" font-size="18px">
            {{ getInitials(member.userId) }}
          </q-avatar>
        </q-item-section>

        <q-item-section>
          <q-item-label class="text-weight-bold text-white">
            {{ member.userId.split('@')[0] }}
          </q-item-label>
          <q-item-label caption class="text-grey-5">
            {{ member.role === 'ADMIN' ? 'Administrador' : 'Membro' }}
          </q-item-label>
        </q-item-section>

        <q-item-section side>
          <q-badge v-if="member.role === 'ADMIN'" color="primary" label="Admin" class="q-pa-xs" />
          <q-badge v-else color="grey-8" label="Membro" class="q-pa-xs" />
        </q-item-section>
      </q-item>
    </q-list>
  </div>
</template>

<script setup lang="ts">
import { Member } from 'src/core/models/member';

defineProps<{
  members: Member[];
}>();

function getInitials(userId: string) {
  // Simple initials logic for now
  return userId.substring(0, 1).toUpperCase();
}
</script>

<style scoped>
.members-list {
  width: 100%;
}
</style>
