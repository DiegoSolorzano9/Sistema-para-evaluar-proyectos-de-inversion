<script setup>
import { computed } from 'vue';
import { Banknote, Package, TrendingUp } from 'lucide-vue-next';
import BaseCard from '@/components/ui/BaseCard.vue';
import KpiCard from '@/components/ui/KpiCard.vue';
import FinTable from '@/components/ui/FinTable.vue';
import AppChart from '@/components/charts/AppChart.vue';
import { useProject } from '@/composables/useProject';
import { integer, money, MONTHS, number, percent } from '@/utils/format';

const { results, years } = useProject();
const ing = computed(() => results.value.ingenieria.ingresos);
const mercado = computed(() => results.value.ingenieria.mercado);

const marketRows = computed(() => {
  const m = mercado.value;
  return [
    { label: 'Clientes al cierre del año', cells: m.clientes.map(integer) },
    ...(m.promedio ? [{ label: 'Clientes promedio', cells: m.promedio.map((v) => number(v, Number.isInteger(v) ? 0 : 2)) }] : []),
    { label: 'Clientes nuevos', cells: m.nuevos.map(integer) },
    ...(m.penetracion ? [{ label: `Penetración (de ${integer(m.atendible)} atendibles)`, cells: m.penetracion.map((v) => percent(v, 1)) }] : []),
  ];
});

const cagr = computed(() => {
  const a = ing.value.anual;
  return a.length > 1 && a[0] > 0 ? (a.at(-1) / a[0]) ** (1 / (a.length - 1)) - 1 : null;
});

const kpis = computed(() => [
  { label: 'Ingresos Año 1', value: ing.value.anual[0], format: (v) => money(v, { decimals: 0 }), tone: 'brand', icon: Banknote },
  { label: `Ingresos Año ${ing.value.anual.length}`, value: ing.value.anual.at(-1), format: (v) => money(v, { decimals: 0 }), tone: 'lagoon', icon: TrendingUp, spark: ing.value.anual },
  { label: 'Crecimiento anual compuesto', value: cagr.value, format: (v) => percent(v, 1), tone: 'saffron', icon: TrendingUp, hint: 'CAGR de los ingresos' },
  { label: 'Líneas de ingreso', value: ing.value.lineas.length, format: (v) => Math.round(v).toString(), tone: 'accent', icon: Package },
]);

const stacked = computed(() => ({
  labels: years.value,
  datasets: ing.value.lineas.map((l) => ({ label: l.nombre, data: l.ingresos, stack: 'ing' })),
}));

const mix = computed(() => ({
  labels: ing.value.lineas.map((l) => l.nombre),
  datasets: [{ label: 'Ingresos totales', data: ing.value.lineas.map((l) => l.ingresos.reduce((a, b) => a + b, 0)) }],
}));

const monthly = computed(() => ({
  labels: MONTHS,
  datasets: [{ label: 'Ingreso mensual Año 1', data: ing.value.mensualAnio1.map((m) => m.ingreso), type: 'line', fill: true }],
}));

const rows = computed(() => [
  ...ing.value.lineas.flatMap((l) => [
    { label: l.nombre, kind: 'section' },
    { label: `Cantidad (${l.unidad})`, values: l.cantidades, format: 'int', kind: 'muted' },
    { label: 'Precio neto', values: l.precios, kind: 'muted' },
    { label: 'Ingresos', values: l.ingresos },
  ]),
  { label: 'Ingresos totales', values: ing.value.anual, kind: 'total' },
]);
</script>

<template>
  <div class="stack">
    <div class="grid grid-4">
      <KpiCard v-for="(k, i) in kpis" :key="k.label" v-reveal="i" v-bind="k" />
    </div>
    <div class="grid layout">
      <BaseCard title="Ingresos por línea" subtitle="Cantidad × precio neto (con crecimiento de precio)">
        <AppChart v-bind="stacked" stacked :height="280" />
      </BaseCard>
      <BaseCard title="Mezcla de ingresos" subtitle="Participación en el horizonte">
        <AppChart v-bind="mix" type="doughnut" :height="280" />
      </BaseCard>
    </div>
    <BaseCard title="Curva de ventas del Año 1" subtitle="Distribución mensual definida en los datos">
      <AppChart v-bind="monthly" :legend="false" :height="220" />
    </BaseCard>
    <BaseCard v-if="mercado.habilitado" title="Clientes y mercado" flush>
      <FinTable :columns="years" :rows="marketRows" label-width="260px" dense />
    </BaseCard>
    <BaseCard title="Detalle de ingresos" flush>
      <FinTable :columns="years" :rows="rows" dense />
    </BaseCard>
  </div>
</template>

<style scoped>
.layout {
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
}

@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
