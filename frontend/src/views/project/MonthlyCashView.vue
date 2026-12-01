<script setup>
import { computed, ref } from 'vue';
import { AlertTriangle, Landmark, PiggyBank, TrendingDown } from 'lucide-vue-next';
import PageHeader from '@/components/ui/PageHeader.vue';
import BaseCard from '@/components/ui/BaseCard.vue';
import KpiCard from '@/components/ui/KpiCard.vue';
import FinTable from '@/components/ui/FinTable.vue';
import SegmentedTabs from '@/components/ui/SegmentedTabs.vue';
import AppChart from '@/components/charts/AppChart.vue';
import { useProject } from '@/composables/useProject';
import { money, MONTHS, moneyCompact } from '@/utils/format';

const { inputs, results } = useProject();
const caja = computed(() => results.value.cajaMensual);
const pick = (key) => caja.value.meses.map((m) => m[key]);
const conCredito = computed(() => caja.value.cuotaAnio1 > 0);
const monthName = (m) => (m == null ? '—' : MONTHS[Math.round(m) - 1] ?? '—');

/** Escenario mostrado en el termómetro: A (sin crédito) o B (con crédito). */
const escenario = ref('A');
const escenarios = computed(() => [
  { value: 'A', label: 'Sin crédito (A)' },
  ...(conCredito.value ? [{ value: 'B', label: 'Con crédito (B)' }] : []),
]);
const saldoKey = computed(() => (escenario.value === 'B' && conCredito.value ? 'saldoConCredito' : 'saldo'));

const kpis = computed(() => {
  const c = caja.value;
  return [
    { label: 'Capital de trabajo inicial', value: c.capitalTrabajo, format: (v) => money(v, { decimals: 0 }), tone: 'brand', icon: PiggyBank, hint: 'Liquidez incluida en la inversión' },
    {
      label: 'Déficit máximo sin crédito',
      value: c.deficitMaximo,
      format: (v) => money(v, { decimals: 0 }),
      tone: c.deficitMaximo > 0 ? 'negative' : 'positive',
      icon: AlertTriangle,
      hint: c.deficitMaximo > 0 ? `Desde ${monthName(c.primerMesDeficit)} · aporte de los socios` : 'Sin déficit en el Año 1',
    },
    {
      label: 'Déficit máximo con crédito',
      value: conCredito.value ? c.deficitMaximoConCredito : 0,
      format: (v) => (conCredito.value ? money(v, { decimals: 0 }) : '—'),
      tone: !conCredito.value ? 'brand' : c.deficitMaximoConCredito > 0 ? 'negative' : 'positive',
      icon: Landmark,
      hint: conCredito.value ? `Incluye la cuota: ${money(c.cuotaAnio1 / 12, { decimals: 0 })} al mes` : 'El proyecto no usa crédito',
    },
    { label: 'Flujo operativo Año 1', value: c.totales.flujoOperativo, format: (v) => money(v, { decimals: 0 }), tone: c.totales.flujoOperativo >= 0 ? 'positive' : 'negative', icon: TrendingDown, spark: pick('acumulado'), hint: c.primerMesPositivo ? `Positivo desde ${monthName(c.primerMesPositivo)}` : 'Ningún mes positivo' },
  ];
});

const balanceChart = computed(() => ({
  labels: MONTHS,
  datasets: [
    { label: 'Saldo sin crédito', data: pick('saldo'), type: 'line', fill: true, order: -2, color: 'var(--chart-1)' },
    ...(conCredito.value ? [{ label: 'Saldo con crédito', data: pick('saldoConCredito'), type: 'line', dashed: true, order: -1, color: 'var(--chart-5)' }] : []),
    { label: 'Flujo operativo del mes', data: pick('flujoOperativo'), signColors: true },
  ],
}));

const mixChart = computed(() => ({
  labels: MONTHS,
  datasets: [
    { label: 'Personal', data: pick('personal'), stack: 'o', color: 'var(--chart-1)' },
    { label: 'Fijos', data: pick('fijos'), stack: 'o', color: 'var(--chart-4)' },
    { label: 'Variables', data: pick('variable'), stack: 'o', color: 'var(--chart-2)' },
    { label: 'Ingresos', data: pick('ingresos'), type: 'line', order: -1, color: 'var(--chart-3)' },
  ],
}));

