<script setup>
/**
 * Calculadora de factores de equivalencia con diagrama de flujo, desarrollo paso a paso
 * y gráfico de capital vs. interés.
 */
import { computed, reactive, watch } from 'vue';
import { ArrowRight } from 'lucide-vue-next';
import BaseCard from '@/components/ui/BaseCard.vue';
import NumberField from '@/components/ui/NumberField.vue';
import RangeSlider from '@/components/ui/RangeSlider.vue';
import AnimatedNumber from '@/components/ui/AnimatedNumber.vue';
import AppChart from '@/components/charts/AppChart.vue';
import CashFlowDiagram from './CashFlowDiagram.vue';
import CopyChip from './CopyChip.vue';
import { FACTORS, SYMBOL_NAMES, findFactor } from '@/utils/finance';
import { number, percent } from '@/utils/format';

const props = defineProps({ factor: { type: String, default: 'FP' } });

const state = reactive({ factor: findFactor(props.factor).id, valor: 1000, tasa: 0.05, periodos: 3 });
watch(
  () => props.factor,
  (f) => {
    if (f) state.factor = findFactor(f).id;
  },
);

const def = computed(() => findFactor(state.factor));
const n = computed(() => Math.max(1, Math.round(state.periodos || 1)));
const i = computed(() => state.tasa || 0);
const coef = computed(() => def.value.calc(i.value, n.value));
const resultado = computed(() => state.valor * coef.value);

const bs = (v, d = 2) => `Bs ${number(v, d)}`;
const pct = (v) => percent(v, v * 100 === Math.round(v * 100) ? 0 : 2);
const notation = computed(() => `(${def.value.find}/${def.value.given}; ${pct(i.value)}; ${n.value})`);

/** Flechas del diagrama: el dato en azul petróleo y la incógnita en naranja. */
const flechas = computed(() => {
  const place = (sym, valor, tono) => {
    if (sym === 'P') return [{ t: 0, valor, tono, etiqueta: `P = ${bs(valor, 0)}` }];
    if (sym === 'F') return [{ t: n.value, valor, tono, etiqueta: `F = ${bs(valor, 0)}` }];
    return Array.from({ length: n.value }, (_, k) => ({ t: k + 1, valor, tono, etiqueta: k === 0 ? `A = ${bs(valor, 0)}${n.value > 1 ? ` × ${n.value}` : ''}` : '' }));
  };
  const given = place(def.value.given, state.valor, 'given').map((f) => ({ ...f, arriba: def.value.given !== 'P' ? false : true }));
  const find = place(def.value.find, resultado.value, 'find').map((f) => ({ ...f, arriba: def.value.given === 'P' ? false : true }));
  return [...given, ...find];
});

/** Desarrollo paso a paso con los valores sustituidos. */
const pasos = computed(() => {
  const { id } = def.value;
  const v = number(state.valor, 2);
  const ii = number(i.value, 4);
  const base = `(1 + ${ii})`;
  const pot = number((1 + i.value) ** n.value, 6);
  const sust = {
    FP: `F = ${v} × ${base}^${n.value}`,
    PF: `P = ${v} / ${base}^${n.value}`,
    PA: `P = ${v} × [${base}^${n.value} − 1] / [${ii} × ${base}^${n.value}]`,
    AP: `A = ${v} × [${ii} × ${base}^${n.value}] / [${base}^${n.value} − 1]`,
    FA: `F = ${v} × [${base}^${n.value} − 1] / ${ii}`,
    AF: `A = ${v} × ${ii} / [${base}^${n.value} − 1]`,
  }[id];
  return [
    { t: 'Fórmula', v: def.value.formula },
    { t: 'Sustitución', v: sust },
    { t: `(1 + i)ⁿ`, v: pot },
    { t: `Factor ${notation.value}`, v: number(coef.value, 6) },
    { t: 'Resultado', v: `${def.value.find} = ${v} × ${number(coef.value, 6)} = ${bs(resultado.value)}`, strong: true },
  ];
});

const xl = (v) => String(+v.toFixed(6)).replace('.', ',');
const excel = computed(() => def.value.excel(xl(i.value), n.value, xl(state.valor)));

/** Capital aportado vs. interés ganado en cada periodo. */
const chart = computed(() => {
  const anual = ['A'].includes(def.value.given) || ['A'].includes(def.value.find);
  const P = def.value.given === 'P' ? state.valor : def.value.find === 'P' ? resultado.value : null;
  const A = def.value.given === 'A' ? state.valor : def.value.find === 'A' ? resultado.value : null;
  const labels = [];
  const capital = [];
  const interes = [];
  const Pbase = P ?? state.valor / (1 + i.value) ** n.value; // F dado → equivalente presente
  for (let t = 0; t <= n.value; t++) {
    labels.push(`${t}`);
    let total;
    let cap;
    if (anual && A != null) {
      cap = A * t;
      total = i.value === 0 ? cap : (A * ((1 + i.value) ** t - 1)) / i.value;
    } else {
      cap = Pbase;
      total = Pbase * (1 + i.value) ** t;
    }
    capital.push(cap);
    interes.push(Math.max(0, total - cap));
  }
  return {
    labels,
    datasets: [
      { label: anual ? 'Aportes acumulados' : 'Capital', data: capital, stack: 'v', color: 'var(--chart-1)' },
      { label: 'Interés acumulado', data: interes, stack: 'v', color: 'var(--chart-2)' },
    ],
  };
});

const interesTotal = computed(() => {
  const ds = chart.value.datasets[1].data;
  return ds[ds.length - 1];
});
</script>

