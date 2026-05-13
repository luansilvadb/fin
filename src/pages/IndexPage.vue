<template>
  <q-page class="q-pa-lg bg-dark text-white">
    <div v-if="household" class="max-width-container">
      <div class="row q-col-gutter-lg">
        <div class="col-12 col-md-6">
          <h2 class="text-h4 text-weight-bold q-my-none q-mb-xl text-primary">
            {{ household.name }}
          </h2>
          
          <div class="q-mb-xl">
            <InviteCodeCard :invite-code="household.inviteCode" />
          </div>

          <q-card dark bordered class="bg-grey-10 border-radius-lg shadow-4">
            <q-card-section>
              <div class="text-overline text-grey-5">CONFIGURAÇÕES DO LAR</div>
              <div class="row items-center q-mt-sm">
                <q-icon name="balance" color="grey-5" size="20px" class="q-mr-sm" />
                <div class="text-body1">
                  Modo de Divisão: 
                  <q-badge :label="household.splitMode === 'EQUAL' ? 'Igualitária' : 'Percentual'" color="primary" />
                </div>
              </div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-md-6">
          <MembersList :members="members" />
        </div>
      </div>
    </div>
    <div v-else class="flex flex-center" style="height: 80vh">
      <q-spinner-dots size="40px" color="primary" />
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useHouseholdStore } from 'src/stores/household-store';
import InviteCodeCard from 'src/components/InviteCodeCard.vue';
import MembersList from 'src/components/MembersList.vue';

const householdStore = useHouseholdStore();

const household = computed(() => householdStore.currentHousehold);
const members = computed(() => householdStore.members);
</script>

<style scoped lang="scss">
.max-width-container {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