const rows = computed(() => [
  ...(results.value.ingenieria.mercado.derivarDemanda
    ? [{ label: 'Clientes activos', cells: [...inputs.value.ingresos.distribucionMensual.map((v) => String(v)), ''], kind: 'muted' }]
    : []),
  { label: 'Ingresos', values: [...pick('ingresos'), caja.value.totales.ingresos] },
  { label: '(−) IT', values: [...pick('it').map((v) => -v), -caja.value.totales.it], kind: 'muted' },
  { label: '(−) Personal y beneficios', values: [...pick('personal').map((v) => -v), null], kind: 'muted' },
  ...caja.value.fijosPorCategoria.map((f) => ({
    label: `(−) Fijos · ${f.categoria}`,
    values: [...Array(12).fill(-f.monto), -f.monto * 12],
    kind: 'muted',
  })),
  { label: '(−) Costos variables', values: [...pick('variable').map((v) => -v), null], kind: 'muted' },
  { label: 'Flujo operativo', values: [...pick('flujoOperativo'), caja.value.totales.flujoOperativo], kind: 'subtotal', tone: true },
  { label: 'Saldo de caja sin crédito (A)', values: [...pick('saldo'), caja.value.meses.at(-1).saldo], kind: 'total', tone: true },
  { label: 'Estado sin crédito', cells: [...pick('estado'), ''], kind: 'muted' },
  ...(conCredito.value
    ? [
        { label: '(−) Servicio de la deuda', values: [...pick('servicioDeuda').map((v) => -v), -caja.value.totales.servicioDeuda], kind: 'muted' },
        { label: 'Saldo de caja con crédito (B)', values: [...pick('saldoConCredito'), caja.value.meses.at(-1).saldoConCredito], kind: 'total', tone: true },
        { label: 'Estado con crédito', cells: [...pick('estadoConCredito'), ''], kind: 'muted' },
      ]
    : []),
]);

const maxAbs = computed(() => Math.max(1, ...pick(saldoKey.value).map(Math.abs)));
</script>

<template>
  <div class="stack">
    <PageHeader eyebrow="Liquidez" title="Caja mensual del Año 1" description="Detecta en qué mes se agota el capital de trabajo y cuánto deben aportar los socios, con y sin el crédito." />

    <div class="grid grid-4">
      <KpiCard v-for="(k, i) in kpis" :key="k.label" v-reveal="i" v-bind="k" />
    </div>

    <BaseCard v-reveal title="Termómetro de caja" subtitle="Saldo al cierre de cada mes">
      <template v-if="escenarios.length > 1" #actions>
        <SegmentedTabs v-model="escenario" :options="escenarios" />
      </template>
      <div class="thermo">
        <div v-for="(m, i) in caja.meses" :key="m.mes" class="t-col" :style="{ '--i': i }" :title="`${MONTHS[i]}: ${money(m[saldoKey], { decimals: 0 })}`">
          <div class="t-top"><span v-if="m[saldoKey] >= 0" class="t-bar up" :style="{ height: `${(m[saldoKey] / maxAbs) * 100}%` }" /></div>
          <div class="t-bottom"><span v-if="m[saldoKey] < 0" class="t-bar down" :style="{ height: `${(-m[saldoKey] / maxAbs) * 100}%` }" /></div>
          <span class="t-lbl">{{ MONTHS[i] }}</span>
          <span :class="['t-val', m[saldoKey] < 0 ? 'neg' : 'pos']">{{ moneyCompact(m[saldoKey]) }}</span>
        </div>
      </div>
    </BaseCard>

    <div class="grid grid-2">
      <BaseCard title="Saldo y flujo mensual">
        <AppChart v-bind="balanceChart" :height="280" />
      </BaseCard>
      <BaseCard title="Ingresos vs. estructura de egresos">
        <AppChart v-bind="mixChart" stacked :height="280" />
      </BaseCard>
    </div>

    <BaseCard title="Presupuesto mensual de caja" flush>
      <FinTable :columns="[...MONTHS, 'Total']" :rows="rows" dense label-width="210px" />
    </BaseCard>
  </div>
</template>

<style scoped>
.thermo {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 8px;
}

.t-col {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  animation: rise 0.5s var(--ease-out) both;
  animation-delay: calc(var(--i) * 45ms);
}

.t-top,
.t-bottom {
  position: relative;
  width: 100%;
  height: 70px;
  display: flex;
  justify-content: center;
}

.t-top {
  align-items: flex-end;
  border-bottom: 2px solid var(--border-strong);
}

.t-bottom {
  align-items: flex-start;
}

.t-bar {
  width: 70%;
  max-width: 34px;
  transition: height 0.8s var(--ease-out);
}

.t-bar.up {
  border-radius: 8px 8px 0 0;
  background: var(--brand);
}

.t-bar.down {
  border-radius: 0 0 8px 8px;
  background: var(--negative);
}

.t-lbl {
  font-size: 11px;
  font-weight: 700;
  color: var(--text-2);
}

.t-val {
  max-width: 100%;
  font-size: 10.5px;
  font-weight: 650;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 760px) {
  .thermo {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}
</style>
