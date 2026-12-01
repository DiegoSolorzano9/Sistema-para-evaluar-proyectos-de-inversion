<script setup>
import { computed, ref } from 'vue';
import { Clock, Coins, Percent, Scale } from 'lucide-vue-next';
import PageHeader from '@/components/ui/PageHeader.vue';
import BaseCard from '@/components/ui/BaseCard.vue';
import KpiCard from '@/components/ui/KpiCard.vue';
import FinTable from '@/components/ui/FinTable.vue';
import FormulaCard from '@/components/ui/FormulaCard.vue';
import AppChart from '@/components/charts/AppChart.vue';
import { useProject } from '@/composables/useProject';
import { money, percent, ratio, years as fmtYears, toneOf } from '@/utils/format';

const { results, years, years0, tmar } = useProject();
const f = computed(() => results.value.escenarioPuro);
const selectedYear = ref(1);

const y0 = (arr, v0 = null) => [v0, ...arr];
const neg = (arr) => arr.map((v) => -v);

const kpis = computed(() => [
  { label: 'Valor presente neto', value: f.value.vpn, format: (v) => money(v, { decimals: 0 }), tone: toneOf(f.value.vpn) === 'negative' ? 'negative' : 'positive', icon: Coins, spark: f.value.acumulado, hint: f.value.vpn > 0 ? 'Crea valor sobre la TMAR' : 'No cubre la TMAR' },
  { label: 'Tasa interna de retorno', value: f.value.tir, format: (v) => percent(v, 2), tone: f.value.tir > tmar.value ? 'positive' : 'negative', icon: Percent, hint: `TMAR ${percent(tmar.value, 1)}` },
  { label: 'Periodo de recuperación', value: f.value.prc, format: (v) => fmtYears(v), tone: 'brand', icon: Clock, hint: 'Interpolación lineal' },
  { label: 'Beneficio / costo', value: f.value.beneficioCosto, format: (v) => ratio(v), tone: f.value.beneficioCosto >= 1 ? 'positive' : 'accent', icon: Scale, hint: 'VP beneficios ÷ VP costos' },
]);

const flowChart = computed(() => ({
  labels: years0.value,
  datasets: [
    { label: 'Flujo de caja libre', data: f.value.flujo, signColors: true },
    { label: 'Flujo acumulado', data: f.value.acumulado, type: 'line', fill: true, order: -1, color: 'var(--chart-1)' },
  ],
}));

/** Cascada del año seleccionado: de ingresos a flujo de caja libre. */
const yearWaterfall = computed(() => {
  const t = selectedYear.value - 1;
  const steps = [
    { l: 'Ingresos', v: f.value.ingresos[t] },
    { l: 'IT', v: -f.value.it[t] },
    { l: 'Costos', v: -f.value.opex[t] },
    { l: 'Depreciación', v: -f.value.depreciacion[t] },
    { l: 'IUE', v: -f.value.iue[t] },
    { l: '+ Deprec.', v: f.value.depreciacion[t] },
    { l: 'Reposiciones', v: -(f.value.reposiciones?.[t] ?? 0) },
    { l: 'Recuperaciones', v: f.value.recuperacionCapitalTrabajo[t] + f.value.salvamento[t] },
  ];
  let acc = 0;
  const data = steps.map((s) => {
    const start = acc;
    acc += s.v;
    return [start, acc];
  });
  return {
    labels: [...steps.map((s) => s.l), 'FCL'],
    datasets: [{ label: `Año ${selectedYear.value}`, data: [...data, [0, acc]], colors: [...steps.map((s) => (s.v >= 0 ? 'var(--chart-1)' : 'var(--chart-6)')), acc >= 0 ? 'var(--positive)' : 'var(--negative)'] }],
  };
});

const taxChart = computed(() => ({
  labels: years.value,
  datasets: [
    { label: 'Utilidad antes de impuestos', data: f.value.uai, color: 'var(--chart-muted)' },
    { label: 'IUE pagado', data: f.value.iue, color: 'var(--chart-3)' },
    { label: 'Pérdida pendiente de compensar', data: f.value.perdidaPendiente, type: 'line', order: -1, dashed: true, color: 'var(--chart-2)' },
  ],
}));

