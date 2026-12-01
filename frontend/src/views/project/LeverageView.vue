<script setup>
import { computed } from 'vue';
import { Banknote, Coins, Landmark, PiggyBank } from 'lucide-vue-next';
import PageHeader from '@/components/ui/PageHeader.vue';
import BaseCard from '@/components/ui/BaseCard.vue';
import KpiCard from '@/components/ui/KpiCard.vue';
import FinTable from '@/components/ui/FinTable.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import AppChart from '@/components/charts/AppChart.vue';
import FinancingForm from '@/components/editor/FinancingForm.vue';
import { useProject } from '@/composables/useProject';
import { byType, money, number, percent, toneOf } from '@/utils/format';

const { inputs, results, years, years0, tmar } = useProject();
const ap = computed(() => results.value.apalancamiento);
const credito = computed(() => ap.value.credito);
const fci = computed(() => ap.value.flujo);
const inc = computed(() => ap.value.incremental);
const neg = (arr) => arr.map((v) => -v);
const metodo = computed(() => (credito.value.metodo === 'aleman' ? 'alemán' : 'francés'));

const kpis = computed(() => [
  { label: 'Monto financiado', value: credito.value.deuda, format: (v) => money(v, { decimals: 0 }), tone: 'accent', icon: Landmark, hint: `${percent(inputs.value.evaluacion.porcentajeFinanciado, 0)} de la inversión` },
  { label: 'Aporte de los socios', value: credito.value.aportePropio, format: (v) => money(v, { decimals: 0 }), tone: 'brand', icon: PiggyBank, hint: 'Egreso del Año 0' },
  { label: credito.value.metodo === 'aleman' ? 'Primera cuota' : 'Cuota constante', value: credito.value.cuota, format: (v) => money(v, { decimals: 0 }), tone: 'saffron', icon: Banknote, hint: `Método ${metodo.value}` },
  { label: 'VPN del inversionista', value: fci.value.vpn, format: (v) => money(v, { decimals: 0 }), tone: toneOf(fci.value.vpn) === 'negative' ? 'negative' : 'positive', icon: Coins, spark: fci.value.acumulado, hint: `TIR ${percent(fci.value.tir)}` },
]);

const amortChart = computed(() => ({
  labels: years.value,
  datasets: [
    { label: 'Interés', data: credito.value.intereses, stack: 'c', color: 'var(--chart-2)' },
    { label: 'Amortización a capital', data: credito.value.amortizaciones, stack: 'c', color: 'var(--chart-1)' },
    { label: 'Saldo de la deuda', data: credito.value.periodos.slice(1).map((p) => p.saldo), type: 'line', order: -1, dashed: true, color: 'var(--chart-3)' },
  ],
}));

const dscrChart = computed(() => ({
  labels: years.value,
  datasets: [
    {
      label: 'Cobertura (DSCR)',
      data: ap.value.capacidadPago.map((d) => d.dscr),
      colors: ap.value.capacidadPago.map((d) => (d.dscr == null ? 'var(--chart-muted)' : d.dscr >= 1.2 ? 'var(--positive)' : d.dscr >= 1 ? 'var(--saffron)' : 'var(--negative)')),
    },
    { label: 'Umbral 1,2×', data: years.value.map(() => 1.2), type: 'line', points: false, dashed: true, color: 'var(--chart-3)', order: -1 },
  ],
}));

const flowCompare = computed(() => ({
  labels: years0.value,
  datasets: [
    { label: 'FCL (puro)', data: results.value.escenarioPuro.flujo, color: 'var(--chart-muted)' },
    { label: 'FCI (apalancado)', data: fci.value.flujo, color: 'var(--chart-1)' },
    { label: 'Acumulado FCI', data: fci.value.acumulado, type: 'line', fill: true, order: -1, color: 'var(--chart-2)' },
  ],
}));

const amortRows = computed(() =>
  credito.value.periodos
    .map((p) => ({ label: `Periodo ${p.periodo}`, values: p.periodo === 0 ? [null, null, null, p.saldo] : [p.cuota, p.interes, p.amortizacion, p.saldo] }))
    .concat([{ label: 'Total', values: [credito.value.totales.cuota, credito.value.totales.interes, credito.value.totales.amortizacion, null], kind: 'total' }]),
);

const fciRows = computed(() => [
  { label: 'Ingresos', values: [null, ...fci.value.ingresos] },
  { label: '(−) IT, costos y depreciación', values: [null, ...fci.value.ingresos.map((_, i) => -(fci.value.it[i] + fci.value.opex[i] + fci.value.depreciacion[i]))], kind: 'muted' },
  { label: '(−) Interés del crédito', values: [null, ...neg(fci.value.intereses)], kind: 'muted', hint: 'Genera escudo fiscal' },
  { label: '= Utilidad antes de impuestos', values: [null, ...fci.value.uai], kind: 'subtotal', tone: true },
  { label: '(−) IUE', values: [null, ...neg(fci.value.iue)], kind: 'muted' },
  { label: '= Utilidad neta', values: [null, ...fci.value.utilidadNeta], kind: 'subtotal', tone: true },
  { label: '(+) Depreciación', values: [null, ...fci.value.depreciacion], kind: 'muted' },
  { label: '(−) Amortización de capital', values: [null, ...neg(fci.value.amortizacionCapital)], kind: 'muted' },
  { label: 'Aporte propio y reposiciones', values: [-fci.value.desembolsoInicial, ...(fci.value.reposiciones ?? fci.value.ingresos.map(() => 0)).map((v) => -v)] },
  { label: 'Recuperaciones', values: [null, ...fci.value.recuperacionCapitalTrabajo.map((v, i) => v + fci.value.salvamento[i])] },
  { label: 'Flujo de caja del inversionista', values: fci.value.flujo, kind: 'total', tone: true },
  { label: 'FCI − FCL (efecto de la deuda)', values: inc.value.flujo, kind: 'muted', tone: true },
]);

