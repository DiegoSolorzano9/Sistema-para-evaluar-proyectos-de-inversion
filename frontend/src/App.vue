<script setup>
import AppSidebar from '@/components/layout/AppSidebar.vue';
import AppHeader from '@/components/layout/AppHeader.vue';
import ToastHost from '@/components/feedback/ToastHost.vue';
</script>

<template>
  <AppSidebar />
  <div class="shell">
    <AppHeader />
    <main class="main">
      <RouterView v-slot="{ Component, route }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.matched[0]?.path === '/p/:id' ? route.params.id : route.fullPath" />
        </Transition>
      </RouterView>
    </main>
  </div>
  <ToastHost />
</template>

<style scoped>
.shell {
  margin-left: var(--sidebar-w);
  min-height: 100vh;
}

.main {
  padding: 28px 32px 56px;
  max-width: 1400px;
  margin: 0 auto;
}

@media (max-width: 960px) {
  .shell {
    margin-left: 0;
  }

  .main {
    padding: 20px 16px 48px;
  }
}
</style>
