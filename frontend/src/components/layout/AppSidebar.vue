<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { BookOpen, FolderKanban, Plus } from 'lucide-vue-next';
import { projectSections } from '@/router';
import { useUiStore } from '@/stores/ui';
import { useWorkspaceStore } from '@/stores/workspace';

const ui = useUiStore();
const ws = useWorkspaceStore();
const route = useRoute();

const inProject = computed(() => !!route.params.id && !!ws.projectId);

const groups = computed(() => {
  const map = new Map();
  projectSections.forEach((s) => {
    if (!map.has(s.meta.group)) map.set(s.meta.group, []);
    map.get(s.meta.group).push(s);
  });
  return [...map.entries()].map(([name, items]) => ({ name, items }));
});

const initials = computed(() =>
  (ws.nombre || '?')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase(),
);

const to = (path) => `/p/${route.params.id}${path ? `/${path}` : ''}`;
const close = () => (ui.sidebarOpen = false);
</script>

<template>
  <aside :class="['sidebar', { open: ui.sidebarOpen }]">
    <RouterLink to="/" class="brand" @click="close">
      <span class="logo">
        <svg viewBox="0 0 32 32" width="22" height="22"><path d="M7 22l5-6 4 3 8-10" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none" /><circle cx="24" cy="9" r="3" fill="var(--accent)" /></svg>
      </span>
      <span>
        <strong class="display">Evalúa</strong>
        <small>Proyectos de inversión</small>
      </span>
    </RouterLink>

    <nav>
      <div class="group">
        <RouterLink to="/" class="nav-item" exact-active-class="active" @click="close">
          <FolderKanban :size="18" :stroke-width="2" />
          <span class="nav-text">Mis proyectos</span>
        </RouterLink>
        <RouterLink to="/nuevo" class="nav-item" exact-active-class="active" @click="close">
          <Plus :size="18" :stroke-width="2" />
          <span class="nav-text">Nuevo proyecto</span>
        </RouterLink>
      </div>

      <Transition name="fade-up">
        <div v-if="inProject" class="project-block">
          <div class="project-chip">
            <span class="avatar">{{ initials }}</span>
            <span class="chip-text">
              <strong>{{ ws.nombre }}</strong>
              <small>{{ ws.inputs?.proyecto.sector || 'Proyecto' }} · {{ ws.horizonte }} años</small>
            </span>
          </div>
          <div v-for="g in groups" :key="g.name" class="group">
            <span class="group-name">{{ g.name }}</span>
            <RouterLink
              v-for="item in g.items"
              :key="item.name"
              :to="to(item.path)"
              class="nav-item"
              exact-active-class="active"
              @click="close"
            >
              <component :is="item.meta.icon" :size="18" :stroke-width="2" />
              <span class="nav-text">{{ item.meta.title }}</span>
              <span v-if="item.meta.short" class="tag">{{ item.meta.short }}</span>
            </RouterLink>
          </div>
        </div>
      </Transition>

      <div class="group bottom">
        <span class="group-name">Herramientas</span>
        <RouterLink to="/formulas" class="nav-item" exact-active-class="active" @click="close">
          <BookOpen :size="18" :stroke-width="2" />
          <span class="nav-text">Fórmulas y calculadora</span>
        </RouterLink>
      </div>
    </nav>
  </aside>
  <Transition name="scrim">
    <div v-if="ui.sidebarOpen" class="scrim" @click="close" />
  </Transition>
</template>

<style scoped>
.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  width: var(--sidebar-w);
  background: var(--side-bg);
  border-right: 1px solid var(--side-border);
  color: var(--side-text);
  display: flex;
  flex-direction: column;
  padding: 20px 14px;
  z-index: 30;
  transition: transform 0.35s var(--ease-out);
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 2px 8px 22px;
  color: var(--side-text-strong);
}

.logo {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  color: var(--side-text-strong);
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid var(--side-border);
  transition: transform 0.4s var(--ease-spring);
}

.brand:hover .logo {
  transform: rotate(-8deg) scale(1.06);
}

.brand strong {
  display: block;
  font-size: 21px;
  line-height: 1;
}

.brand small {
  font-size: 11.5px;
  color: var(--side-text);
}

nav {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.group.bottom {
  margin-top: auto;
}

.group-name {
  font-size: 10.5px;
  font-weight: 750;
  color: color-mix(in srgb, var(--side-text) 70%, transparent);
  text-transform: uppercase;
  letter-spacing: 0.12em;
  padding: 0 12px 6px;
}

.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 11px;
  height: 38px;
  padding: 0 12px;
  border-radius: 11px;
  color: var(--side-text);
  font-weight: 600;
  font-size: 13.5px;
  transition: background 0.2s, color 0.2s, transform 0.2s var(--ease-out);
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.06);
  color: var(--side-text-strong);
  transform: translateX(2px);
}

.nav-item.active {
  background: rgba(255, 255, 255, 0.1);
  color: var(--side-text-strong);
}

.nav-item.active::before {
  content: '';
  position: absolute;
  left: -14px;
  top: 9px;
  bottom: 9px;
  width: 4px;
  border-radius: 0 4px 4px 0;
  background: var(--accent);
  animation: pop 0.35s var(--ease-spring);
}

.nav-item.active svg {
  color: var(--accent);
}

.nav-text {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tag {
  font-size: 10px;
  font-weight: 750;
  padding: 2px 7px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.07);
  color: var(--side-text);
}

.active .tag {
  background: var(--accent);
  color: var(--on-accent);
}

.project-block {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.project-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--side-border);
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 13px;
  color: var(--on-accent);
  background: var(--accent);
  flex-shrink: 0;
}

.chip-text {
  min-width: 0;
}

.chip-text strong {
  display: block;
  color: var(--side-text-strong);
  font-size: 13.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chip-text small {
  font-size: 11.5px;
}

.fade-up-enter-active {
  transition: all 0.4s var(--ease-out);
}

.fade-up-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.scrim {
  display: none;
}

@media (max-width: 960px) {
  .sidebar {
    transform: translateX(-100%);
    box-shadow: var(--shadow-lg);
  }

  .sidebar.open {
    transform: none;
  }

  .scrim {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(7, 16, 18, 0.45);
    backdrop-filter: blur(2px);
    z-index: 25;
  }

  .scrim-enter-active,
  .scrim-leave-active {
    transition: opacity 0.3s;
  }

  .scrim-enter-from,
  .scrim-leave-to {
    opacity: 0;
  }
}
</style>
