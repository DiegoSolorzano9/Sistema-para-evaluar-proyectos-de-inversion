<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { Check, CloudOff, LoaderCircle, Menu, Moon, PencilLine, Sun } from 'lucide-vue-next';
import { useUiStore } from '@/stores/ui';
import { useWorkspaceStore } from '@/stores/workspace';

const route = useRoute();
const ui = useUiStore();
const ws = useWorkspaceStore();

const inProject = computed(() => !!route.params.id && ws.projectId === route.params.id);

const save = computed(() => {
  if (ws.error) return { icon: CloudOff, text: 'Sin conexión', tone: 'negative' };
  switch (ws.saveState) {
    case 'pending':
      return { icon: PencilLine, text: 'Cambios sin guardar', tone: 'warning' };
    case 'saving':
      return { icon: LoaderCircle, text: 'Guardando…', tone: 'brand', spin: true };
    case 'error':
      return { icon: CloudOff, text: 'Error al guardar', tone: 'negative' };
    default:
      return { icon: Check, text: 'Guardado', tone: 'positive' };
  }
});
</script>

<template>
  <header class="header">
    <button class="btn btn-ghost btn-icon menu" aria-label="Abrir menú" @click="ui.sidebarOpen = true">
      <Menu :size="19" />
    </button>
    <div class="crumb">
      <RouterLink v-if="inProject" :to="`/p/${route.params.id}`" class="project">{{ ws.nombre }}</RouterLink>
      <span v-if="inProject" class="sep">/</span>
      <span class="current">{{ route.meta.title }}</span>
    </div>

    <div class="right">
      <Transition name="swap" mode="out-in">
        <span v-if="inProject" :key="save.text" :class="['save', `tone-${save.tone}`]">
          <component :is="save.icon" :size="14" :class="{ spin: save.spin }" />
          <span class="save-text">{{ save.text }}</span>
        </span>
      </Transition>
      <span v-if="inProject && ws.calculating" class="calc" title="Recalculando"><span /><span /><span /></span>
      <button class="btn btn-ghost btn-icon theme" :aria-label="ui.theme === 'dark' ? 'Tema claro' : 'Tema oscuro'" @click="ui.toggleTheme()">
        <Transition name="rotate" mode="out-in">
          <Sun v-if="ui.theme === 'dark'" key="sun" :size="18" />
          <Moon v-else key="moon" :size="18" />
        </Transition>
      </button>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 20;
  height: var(--header-h);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 32px;
  background: color-mix(in srgb, var(--bg) 80%, transparent);
  backdrop-filter: blur(12px) saturate(1.4);
  border-bottom: 1px solid var(--border);
}

.crumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  min-width: 0;
}

.project {
  color: var(--text-2);
  font-weight: 600;
  white-space: nowrap;
}

.project:hover {
  color: var(--brand-text);
}

.sep {
  color: var(--border-strong);
}

.current {
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 12px;
}

.save {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 650;
  border: 1px solid var(--border);
  background: var(--surface);
}

.tone-positive {
  color: var(--positive);
}

.tone-warning {
  color: var(--warning);
}

.tone-brand {
  color: var(--brand-text);
}

.tone-negative {
  color: var(--negative);
}

.spin {
  animation: spin 0.9s linear infinite;
}

.calc {
  display: inline-flex;
  gap: 3px;
}

.calc span {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
  animation: bounce 0.9s infinite ease-in-out;
}

.calc span:nth-child(2) {
  animation-delay: 0.12s;
}

.calc span:nth-child(3) {
  animation-delay: 0.24s;
}

@keyframes bounce {
  0%,
  80%,
  100% {
    transform: scale(0.5);
    opacity: 0.4;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

.swap-enter-active,
.swap-leave-active {
  transition: all 0.2s var(--ease-out);
}

.swap-enter-from {
  opacity: 0;
  transform: translateY(5px);
}

.swap-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}

.rotate-enter-active,
.rotate-leave-active {
  transition: all 0.25s var(--ease-out);
}

.rotate-enter-from {
  opacity: 0;
  transform: rotate(-90deg) scale(0.6);
}

.rotate-leave-to {
  opacity: 0;
  transform: rotate(90deg) scale(0.6);
}

.menu {
  display: none;
}

@media (max-width: 960px) {
  .menu {
    display: inline-flex;
  }

  .header {
    padding: 0 12px;
  }
}

@media (max-width: 640px) {
  .save-text,
  .project,
  .sep {
    display: none;
  }
}
</style>
