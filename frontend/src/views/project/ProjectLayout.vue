<script setup>
import { onBeforeUnmount, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import LoadingState from '@/components/feedback/LoadingState.vue';
import CelebrationBurst from '@/components/feedback/CelebrationBurst.vue';
import { useWorkspaceStore } from '@/stores/workspace';
import { useToastStore } from '@/stores/toast';

const route = useRoute();
const router = useRouter();
const ws = useWorkspaceStore();
const toast = useToastStore();
const burst = ref(0);

const load = async () => {
  await ws.open(route.params.id);
  if (!ws.projectId && ws.error?.status === 404) {
    toast.error('El proyecto no existe');
    router.replace('/');
  }
};
load();

/** Celebra cuando un cambio vuelve viable al proyecto. */
watch(
  () => ws.results?.resumen.dictamen.viable,
  (now, before) => {
    if (now && before === false) {
      burst.value += 1;
      toast.success('¡El proyecto ahora es viable!');
    }
  },
);

onBeforeUnmount(() => ws.flush());
</script>

<template>
  <div class="project-layout">
    <CelebrationBurst :trigger="burst" />
    <LoadingState v-if="!ws.ready" :error="ws.error" @retry="load" />
    <RouterView v-else v-slot="{ Component }">
      <Transition name="page" mode="out-in">
        <component :is="Component" :key="route.name" />
      </Transition>
    </RouterView>
  </div>
</template>

<style scoped>
.project-layout {
  position: relative;
}
</style>