const compare = computed(() => results.value.resumen.comparativo.filter((r) => ['vpn', 'tir', 'prc', 'bc', 'inversion'].includes(r.id)));
</script>

<template>
  <div class="stack">
    <PageHeader eyebrow="Fase IV" title="Apalancamiento financiero" description="Parte de la inversión se financia con crédito. El interés reduce la base imponible y el Año 0 solo exige el aporte de los socios." />

    <div class="grid grid-4">
      <KpiCard v-for="(k, i) in kpis" :key="k.label" v-reveal="i" v-bind="k" />
    </div>

    <div :class="['readout', inc.creaValor ? 'ok' : 'bad']">
      <div class="readout-num">
        <span>VPN incremental de la deuda</span>
        <strong class="display">{{ money(inc.vpn, { decimals: 0, sign: true }) }}</strong>
      </div>
      <p>
        El costo efectivo de la deuda después de impuestos es <strong>{{ percent(inc.tir) }}</strong>,
        {{ inc.creaValor ? 'menor' : 'mayor o igual' }} que la TMAR de {{ percent(tmar, 1) }}:
        <strong>{{ inc.creaValor ? 'el apalancamiento crea valor para los socios.' : 'el apalancamiento destruye valor.' }}</strong>
      </p>
    </div>

    <div class="layout">
      <BaseCard title="Condiciones del crédito" subtitle="Edite y vea el efecto inmediato">
        <FinancingForm :inputs="inputs" />
      </BaseCard>
      <div class="stack">
        <BaseCard title="Escenario puro vs. apalancado" flush>
          <table class="compare">
            <thead>
              <tr><th>Indicador</th><th>Puro</th><th>Apalancado</th><th>Δ</th></tr>
            </thead>
            <tbody>
              <tr v-for="row in compare" :key="row.id">
                <td>{{ row.indicador }}</td>
                <td class="num">{{ byType(row.puro, row.tipo) }}</td>
                <td class="num strong">{{ byType(row.apalancado, row.tipo) }}</td>
                <td :class="['num', ['prc', 'inversion'].includes(row.id) ? '' : row.diferencia > 0 ? 'pos' : row.diferencia < 0 ? 'neg' : '']">
                  {{ row.diferencia == null ? '—' : byType(row.diferencia, row.tipo) }}
                </td>
              </tr>
            </tbody>
          </table>
        </BaseCard>
        <BaseCard title="Flujo del inversionista vs. flujo libre">
          <AppChart v-bind="flowCompare" :height="240" />
        </BaseCard>
      </div>
    </div>

    <div class="grid grid-2">
      <BaseCard title="Servicio de la deuda" :subtitle="`Método ${metodo}`">
        <AppChart v-bind="amortChart" stacked :height="270" />
      </BaseCard>
      <BaseCard title="Capacidad de pago (DSCR)" subtitle="Flujo operativo ÷ cuota">
        <AppChart v-bind="dscrChart" format="number" :height="230" />
        <template #footer>
          <div class="dscr">
            <span v-for="d in ap.capacidadPago.filter((x) => x.dscr != null)" :key="d.anio">
              A{{ d.anio }}
              <StatusBadge :tone="d.evaluacion === 'Cubre' ? 'positive' : d.evaluacion === 'Justo' ? 'saffron' : 'negative'">{{ number(d.dscr, 2) }}×</StatusBadge>
            </span>
          </div>
        </template>
      </BaseCard>
    </div>

    <div class="grid grid-2">
      <BaseCard title="Tabla de amortización" flush>
        <FinTable :columns="['Cuota', 'Interés', 'Amortización', 'Saldo']" :rows="amortRows" label-header="Periodo" label-width="110px" />
      </BaseCard>
      <BaseCard title="Flujo de caja del inversionista" flush>
        <FinTable :columns="years0" :rows="fciRows" dense label-width="200px" />
      </BaseCard>
    </div>
  </div>
</template>

<style scoped>
.readout {
  display: flex;
  align-items: center;
  gap: 28px;
  padding: 20px 24px;
  border-radius: var(--radius-xl);
  border: 1px solid transparent;
  flex-wrap: wrap;
  animation: rise 0.5s var(--ease-out) both;
}

.readout.ok {
  background: var(--positive-soft);
  border-color: color-mix(in srgb, var(--positive) 25%, transparent);
}

.readout.bad {
  background: var(--negative-soft);
  border-color: color-mix(in srgb, var(--negative) 25%, transparent);
}

.readout-num span {
  display: block;
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-3);
}

.readout-num strong {
  font-size: 32px;
}

.ok .readout-num strong {
  color: var(--positive);
}

.bad .readout-num strong {
  color: var(--negative);
}

.readout p {
  flex: 1;
  min-width: 260px;
  color: var(--text-2);
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.compare {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.compare th {
  text-align: right;
  font-size: 11px;
  font-weight: 700;
  color: var(--text-3);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 8px 20px;
  border-bottom: 1px solid var(--border);
}

.compare td {
  padding: 11px 20px;
  border-bottom: 1px solid var(--border);
  text-align: right;
  white-space: nowrap;
}

.compare th:first-child,
.compare td:first-child {
  text-align: left;
}

.compare tr:last-child td {
  border-bottom: 0;
}

.strong {
  font-weight: 700;
}

.dscr {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
}

.dscr > span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-weight: 650;
}

@media (max-width: 1100px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