const rows = computed(() => [
  { label: 'Ingresos (netos de IVA)', values: y0(f.value.ingresos) },
  { label: '(−) Impuesto a las transacciones', values: y0(neg(f.value.it)), kind: 'muted' },
  { label: '(−) Costos operativos', values: y0(neg(f.value.opex)), kind: 'muted' },
  { label: '(−) Depreciación y amortización', values: y0(neg(f.value.depreciacion)), kind: 'muted' },
  { label: '= Utilidad antes de impuestos', values: y0(f.value.uai), kind: 'subtotal', tone: true },
  { label: '(−) IUE (con arrastre de pérdidas)', values: y0(neg(f.value.iue)), kind: 'muted' },
  { label: '= Utilidad neta', values: y0(f.value.utilidadNeta), kind: 'subtotal', tone: true },
  { label: '(+) Depreciación y amortización', values: y0(f.value.depreciacion), kind: 'muted' },
  { label: 'Inversión inicial y reposiciones', values: y0(neg(f.value.reposiciones ?? f.value.ingresos.map(() => 0)), -f.value.desembolsoInicial) },
  { label: 'Recuperación de capital de trabajo', values: y0(f.value.recuperacionCapitalTrabajo) },
  { label: 'Valor de salvamento', values: y0(f.value.salvamento) },
  { label: 'Flujo de caja libre', values: f.value.flujo, kind: 'total', tone: true },
  { label: 'Flujo acumulado', values: f.value.acumulado, kind: 'muted', tone: true },
]);

const formulas = [
  { nombre: 'Utilidad antes de impuestos', expresion: 'UAI = Ingresos − IT − Costos − Depreciación' },
  { nombre: 'Impuesto a las utilidades', expresion: 'IUE = máx(0; UAI − Pérdida pendiente) × tasa' },
  { nombre: 'Flujo de caja libre', expresion: 'FCL = Utilidad neta + Depreciación − Reposiciones' },
  { nombre: 'Valor presente neto', expresion: 'VPN = −I₀ + Σ FCLₜ / (1 + TMAR)ᵗ', excel: '=VNA(TMAR; FCL₁:FCLₙ) + FCL₀' },
  { nombre: 'Tasa interna de retorno', expresion: '0 = −I₀ + Σ FCLₜ / (1 + TIR)ᵗ', excel: '=TIR(FCL₀:FCLₙ)' },
];
</script>

<template>
  <div class="stack">
    <PageHeader eyebrow="Fase III" title="Flujo de caja libre" description="Escenario puro: los socios aportan el 100 % de la inversión. Incluye arrastre de pérdidas, reposición de activos, capital de trabajo y valor de salvamento." />

    <div class="grid grid-4">
      <KpiCard v-for="(k, i) in kpis" :key="k.label" v-reveal="i" v-bind="k" />
    </div>

    <div class="grid grid-2">
      <BaseCard v-reveal="0" title="Flujo de caja y acumulado" subtitle="El cruce del acumulado por cero marca la recuperación">
        <AppChart v-bind="flowChart" :height="300" />
      </BaseCard>
      <BaseCard v-reveal="1" title="Cascada del flujo por año" subtitle="Cómo se llega del ingreso al flujo de caja libre">
        <template #actions>
          <select v-model.number="selectedYear" class="input year-select">
            <option v-for="(y, i) in years" :key="y" :value="i + 1">{{ y }}</option>
          </select>
        </template>
        <AppChart v-bind="yearWaterfall" :legend="false" :height="300" />
      </BaseCard>
    </div>

    <BaseCard v-reveal title="Escudo de pérdidas tributarias" subtitle="Las pérdidas iniciales difieren el pago del impuesto a las utilidades">
      <AppChart v-bind="taxChart" :height="240" />
    </BaseCard>

    <div class="layout">
      <BaseCard title="Estado de flujo de caja libre" flush>
        <FinTable :columns="years0" :rows="rows" dense />
      </BaseCard>
      <BaseCard>
        <FormulaCard :items="formulas" />
      </BaseCard>
    </div>
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 16px;
  align-items: start;
}

.year-select {
  height: 32px;
  width: auto;
  font-weight: 650;
}

@media (max-width: 1100px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
