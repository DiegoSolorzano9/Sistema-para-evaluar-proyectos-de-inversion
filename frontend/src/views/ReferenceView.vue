<script setup>
/**
 * Herramientas: calculadoras (factores, VPN/TIR, crédito) y biblioteca de fórmulas.
 * El estado vive en la URL (?tab, ?h, ?f, ?m) para poder enlazar y usar "Probar".
 */
import { computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { BookOpenText, Calculator, Landmark, LineChart, Repeat } from 'lucide-vue-next';
import PageHeader from '@/components/ui/PageHeader.vue';
import SegmentedTabs from '@/components/ui/SegmentedTabs.vue';
import FactorCalculator from '@/components/reference/FactorCalculator.vue';
import CashFlowEvaluator from '@/components/reference/CashFlowEvaluator.vue';
import LoanCalculator from '@/components/reference/LoanCalculator.vue';
import FormulaLibrary from '@/components/reference/FormulaLibrary.vue';
import { setCurrency } from '@/utils/format';

const route = useRoute();
const router = useRouter();

const tabs = [
  { value: 'calculadora', label: 'Calculadora', icon: Calculator },
  { value: 'formulas', label: 'Biblioteca de fórmulas', icon: BookOpenText },
];

const herramientas = [
  { id: 'factores', titulo: 'Factores de equivalencia', detalle: 'F/P, P/F, P/A, A/P, F/A, A/F', icon: Repeat, tono: 'accent' },
  { id: 'flujos', titulo: 'VPN, TIR y recuperación', detalle: 'Evalúa cualquier flujo de caja', icon: LineChart, tono: 'brand' },
  { id: 'credito', titulo: 'Crédito y amortización', detalle: 'Método francés o alemán', icon: Landmark, tono: 'saffron' },
];

const setQuery = (patch) => router.replace({ query: { ...route.query, ...patch } });

const tab = computed({
  get: () => (route.query.tab === 'formulas' ? 'formulas' : 'calculadora'),
  set: (v) => setQuery({ tab: v }),
});
const herramienta = computed(() => (herramientas.some((h) => h.id === route.query.h) ? route.query.h : 'factores'));
const factor = computed(() => String(route.query.f ?? 'FP'));
const metodo = computed(() => String(route.query.m ?? 'frances'));

onMounted(() => setCurrency('Bs'));

/** Desde una ficha de la biblioteca: abre la calculadora con esa fórmula. */
function probar({ herramienta: h, factor: f, metodo: m }) {
  setQuery({ tab: 'calculadora', h, f: f ?? route.query.f, m: m ?? route.query.m });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
</script>

<template>
  <div class="stack">
    <PageHeader
      eyebrow="Herramientas"
      title="Fórmulas y calculadora"
      description="Resuelve ejercicios de valor del dinero en el tiempo, evalúa flujos y arma tablas de crédito. Cada fórmula trae su equivalente en Excel."
    />
    <SegmentedTabs v-model="tab" :options="tabs" />

    <Transition name="slide" mode="out-in">
      <div v-if="tab === 'calculadora'" key="c" class="stack">
        <div class="tools">
          <button
            v-for="(h, k) in herramientas"
            :key="h.id"
            type="button"
            :class="['tool', `tone-${h.tono}`, { on: herramienta === h.id }]"
            :style="{ '--k': k }"
            @click="setQuery({ h: h.id })"
          >
            <span class="t-icon"><component :is="h.icon" :size="20" /></span>
            <span class="t-text">
              <strong>{{ h.titulo }}</strong>
              <small>{{ h.detalle }}</small>
            </span>
          </button>
        </div>

        <Transition name="slide" mode="out-in">
          <FactorCalculator v-if="herramienta === 'factores'" key="f" :factor="factor" />
          <CashFlowEvaluator v-else-if="herramienta === 'flujos'" key="v" />
          <LoanCalculator v-else key="l" :metodo="metodo" />
        </Transition>
      </div>

      <FormulaLibrary v-else key="b" @probar="probar" />
    </Transition>
  </div>
</template>

<style scoped>
.tools {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.tool {
  --tone: var(--brand);
  --tone-soft: var(--brand-soft);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--border);
  background: var(--surface);
  color: var(--text);
  text-align: left;
  font: inherit;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  animation: rise 0.45s var(--ease-out) both;
  animation-delay: calc(var(--k) * 60ms);
  transition: transform 0.25s var(--ease-spring), border-color 0.2s, background 0.2s, box-shadow 0.2s;
}

.tool:hover {
  transform: translateY(-2px);
  border-color: var(--tone);
}

.tool.on {
  border-color: var(--tone);
  background: var(--tone-soft);
  box-shadow: 0 12px 26px -18px var(--tone);
}

.tone-accent {
  --tone: var(--accent);
  --on-tone: var(--on-accent);
  --tone-soft: var(--accent-soft);
}

.tone-saffron {
  --tone: var(--saffron);
  --tone-soft: var(--saffron-soft);
}

.t-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 13px;
  background: var(--tone-soft);
  color: var(--tone);
  transition: background 0.2s, color 0.2s, transform 0.3s var(--ease-spring);
}

.tool.on .t-icon {
  background: var(--tone);
  color: var(--on-tone, #fff);
  transform: rotate(-6deg) scale(1.05);
}

.t-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.t-text strong {
  font-size: 14px;
}

.t-text small {
  font-size: 12px;
  color: var(--text-3);
}

@media (max-width: 760px) {
  .tools {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