<template>
  <div class="fc">
    <BaseCard title="Elige el factor" subtitle="¿Qué conoces y qué quieres encontrar?" class="pick">
      <div class="factor-grid">
        <button
          v-for="f in FACTORS"
          :key="f.id"
          type="button"
          :class="['factor', { on: state.factor === f.id }]"
          @click="state.factor = f.id"
        >
          <span class="notation display">{{ f.find }}/{{ f.given }}</span>
          <span class="flow">
            <b class="sym given">{{ f.given }}</b>
            <ArrowRight :size="13" />
            <b class="sym find">{{ f.find }}</b>
          </span>
          <span class="desc">{{ f.nombre }}</span>
        </button>
      </div>

      <div class="fields">
        <NumberField v-model="state.valor" :label="`${SYMBOL_NAMES[def.given]} (${def.given})`" prefix="Bs" :step="100" :min="0" />
        <RangeSlider v-model="state.tasa" label="Tasa por periodo (i)" :min="0" :max="0.5" :step="0.0025" :display="(v) => percent(v, 2)" />
        <RangeSlider v-model="state.periodos" label="Periodos (n)" :min="1" :max="60" :step="1" :display="(v) => `${Math.round(v)}`" />
      </div>
    </BaseCard>

    <div class="right">
      <div class="hero">
        <div class="hero-top">
          <span class="eyebrow">{{ SYMBOL_NAMES[def.find] }} ({{ def.find }})</span>
          <span class="notation-chip">{{ notation }} = {{ number(coef, 6) }}</span>
        </div>
        <strong class="display big"><AnimatedNumber :value="resultado" :format="(v) => bs(v)" :duration="650" /></strong>
        <div class="hero-foot">
          <span>{{ def.formula }}</span>
          <CopyChip :text="excel" label="Excel" />
        </div>
      </div>

      <BaseCard title="Diagrama de flujo de caja" subtitle="Dato conocido en petróleo · incógnita en naranja">
        <CashFlowDiagram :periodos="n" :flechas="flechas" />
      </BaseCard>

      <div class="grid grid-2 bottom">
        <BaseCard title="Desarrollo paso a paso">
          <ol class="steps">
            <li v-for="(p, k) in pasos" :key="p.t" :class="{ strong: p.strong }" :style="{ '--k': k }">
              <span class="step-t">{{ p.t }}</span>
              <code class="step-v">{{ p.v }}</code>
            </li>
          </ol>
        </BaseCard>
        <BaseCard title="Capital vs. interés" :subtitle="`Interés generado: ${bs(interesTotal, 0)}`">
          <AppChart v-bind="chart" stacked :height="250" />
        </BaseCard>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fc {
  display: grid;
  grid-template-columns: 380px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.pick {
  position: sticky;
  top: 84px;
}

.factor-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.factor {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 12px;
  border-radius: 14px;
  border: 1.5px solid var(--border);
  background: var(--surface-2);
  color: var(--text);
  cursor: pointer;
  text-align: left;
  transition: transform 0.25s var(--ease-spring), border-color 0.2s, background 0.2s, box-shadow 0.2s;
}

.factor:hover {
  transform: translateY(-2px);
  border-color: var(--border-strong);
}

.factor.on {
  border-color: var(--accent);
  background: var(--accent-soft);
  box-shadow: 0 8px 22px -14px var(--accent);
}

.notation {
  font-size: 22px;
  line-height: 1;
}

.factor.on .notation {
  color: var(--accent-strong);
}

.flow {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--text-3);
}

.sym {
  display: inline-grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  font-size: 11px;
  font-family: var(--font-mono);
}

.sym.given {
  background: var(--brand-soft);
  color: var(--brand-text);
}

.sym.find {
  background: var(--accent-soft);
  color: var(--accent-strong);
}

.desc {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-3);
}

.fields {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 18px;
}

.right {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.hero {
  position: relative;
  overflow: hidden;
  padding: 22px 24px;
  border-radius: var(--radius-lg);
  background: var(--hero-bg);
  color: var(--hero-text);
  display: flex;
  flex-direction: column;
  gap: 6px;
  animation: rise 0.5s var(--ease-out) both;
}


.hero-top,
.hero-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  position: relative;
  z-index: 1;
}

.eyebrow {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--hero-muted);
}

.notation-chip {
  font-family: var(--font-mono);
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
}

.big {
  font-size: clamp(30px, 5vw, 44px);
  line-height: 1.05;
  position: relative;
  z-index: 1;
}

.hero-foot span {
  font-family: var(--font-display);
  font-style: italic;
  font-size: 16px;
  color: var(--hero-muted);
}

.steps {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  counter-reset: s;
}

.steps li {
  counter-increment: s;
  display: grid;
  grid-template-columns: 26px minmax(0, 1fr);
  grid-template-rows: auto auto;
  column-gap: 10px;
  padding: 9px 12px;
  border-radius: 12px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  animation: rise 0.4s var(--ease-out) both;
  animation-delay: calc(var(--k) * 60ms);
}

.steps li::before {
  content: counter(s);
  grid-row: span 2;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--brand-soft);
  color: var(--brand-text);
  font-size: 12px;
  font-weight: 800;
}

.steps li.strong {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.steps li.strong::before {
  background: var(--accent);
  color: var(--on-accent);
}

.step-t {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--text-3);
}

.step-v {
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--text);
  overflow-wrap: anywhere;
}

@media (max-width: 1400px) {
  .bottom {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 1100px) {
  .fc {
    grid-template-columns: minmax(0, 1fr);
  }

  .pick {
    position: static;
  }

  .factor-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .factor-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
