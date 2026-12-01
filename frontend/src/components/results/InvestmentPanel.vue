<script setup>
import { computed } from 'vue';
import BaseCard from '@/components/ui/BaseCard.vue';
import FinTable from '@/components/ui/FinTable.vue';
import AnimatedNumber from '@/components/ui/AnimatedNumber.vue';
import AppChart from '@/components/charts/AppChart.vue';
import { useProject } from '@/composables/useProject';
import { integer, money, percent } from '@/utils/format';

const { results, years } = useProject();
const inv = computed(() => results.value.ingenieria.inversion);
const dep = computed(() => results.value.ingenieria.depreciacion);

const byCategory = computed(() => ({
  labels: inv.value.porCategoria.map((c) => c.categoria),
  datasets: [{ label: 'Inversión', data: inv.value.porCategoria.map((c) => c.monto) }],
}));

const hayReposiciones = computed(() => (dep.value.reposicionesPorAnio ?? []).some((v) => v > 0));
const totalReposiciones = computed(() => (dep.value.reposicionesPorAnio ?? []).reduce((a, v) => a + v, 0));

const depChart = computed(() => ({
  labels: years.value,
  datasets: [
    { label: 'Depreciación y amortización', data: dep.value.totalPorAnio, color: 'var(--chart-4)' },
    ...(hayReposiciones.value ? [{ label: 'Reposición de activos', data: dep.value.reposicionesPorAnio, color: 'var(--chart-2)' }] : []),
  ],
}));

const resumenDep = computed(() => {
  const d = dep.value;
  return [
    { label: 'Depreciación de la inversión inicial', values: d.originalPorAnio },
    ...(hayReposiciones.value ? [{ label: 'Depreciación de las reposiciones', values: d.reposicionPorAnio }] : []),
    { label: 'Depreciación total', values: d.totalPorAnio, kind: 'total' },
  ];
});
const hayUsd = computed(() => inv.value.detalle.some((d) => d.precioUsd > 0));

const depRows = computed(() => [
  ...dep.value.activos.map((a) => ({ label: a.detalle, hint: `${a.categoria} · ${a.vidaUtil} años`, values: a.porAnio })),
  { label: 'Total depreciación', values: dep.value.totalPorAnio, kind: 'total' },
  ...(hayReposiciones.value ? [{ label: 'Reposiciones (compra)', values: dep.value.reposicionesPorAnio, kind: 'muted' }] : []),
]);
const colors = ['var(--brand)', 'var(--accent)', 'var(--saffron)'];
</script>

<template>
  <div class="stack">
    <div class="grid grid-3">
      <BaseCard title="Inversión inicial total" subtitle="Fija/diferida + contingencia + capital de trabajo">
        <div class="total display"><AnimatedNumber :value="inv.total" :format="(v) => money(v, { decimals: 0 })" /></div>
        <div class="stackbar">
          <span v-for="(r, i) in inv.resumen" :key="r.id" :style="{ width: `${r.participacion * 100}%`, background: colors[i] }" :title="r.concepto" />
        </div>
        <ul class="breakdown">
          <li v-for="(r, i) in inv.resumen" :key="r.id">
            <span class="sw" :style="{ background: colors[i] }" />
            <span class="name">{{ r.concepto }}</span>
            <span class="num">{{ money(r.monto, { decimals: 0 }) }}</span>
            <span class="subtle num">{{ percent(r.participacion, 1) }}</span>
          </li>
        </ul>
      </BaseCard>
      <BaseCard title="Inversión por rubro">
        <AppChart v-bind="byCategory" type="doughnut" :height="240" />
      </BaseCard>
      <BaseCard
        title="Depreciación y reposiciones"
        :subtitle="`Salvamento: ${money(dep.valorSalvamento, { decimals: 0 })}${hayReposiciones ? ` · Reposiciones: ${money(totalReposiciones, { decimals: 0 })}` : ''}`"
      >
        <AppChart v-bind="depChart" :legend="hayReposiciones" :height="240" />
      </BaseCard>
    </div>

    <BaseCard title="Detalle de activos" flush>
      <div class="table-wrap">
        <table class="items">
          <thead>
            <tr><th>Rubro</th><th>Detalle</th><th class="num">Cant.</th><th v-if="hayUsd" class="num">Precio USD</th><th class="num">Costo unitario</th><th class="num">Subtotal</th><th class="num">Vida útil</th></tr>
          </thead>
          <tbody>
            <tr v-for="d in inv.detalle" :key="d.id">
              <td><span class="chip">{{ d.categoria }}</span></td>
              <td>{{ d.detalle }}</td>
              <td class="num">{{ integer(d.cantidad) }}</td>
              <td v-if="hayUsd" class="num">{{ d.precioUsd > 0 ? `$ ${integer(d.precioUsd)}` : '—' }}</td>
              <td class="num">{{ money(d.costoUnitario) }}</td>
              <td class="num strong">{{ money(d.subtotal) }}</td>
              <td class="num">{{ d.depreciable ? `${d.vidaUtil} años` : '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <BaseCard title="Depreciación y amortización (línea recta)" flush>
      <FinTable :columns="years" :rows="depRows" label-header="Activo" dense />
    </BaseCard>
    <BaseCard
      title="Resumen de depreciación y valor en libros"
      :subtitle="`Base inicial ${money(dep.baseOriginal)} · reposiciones ${money(totalReposiciones)} · base total ${money(dep.baseOriginal + totalReposiciones)} · valor en libros: inicial ${money(dep.valorLibrosOriginal)}, reposiciones ${money(dep.valorSalvamento - dep.valorLibrosOriginal)}`"
      flush
    >
      <FinTable :columns="years" :rows="resumenDep" label-width="280px" dense />
    </BaseCard>
  </div>
</template>

<style scoped>
.total {
  font-size: 34px;
  margin-bottom: 14px;
}

.stackbar {
  display: flex;
  height: 10px;
  border-radius: 10px;
  overflow: hidden;
  gap: 2px;
  margin-bottom: 16px;
}

.stackbar span {
  transition: width 0.8s var(--ease-out);
}

.breakdown {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 13px;
}

.breakdown li {
  display: grid;
  grid-template-columns: 10px 1fr auto 52px;
  gap: 8px;
  align-items: center;
}

.sw {
  width: 10px;
  height: 10px;
  border-radius: 3px;
}

.breakdown .num {
  text-align: right;
}

.table-wrap {
  overflow-x: auto;
}

.items {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.items th {
  font-size: 11px;
  font-weight: 700;
  color: var(--text-3);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  text-align: left;
  padding: 8px 14px;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}

.items td {
  padding: 10px 14px;
  border-bottom: 1px solid var(--border);
}

.items tr:last-child td {
  border-bottom: 0;
}

.items tbody tr:hover {
  background: var(--surface-2);
}

.items .num {
  text-align: right;
  white-space: nowrap;
}

.items th:first-child,
.items td:first-child {
  padding-left: 20px;
}

.strong {
  font-weight: 700;
}

.chip {
  font-size: 11.5px;
  font-weight: 650;
  padding: 3px 9px;
  border-radius: 7px;
  background: var(--brand-soft);
  color: var(--brand-text);
  white-space: nowrap;
}
</style>
