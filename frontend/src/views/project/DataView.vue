<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import PageHeader from '@/components/ui/PageHeader.vue';
import AnimatedNumber from '@/components/ui/AnimatedNumber.vue';
import { dataSteps } from '@/components/editor/steps';
import { useProject } from '@/composables/useProject';
import { money, percent } from '@/utils/format';

const { ws, inputs, results } = useProject();
const route = useRoute();
const router = useRouter();

const tab = computed({
  get: () => (dataSteps.some((s) => s.id === route.query.s) ? route.query.s : dataSteps[0].id),
  set: (s) => router.replace({ query: { s } }),
});
const active = computed(() => dataSteps.find((s) => s.id === tab.value));
const ep = computed(() => results.value.escenarioPuro);
</script>

<template>
  <div class="stack">
    <PageHeader eyebrow="Datos" title="Datos del proyecto" description="Todo es editable. Cada cambio recalcula el modelo y se guarda automáticamente." />

    <div class="live">
      <div class="live-item">
        <span>VPN</span>
        <strong :class="['num', ep.vpn >= 0 ? 'pos' : 'neg']"><AnimatedNumber :value="ep.vpn" :format="(v) => money(v, { decimals: 0 })" :duration="500" /></strong>
      </div>
      <div class="live-item">
        <span>TIR</span>
        <strong class="num"><AnimatedNumber :value="ep.tir" :format="(v) => percent(v, 1)" :duration="500" /></strong>
      </div>
      <div class="live-item">
        <span>Inversión</span>
        <strong class="num"><AnimatedNumber :value="results.ingenieria.inversion.total" :format="(v) => money(v, { decimals: 0 })" :duration="500" /></strong>
      </div>
      <div class="live-item">
        <span>Estado</span>
        <strong :class="results.resumen.dictamen.viable ? 'pos' : 'neg'">{{ results.resumen.dictamen.viable ? 'Viable' : 'No viable' }}</strong>
      </div>
      <span v-if="ws.calculating" class="pulse-dot" />
    </div>

    <div class="layout">
      <nav class="side-tabs">
        <button v-for="(s, i) in dataSteps" :key="s.id" :class="['side-tab', { on: tab === s.id }]" :style="{ '--i': i }" @click="tab = s.id">
          <span class="ic"><component :is="s.icon" :size="17" /></span>
          <span class="txt">
            <strong>{{ s.title }}</strong>
            <small>{{ s.desc }}</small>
          </span>
        </button>
      </nav>
      <section class="panel">
        <Transition name="slide" mode="out-in">
          <component :is="active.component" :key="active.id" :inputs="inputs" />
        </Transition>
      </section>
    </div>
  </div>
</template>

<style scoped>
.live {
  position: sticky;
  top: calc(var(--header-h) + 10px);
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 28px;
  padding: 12px 20px;
  border-radius: 16px;
  background: color-mix(in srgb, var(--side-bg) 94%, transparent);
  color: var(--side-text-strong);
  box-shadow: var(--shadow-lg);
  backdrop-filter: blur(10px);
  flex-wrap: wrap;
}

.live-item span {
  display: block;
  font-size: 10.5px;
  font-weight: 750;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--side-text);
}

.live-item strong {
  font-size: 17px;
}

.live .pos {
  color: #6ee7b7;
}

.live .neg {
  color: #ffa494;
}

.pulse-dot {
  margin-left: auto;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--accent);
  color: var(--accent);
  animation: pulse-ring 1s ease-out infinite;
}

.layout {
  display: grid;
  grid-template-columns: 250px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.side-tabs {
  position: sticky;
  top: calc(var(--header-h) + 90px);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.side-tab {
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid transparent;
  background: transparent;
  cursor: pointer;
  transition: all 0.25s var(--ease-out);
  animation: rise 0.4s var(--ease-out) both;
  animation-delay: calc(var(--i) * 40ms);
}

.side-tab:hover {
  background: var(--surface);
  border-color: var(--border);
}

.side-tab.on {
  background: var(--surface);
  border-color: var(--brand);
  box-shadow: 0 0 0 3px var(--brand-soft);
}

.ic {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: var(--surface-2);
  color: var(--text-2);
  flex-shrink: 0;
  transition: all 0.25s;
}

.on .ic {
  background: var(--brand);
  color: #fff;
}

.txt strong {
  display: block;
  font-size: 13.5px;
}

.txt small {
  font-size: 11.5px;
  color: var(--text-3);
}

.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: 24px;
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  min-width: 0;
}

@media (max-width: 1000px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .side-tabs {
    position: static;
    flex-direction: row;
    overflow-x: auto;
  }

  .txt small {
    display: none;
  }

  .side-tab {
    flex-shrink: 0;
  }
}
</style>
