<script setup>
/**
 * Evaluador rápido de flujos: VPN, TIR, PRC y perfil del VPN según la tasa.
 * Los flujos se editan en celdas; se pueden agregar o quitar periodos.
 */
import { computed, reactive } from 'vue';
import { Minus, Plus, RotateCcw } from 'lucide-vue-next';
import BaseCard from '@/components/ui/BaseCard.vue';
import RangeSlider from '@/components/ui/RangeSlider.vue';
import AnimatedNumber from '@/components/ui/AnimatedNumber.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import AppChart from '@/components/charts/AppChart.vue';
import CashFlowDiagram from './CashFlowDiagram.vue';
import CopyChip from './CopyChip.vue';
import { cumulative, irr, npv, payback } from '@/utils/finance';
import { money, number, percent } from '@/utils/format';

const EJEMPLO = [-1000, 400, 400, 400];
const state = reactive({ flujos: [...EJEMPLO], tmar: 0.1 });

const vpn = computed(() => npv(state.tmar, state.flujos));
const tir = computed(() => irr(state.flujos));
const prc = computed(() => payback(state.flujos));
const acumulado = computed(() => cumulative(state.flujos));
const viable = computed(() => vpn.value > 0);

const addPeriod = () => state.flujos.push(state.flujos.at(-1) > 0 ? state.flujos.at(-1) : 100);
const removePeriod = () => state.flujos.length > 2 && state.flujos.pop();
const reset = () => {
  state.flujos = [...EJEMPLO];
  state.tmar = 0.1;
};
const setFlow = (k, raw) => {
  const v = Number(String(raw).replace(',', '.'));
  state.flujos[k] = Number.isFinite(v) ? v : 0;
};

const flechas = computed(() =>
  state.flujos.map((v, t) => ({
    t,
    valor: v,
    tono: v >= 0 ? 'pos' : 'neg',
    arriba: v >= 0,
    etiqueta: state.flujos.length <= 9 || t === 0 || t === state.flujos.length - 1 ? number(v, 0) : '',
  })),
);

/** Perfil del VPN: cómo cambia al variar la tasa de descuento (cruza cero en la TIR). */
const perfil = computed(() => {
  const top = Math.max(0.3, (tir.value ?? 0.2) * 1.8, state.tmar * 1.5);
  const pasos = 24;
  const tasas = Array.from({ length: pasos + 1 }, (_, k) => (top * k) / pasos);
  return {
    labels: tasas.map((r) => percent(r, 0)),
    datasets: [
      { label: 'VPN', data: tasas.map((r) => npv(r, state.flujos)), type: 'line', fill: true, points: false, color: 'var(--chart-1)' },
    ],
  };
});

const flujoChart = computed(() => ({
  labels: state.flujos.map((_, t) => `${t}`),
  datasets: [
    { label: 'Flujo', data: state.flujos, signColors: true },
    { label: 'Acumulado', data: acumulado.value, type: 'line', order: -1, color: 'var(--chart-3)' },
  ],
}));

const xl = (v) => String(+v.toFixed(6)).replace('.', ',');
const excelVpn = computed(() => `=VNA(${xl(state.tmar)}; ${state.flujos.slice(1).map(xl).join('; ')}) + (${xl(state.flujos[0])})`);
const excelTir = computed(() => `=TIR({${state.flujos.map(xl).join('; ')}})`);
</script>

