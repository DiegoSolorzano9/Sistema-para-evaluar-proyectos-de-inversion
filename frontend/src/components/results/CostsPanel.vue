<script setup>
import { computed } from 'vue';
import BaseCard from '@/components/ui/BaseCard.vue';
import FinTable from '@/components/ui/FinTable.vue';
import AppChart from '@/components/charts/AppChart.vue';
import AnimatedNumber from '@/components/ui/AnimatedNumber.vue';
import { useProject } from '@/composables/useProject';
import { money, percent } from '@/utils/format';

const { results, years } = useProject();
const c = computed(() => results.value.ingenieria.costos);
const ingresos = computed(() => results.value.ingenieria.ingresos.anual);

const composition = computed(() => ({
  labels: c.value.categorias.map((k) => k.categoria),
  datasets: [{ label: 'Costo mensual Año 1', data: c.value.categorias.map((k) => k.mensual[0]) }],
}));

const byYear = computed(() => ({
  labels: years.value,
  datasets: c.value.categorias.map((k) => ({ label: k.categoria, data: k.mensual.map((m) => m * 12), stack: 'opex' })),
}));

const fixedVar = computed(() => ({
  labels: years.value,
  datasets: [
    { label: 'Fijos', data: c.value.fijosAnual, stack: 'fv', color: 'var(--chart-1)' },
    { label: 'Variables', data: c.value.variablesAnual, stack: 'fv', color: 'var(--chart-2)' },
    { label: 'Ingresos', data: ingresos.value, type: 'line', order: -1, color: 'var(--chart-3)' },
  ],
}));

/** Pareto del OPEX del Año 1: personal y beneficios agrupados, el resto por concepto. */
const pareto = computed(() => {
  const esPersonal = (l) => l.categoria === 'Personal' || l.categoria === 'Beneficios sociales';
  const personal = c.value.lineas.filter(esPersonal).reduce((a, l) => a + l.mensual[0] * 12, 0);
  const items = [
    ...(personal > 0 ? [{ concepto: 'Personal y beneficios', monto: personal }] : []),
    ...c.value.lineas.filter((l) => !esPersonal(l)).map((l) => ({ concepto: l.concepto, monto: l.mensual[0] * 12 })),
  ]
    .filter((i) => i.monto > 0)
    .sort((a, b) => b.monto - a.monto);
  const total = items.reduce((a, i) => a + i.monto, 0) || 1;
  let acc = 0;
  const acumulado = items.map((i) => (acc += i.monto) / total);
  return {
    top: items[0] ? { ...items[0], share: items[0].monto / total } : null,
    chart: {
      labels: items.map((i) => (i.concepto.length > 22 ? `${i.concepto.slice(0, 21)}…` : i.concepto)),
      datasets: [
        { label: '% acumulado', data: acumulado, type: 'line', axis: 'pct', order: -1, color: 'var(--chart-2)' },
        { label: 'OPEX Año 1', data: items.map((i) => i.monto), colors: items.map((_, k) => (acumulado[k] <= 0.8 || k === 0 ? 'var(--chart-1)' : 'var(--chart-muted)')) },
      ],
    },
  };
});

const rows = computed(() => {
  const groups = [...new Set(c.value.lineas.map((l) => l.categoria))];
  return [
    ...groups.flatMap((g) => [
      { label: g, kind: 'section' },
      ...c.value.lineas.filter((l) => l.categoria === g).map((l) => ({ label: l.concepto, hint: l.criterio, values: l.mensual })),
    ]),
    { label: 'Costo mensual promedio', values: c.value.opexMensual, kind: 'subtotal' },
    { label: 'Costo operativo anual', values: c.value.opexAnual, kind: 'subtotal' },
    { label: 'Margen operativo', values: c.value.margenOperativo, kind: 'total', tone: true },
  ];
});
</script>

<template>
  <div class="stack">
    <div class="margins">
      <div v-for="(m, i) in c.margenOperativo" :key="i" v-reveal="i" :class="['tile', m >= 0 ? 'up' : 'down']">
        <span class="subtle">{{ years[i] }}</span>
        <strong class="num"><AnimatedNumber :value="m" :format="(v) => money(v, { decimals: 0 })" /></strong>
        <span class="bar"><span :style="{ width: `${Math.min(100, Math.abs(ingresos[i] ? m / ingresos[i] : 0) * 100)}%` }" /></span>
        <span class="subtle small">Margen {{ percent(ingresos[i] ? m / ingresos[i] : null, 1) }}</span>
      </div>
    </div>
    <div class="grid grid-3">
      <BaseCard title="Composición · Año 1" :subtitle="`${money(c.opexMensual[0], { decimals: 0 })} por mes`">
        <AppChart v-bind="composition" type="doughnut" :height="250" />
      </BaseCard>
      <BaseCard class="span-2" title="Costo anual por categoría" subtitle="Sueldos y fijos se ajustan por inflación">
        <AppChart v-bind="byYear" stacked :height="250" />
      </BaseCard>
    </div>
    <BaseCard
      title="Pareto del OPEX · Año 1"
      :subtitle="pareto.top ? `${pareto.top.concepto}: ${percent(pareto.top.share, 1)} del gasto operativo` : 'Sin costos cargados'"
    >
      <AppChart v-bind="pareto.chart" :height="300" />
    </BaseCard>
    <BaseCard title="Estructura fija vs. variable" subtitle="Punto de equilibrio visual frente a los ingresos">
      <AppChart v-bind="fixedVar" stacked :height="240" />
    </BaseCard>
    <BaseCard title="Costos mensuales por año" flush>
      <FinTable :columns="years" :rows="rows" dense />
    </BaseCard>
  </div>
</template>

<style scoped>
.margins {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

.tile {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px;
  border-radius: var(--radius);
  background: var(--surface);
  border: 1px solid var(--border);
  font-size: 12.5px;
}

.tile strong {
  font-size: 17px;
}

.up strong {
  color: var(--positive);
}

.down strong {
  color: var(--negative);
}

.bar {
  height: 5px;
  border-radius: 5px;
  background: var(--surface-hover);
  overflow: hidden;
}

.bar span {
  display: block;
  height: 100%;
  border-radius: 5px;
  background: var(--positive);
  transition: width 0.8s var(--ease-out);
}

.down .bar span {
  background: var(--negative);
}

.small {
  font-size: 11.5px;
}
</style>
