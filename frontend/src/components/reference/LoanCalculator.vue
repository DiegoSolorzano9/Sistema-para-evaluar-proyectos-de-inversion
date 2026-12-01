<script setup>
/** Calculadora de crédito: tabla de amortización francesa o alemana con gráfico de la cuota. */
import { computed, reactive, watch } from 'vue';
import BaseCard from '@/components/ui/BaseCard.vue';
import NumberField from '@/components/ui/NumberField.vue';
import RangeSlider from '@/components/ui/RangeSlider.vue';
import SegmentedTabs from '@/components/ui/SegmentedTabs.vue';
import AnimatedNumber from '@/components/ui/AnimatedNumber.vue';
import AppChart from '@/components/charts/AppChart.vue';
import CopyChip from './CopyChip.vue';
import { loanSchedule } from '@/utils/finance';
import { money, number, percent } from '@/utils/format';

const props = defineProps({ metodo: { type: String, default: 'frances' } });
const state = reactive({ monto: 10000, tasa: 0.12, plazo: 5, metodo: props.metodo === 'aleman' ? 'aleman' : 'frances' });
watch(
  () => props.metodo,
  (m) => {
    if (m) state.metodo = m === 'aleman' ? 'aleman' : 'frances';
  },
);

const metodos = [
  { value: 'frances', label: 'Francés' },
  { value: 'aleman', label: 'Alemán' },
];

const tabla = computed(() => loanSchedule({ monto: state.monto || 0, tasa: state.tasa || 0, plazo: state.plazo || 1, metodo: state.metodo }));
const otro = computed(() => loanSchedule({ monto: state.monto || 0, tasa: state.tasa || 0, plazo: state.plazo || 1, metodo: state.metodo === 'frances' ? 'aleman' : 'frances' }));
const ahorro = computed(() => otro.value.totales.interes - tabla.value.totales.interes);

const chart = computed(() => ({
  labels: tabla.value.filas.map((f) => `${f.periodo}`),
  datasets: [
    { label: 'Amortización', data: tabla.value.filas.map((f) => f.amortizacion), stack: 'c', color: 'var(--chart-1)' },
    { label: 'Interés', data: tabla.value.filas.map((f) => f.interes), stack: 'c', color: 'var(--chart-2)' },
    { label: 'Saldo', data: tabla.value.filas.map((f) => f.saldo), type: 'line', order: -1, dashed: true, color: 'var(--chart-3)' },
  ],
}));

const xl = (v) => String(+v.toFixed(6)).replace('.', ',');
const excel = computed(() =>
  state.metodo === 'frances' ? `=PAGO(${xl(state.tasa)}; ${Math.round(state.plazo)}; -${xl(state.monto)})` : `=${xl(state.monto)}/${Math.round(state.plazo)}`,
);
</script>

<template>
  <div class="lc">
    <BaseCard title="Datos del crédito" :subtitle="state.metodo === 'frances' ? 'Cuota constante; el interés baja y la amortización sube' : 'Amortización constante; la cuota baja cada periodo'">
      <div class="fields">
        <SegmentedTabs v-model="state.metodo" :options="metodos" />
        <NumberField v-model="state.monto" label="Monto del préstamo" prefix="Bs" :step="1000" :min="0" />
        <RangeSlider v-model="state.tasa" label="Tasa por periodo" :min="0" :max="0.4" :step="0.0025" :display="(v) => percent(v, 2)" />
        <RangeSlider v-model="state.plazo" label="Número de cuotas" :min="1" :max="30" :step="1" :display="(v) => `${Math.round(v)}`" />
      </div>
      <div class="sum">
        <div class="tile brand">
          <span>{{ state.metodo === 'frances' ? 'Cuota constante' : 'Primera cuota' }}</span>
          <strong class="display"><AnimatedNumber :value="tabla.filas[0]?.cuota ?? 0" :format="(v) => money(v)" :duration="500" /></strong>
        </div>
        <div class="tile">
          <span>Interés total</span>
          <strong>{{ money(tabla.totales.interes) }}</strong>
        </div>
        <div class="tile">
          <span>Total pagado</span>
          <strong>{{ money(tabla.totales.cuota) }}</strong>
        </div>
        <div :class="['tile', ahorro >= 0 ? 'good' : 'bad']">
          <span>Frente al método {{ state.metodo === 'frances' ? 'alemán' : 'francés' }}</span>
          <strong>{{ ahorro >= 0 ? 'Ahorra' : 'Paga' }} {{ money(Math.abs(ahorro)) }}</strong>
        </div>
      </div>
      <CopyChip :text="excel" label="Excel" tone="plain" />
    </BaseCard>

    <div class="right">
      <BaseCard title="Composición de cada cuota" subtitle="Amortización a capital + interés sobre el saldo">
        <AppChart v-bind="chart" stacked :height="260" />
      </BaseCard>
      <BaseCard title="Tabla de amortización" flush>
        <div class="table-wrap">
          <table class="tbl">
            <thead>
              <tr><th>Periodo</th><th class="num">Cuota</th><th class="num">Interés</th><th class="num">Amortización</th><th class="num">Saldo</th></tr>
            </thead>
            <TransitionGroup name="list" tag="tbody">
              <tr v-for="f in tabla.filas" :key="f.periodo">
                <td class="per">{{ f.periodo }}</td>
                <td class="num strong">{{ number(f.cuota, 2) }}</td>
                <td class="num">{{ number(f.interes, 2) }}</td>
                <td class="num">{{ number(f.amortizacion, 2) }}</td>
                <td class="num">{{ number(f.saldo, 2) }}</td>
              </tr>
            </TransitionGroup>
            <tfoot>
              <tr>
                <td>Total</td>
                <td class="num">{{ number(tabla.totales.cuota, 2) }}</td>
                <td class="num">{{ number(tabla.totales.interes, 2) }}</td>
                <td class="num">{{ number(tabla.totales.amortizacion, 2) }}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </BaseCard>
    </div>
  </div>
</template>

<style scoped>
.lc {
  display: grid;
  grid-template-columns: 380px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.fields {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.sum {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin: 18px 0 14px;
}

.tile {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--surface-2);
  border: 1px solid var(--border);
}

.tile > span {
  font-size: 11px;
  font-weight: 700;
  color: var(--text-3);
}

.tile strong {
  font-size: 15px;
}

.tile.brand {
  grid-column: span 2;
  background: var(--hero-bg);
  border: none;
  color: var(--hero-text);
}

.tile.brand > span {
  color: var(--hero-muted);
}

.tile.brand strong {
  font-size: 28px;
}

.tile.good strong {
  color: var(--positive);
}

.tile.bad strong {
  color: var(--negative);
}

.right {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.table-wrap {
  overflow-x: auto;
}

.tbl {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.tbl th,
.tbl td {
  padding: 9px 16px;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}

.tbl th {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-3);
  text-align: left;
}

.tbl .num {
  text-align: right;
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.tbl .per {
  font-weight: 800;
  color: var(--text-3);
}

.tbl .strong {
  font-weight: 700;
  color: var(--text);
}

.tbl tbody tr {
  transition: background 0.15s;
}

.tbl tbody tr:hover {
  background: var(--surface-2);
}

.tbl tfoot td {
  font-weight: 800;
  border-bottom: none;
  background: var(--surface-2);
}

@media (max-width: 1100px) {
  .lc {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