<template>
  <div class="ev">
    <BaseCard title="Flujos de caja" subtitle="Escribe el flujo neto de cada periodo (el periodo 0 suele ser la inversión)">
      <template #actions>
        <button type="button" class="btn-icon" title="Quitar periodo" @click="removePeriod"><Minus :size="16" /></button>
        <button type="button" class="btn-icon" title="Agregar periodo" @click="addPeriod"><Plus :size="16" /></button>
        <button type="button" class="btn-icon" title="Restablecer ejemplo" @click="reset"><RotateCcw :size="15" /></button>
      </template>
      <TransitionGroup name="list" tag="div" class="cells">
        <label v-for="(v, k) in state.flujos" :key="k" :class="['cell', v < 0 ? 'neg' : 'pos']">
          <span class="cell-t">{{ k }}</span>
          <input class="cell-input" type="number" :value="v" step="50" @input="setFlow(k, $event.target.value)" />
        </label>
      </TransitionGroup>
      <div class="tmar">
        <RangeSlider v-model="state.tmar" label="Tasa de descuento (TMAR)" :min="0" :max="0.6" :step="0.0025" :display="(v) => percent(v, 2)" />
      </div>
      <CashFlowDiagram :periodos="state.flujos.length - 1" :flechas="flechas" :formato="(v) => number(v, 0)" />
    </BaseCard>

    <div class="side">
      <div :class="['verdict', viable ? 'ok' : 'ko']">
        <div class="v-head">
          <span class="eyebrow">Valor presente neto</span>
          <StatusBadge :tone="viable ? 'positive' : 'negative'" dot pulse>{{ viable ? 'Viable' : 'No viable' }}</StatusBadge>
        </div>
        <strong class="display big"><AnimatedNumber :value="vpn" :format="(v) => money(v)" :duration="600" /></strong>
        <div class="metrics">
          <div>
            <span>TIR</span>
            <strong>{{ tir == null ? 'n/d' : percent(tir, 2) }}</strong>
            <small :class="tir != null && tir > state.tmar ? 'up' : 'down'">{{ tir == null ? 'sin cambio de signo' : tir > state.tmar ? '> TMAR' : '≤ TMAR' }}</small>
          </div>
          <div>
            <span>Recuperación</span>
            <strong>{{ prc == null ? 'No recupera' : `${number(prc, 2)} per.` }}</strong>
            <small>interpolada</small>
          </div>
        </div>
        <div class="copies">
          <CopyChip :text="excelVpn" label="VPN" />
          <CopyChip :text="excelTir" label="TIR" />
        </div>
      </div>

      <BaseCard title="Perfil del VPN" subtitle="El VPN cae al subir la tasa; cruza cero en la TIR">
        <AppChart v-bind="perfil" :legend="false" :height="190" />
      </BaseCard>
      <BaseCard title="Flujo y acumulado">
        <AppChart v-bind="flujoChart" :height="190" />
      </BaseCard>
    </div>
  </div>
</template>

<style scoped>
.ev {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.cells {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 8px;
}

.cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px;
  border-radius: 12px;
  border: 1.5px solid var(--border);
  background: var(--surface-2);
  transition: border-color 0.2s, transform 0.2s var(--ease-spring);
}

.cell:focus-within {
  border-color: var(--brand);
  transform: translateY(-2px);
}

.cell.neg {
  box-shadow: inset 3px 0 0 var(--negative);
}

.cell.pos {
  box-shadow: inset 3px 0 0 var(--positive);
}

.cell-t {
  font-size: 11px;
  font-weight: 800;
  color: var(--text-3);
  font-family: var(--font-mono);
}

.cell-input {
  width: 100%;
  min-width: 0;
}

.tmar {
  margin: 16px 0 6px;
}

.side {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.verdict {
  padding: 20px 22px;
  border-radius: var(--radius-lg);
  color: var(--hero-text);
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: var(--hero-bg);
  transition: background 0.4s;
  animation: rise 0.5s var(--ease-out) both;
}

.verdict.ko {
  background: var(--hero-negative-bg);
}

.v-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.eyebrow {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--hero-muted);
}

.big {
  font-size: clamp(28px, 4vw, 40px);
  line-height: 1.05;
}

.metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.metrics div {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
}

.metrics span {
  font-size: 11px;
  font-weight: 700;
  color: var(--hero-muted);
}

.metrics strong {
  font-size: 18px;
}

.metrics small {
  font-size: 11px;
  color: var(--hero-muted);
}

.metrics small.up {
  color: #6ee7b7;
}

.metrics small.down {
  color: #ffa494;
}

.copies {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: flex-start;
}

@media (max-width: 1100px) {
  .ev {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
