<script setup>
/** Hoja 03: dimensionamiento y costo anual de la infraestructura por tramos. */
import { computed } from 'vue';
import BaseCard from '@/components/ui/BaseCard.vue';
import FinTable from '@/components/ui/FinTable.vue';
import AppChart from '@/components/charts/AppChart.vue';
import { useProject } from '@/composables/useProject';
import { integer, money, number } from '@/utils/format';

const { inputs, results, years } = useProject();
const infra = computed(() => results.value.ingenieria.infraestructura);

const chart = computed(() => ({
  labels: years.value,
  datasets: [
    ...infra.value.componentes.map((c) => ({
      label: c.nombre,
      data: c.usdMensual.map((usd) => usd * 12 * infra.value.tipoCambio),
      stack: 'i',
    })),
    { label: 'Transacciones', data: infra.value.costoTransacciones, stack: 'i' },
  ],
}));

const rows = computed(() => {
  const i = infra.value;
  return [
    { label: 'Dimensionamiento', kind: 'section' },
    { label: 'Clientes activos (fin de año)', cells: i.clientes.map(integer) },
    { label: 'Correos al mes', cells: i.correos.map(integer) },
    { label: 'Transacciones al año', cells: i.transacciones.map(integer) },
    { label: 'Costo mensual en USD', kind: 'section' },
    ...i.componentes.map((c) => ({ label: c.nombre, cells: c.usdMensual.map((v) => `$ ${number(v, 2)}`) })),
    { label: 'Total USD al mes', cells: i.usdMensualTotal.map((v) => `$ ${number(v, 2)}`), kind: 'subtotal' },
    { label: 'Costo anual', kind: 'section' },
    { label: `Componentes (× 12 × ${number(i.tipoCambio, 2)})`, values: i.costoComponentes },
    { label: 'Transacciones', values: i.costoTransacciones },
    { label: 'Costo anual de infraestructura', values: i.costoAnual, kind: 'total' },
    { label: 'Equivalente mensual (va a costos)', values: i.costoMensual, kind: 'muted' },
  ];
});

const BASES = { clientes: 'clientes', correos: 'correos al mes' };
const reglas = computed(() => {
  const comps = inputs.value.infraestructura.componentes;
  return comps.map((c) => ({
    nombre: c.nombre,
    texto:
      c.base === 'porcentaje'
        ? `${number(c.porcentaje, 0)} % de ${comps.find((x) => x.id === c.referencia)?.nombre ?? '—'}`
        : [
            ...[...c.tramos].sort((a, b) => a.hasta - b.hasta).map((t) => `hasta ${integer(t.hasta)} ${BASES[c.base]}: $ ${number(t.usd, 0)}`),
            `más: $ ${number(c.excedente, 0)}`,
          ].join(' · '),
  }));
});
</script>

<template>
  <div class="stack">
    <BaseCard title="Costo anual de infraestructura" :subtitle="`Año 1: ${money(infra.costoAnual[0])}`">
      <AppChart v-bind="chart" stacked :height="280" />
    </BaseCard>
    <BaseCard title="Cálculo por año" subtitle="Se edita en Datos del proyecto → Costos" flush>
      <FinTable :columns="years" :rows="rows" dense label-width="240px" />
    </BaseCard>
    <BaseCard title="Reglas de tramos" subtitle="Precios en USD por mes">
      <ul class="rules">
        <li v-for="r in reglas" :key="r.nombre"><strong>{{ r.nombre }}</strong><span>{{ r.texto }}</span></li>
      </ul>
    </BaseCard>
  </div>
</template>

<style scoped>
.rules {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rules li {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  gap: 12px;
  padding: 10px 14px;
  border-radius: var(--radius);
  background: var(--surface-2);
  border: 1px solid var(--border);
  font-size: 13px;
}

.rules span {
  color: var(--text-2);
}

@media (max-width: 640px) {
  .rules li {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
  }
}
</style>
