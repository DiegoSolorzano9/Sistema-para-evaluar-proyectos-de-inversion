<script setup>
import { computed } from 'vue';
import { RotateCcw } from 'lucide-vue-next';
import PageHeader from '@/components/ui/PageHeader.vue';
import BaseCard from '@/components/ui/BaseCard.vue';
import KpiCard from '@/components/ui/KpiCard.vue';
import NumberField from '@/components/ui/NumberField.vue';
import RangeSlider from '@/components/ui/RangeSlider.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import AnimatedNumber from '@/components/ui/AnimatedNumber.vue';
import FinTable from '@/components/ui/FinTable.vue';
import AppChart from '@/components/charts/AppChart.vue';
import { useProject } from '@/composables/useProject';
import { useSimulation } from '@/composables/useSimulation';
import { money, percent, ratio, toneOf, years as fmtYears } from '@/utils/format';

const { inputs, results, years0 } = useProject();
const s = computed(() => results.value.sensibilidad);
const { factores, result: sim, reset } = useSimulation();

const pct = (v) => percent(v - 1, 0, { sign: true });
const pts = (v) => `${v > 0 ? '+' : ''}${(v * 100).toFixed(1)} pts`;

const simKpis = computed(() =>
  sim.value
    ? [
        { label: 'VPN puro', value: sim.value.puro.vpn, format: (v) => money(v, { decimals: 0 }), tone: toneOf(sim.value.puro.vpn) === 'negative' ? 'negative' : 'positive', hint: `TIR ${percent(sim.value.puro.tir)}` },
        { label: 'VPN inversionista', value: sim.value.apalancado.vpn, format: (v) => money(v, { decimals: 0 }), tone: toneOf(sim.value.apalancado.vpn) === 'negative' ? 'negative' : 'positive', hint: `TIR ${percent(sim.value.apalancado.tir)}` },
        { label: 'Recuperación', value: sim.value.puro.prc, format: (v) => fmtYears(v), tone: 'brand', hint: `B/C ${ratio(sim.value.puro.beneficioCosto)}` },
      ]
    : [],
);

const simChart = computed(() => ({
  labels: years0.value,
  datasets: sim.value
    ? [
        { label: 'Acumulado puro', data: sim.value.puro.acumulado, type: 'line', fill: true, color: 'var(--chart-1)' },
        { label: 'Acumulado inversionista', data: sim.value.apalancado.acumulado, type: 'line', color: 'var(--chart-2)' },
      ]
    : [],
}));

const meta = {
  pesimista: { label: 'Pesimista', tone: 'negative', color: 'var(--negative)' },
  base: { label: 'Base', tone: 'brand', color: 'var(--brand)' },
  optimista: { label: 'Optimista', tone: 'positive', color: 'var(--positive)' },
};

const uniLabel = (u) =>
  u.variable === 'tmar' ? `TMAR ${percent(u.variacion, 0)}` : u.variable === 'tasa' ? `Tasa crédito +${(u.variacion * 100).toFixed(0)} pts` : `${u.etiqueta} ${percent(u.variacion, 0, { sign: true })}`;

const tornado = computed(() => {
  const items = [...s.value.univariada].sort((a, b) => Math.abs(b.deltaVpn) - Math.abs(a.deltaVpn));
  return { labels: items.map(uniLabel), datasets: [{ label: 'Δ VPN vs. base', data: items.map((u) => u.deltaVpn), signColors: true }] };
});

const curve = (c) => ({
  labels: c.map((p) => `${Math.round(p.factor * 100)}%`),
  datasets: [
    { label: 'VPN puro', data: c.map((p) => p.vpnPuro), type: 'line', fill: true, color: 'var(--chart-1)' },
    { label: 'VPN inversionista', data: c.map((p) => p.vpnInversionista), type: 'line', dashed: true, color: 'var(--chart-2)' },
  ],
});
const salesCurve = computed(() => curve(s.value.curvaVentas));
const costCurve = computed(() => curve(s.value.curvaCostos));
const breakText = (q) => (q.valor == null ? q.mensaje : `${percent(q.valor, 1)} del plan (${percent(q.margen, 1, { sign: true })})`);

const uniRows = computed(() =>
  s.value.univariada.map((u) => ({
    label: uniLabel(u),
    cells: [money(u.vpnPuro, { decimals: 0 }), money(u.deltaVpn, { decimals: 0, sign: true }), percent(u.tirPuro), money(u.vpnInversionista, { decimals: 0 }), percent(u.tirInversionista)],
  })),
);

const curveRows = (c) =>
  c.map((p) => ({
    label: `${Math.round(p.factor * 100)}%`,
    cells: [money(p.vpnPuro, { decimals: 0 }), percent(p.tirPuro), money(p.vpnInversionista, { decimals: 0 }), percent(p.tirInversionista)],
  }));
const curveColumns = ['VPN puro', 'TIR puro', 'VPN inv.', 'TIR inv.'];
</script>

<template>
  <div class="stack">
    <PageHeader eyebrow="Riesgo" title="Sensibilidad y escenarios" description="¿Qué tan robusta es la rentabilidad si cambian las ventas, los costos, la inversión o las tasas?" />

    <BaseCard v-reveal title="Simulador en vivo" subtitle="Mueva los factores; el resto de los datos se mantiene">
      <template #actions>
        <button class="btn btn-sm" @click="reset"><RotateCcw :size="14" /> Restablecer</button>
      </template>
      <div class="sim">
        <div class="sliders">
          <RangeSlider v-model="factores.ventas" label="Ventas" :min="0.5" :max="1.5" :step="0.01" :display="pct" />
          <RangeSlider v-model="factores.costos" label="Costos operativos" :min="0.7" :max="1.5" :step="0.01" :display="pct" />
          <RangeSlider v-model="factores.inversion" label="Inversión inicial" :min="0.7" :max="1.5" :step="0.01" :display="pct" />
          <RangeSlider v-model="factores.tasa" label="Tasa del crédito" :min="-0.05" :max="0.1" :step="0.005" :display="pts" />
          <RangeSlider v-model="factores.tmar" label="TMAR" :min="0.03" :max="0.4" :step="0.005" :display="(v) => percent(v, 1)" />
        </div>
        <div class="sim-out">
          <div class="grid grid-3">
            <KpiCard v-for="k in simKpis" :key="k.label" v-bind="k" />
          </div>
          <AppChart v-if="sim" v-bind="simChart" :height="230" />
        </div>
      </div>
    </BaseCard>

    <div class="grid grid-3">
      <BaseCard v-for="(e, i) in s.escenarios" :key="e.id" v-reveal="i">
        <div class="sc" :style="{ '--c': meta[e.id]?.color }">
          <div class="sc-head">
            <StatusBadge :tone="meta[e.id]?.tone ?? 'neutral'" dot>{{ meta[e.id]?.label ?? e.id }}</StatusBadge>
            <StatusBadge :tone="e.dictamen === 'Viable' ? 'positive' : 'negative'">{{ e.dictamen }}</StatusBadge>
          </div>
          <strong :class="['sc-vpn', 'display', e.vpnPuro >= 0 ? 'pos' : 'neg']"><AnimatedNumber :value="e.vpnPuro" :format="(v) => money(v, { decimals: 0 })" /></strong>
          <span class="subtle small">VPN puro · TIR {{ percent(e.tirPuro) }}</span>
          <dl class="sc-inv">
            <div><dt>VPN inversionista</dt><dd class="num">{{ money(e.vpnInversionista, { decimals: 0 }) }}</dd></div>
            <div><dt>TIR inversionista</dt><dd class="num">{{ percent(e.tirInversionista) }}</dd></div>
            <div><dt>Efecto apalancamiento</dt><dd :class="['num', e.efectoApalancamiento >= 0 ? 'pos' : 'neg']">{{ money(e.efectoApalancamiento, { decimals: 0, sign: true }) }}</dd></div>
          </dl>
          <div class="sc-fields">
            <NumberField v-model="inputs.sensibilidad.escenarios[e.id].ventas" label="Ventas" percent :step="5" compact />
            <NumberField v-model="inputs.sensibilidad.escenarios[e.id].costos" label="Costos" percent :step="5" compact />
            <NumberField v-model="inputs.sensibilidad.escenarios[e.id].inversion" label="Inversión" percent :step="5" compact />
            <NumberField v-model="inputs.sensibilidad.escenarios[e.id].tasa" label="Δ tasa" suffix="pts" percent :step="0.5" compact />
          </div>
        </div>
      </BaseCard>
    </div>

    <div class="grid grid-2">
      <BaseCard title="Diagrama tornado" subtitle="Variación del VPN frente al escenario base">
        <AppChart v-bind="tornado" horizontal :legend="false" :height="360" />
      </BaseCard>
      <div class="stack">
        <div class="breaks">
          <div class="brk">
            <span class="section-title">Ventas mínimas para VPN = 0</span>
            <strong>{{ breakText(s.quiebre.ventas) }}</strong>
          </div>
          <div class="brk">
            <span class="section-title">Costos máximos para VPN = 0</span>
            <strong>{{ breakText(s.quiebre.costos) }}</strong>
          </div>
        </div>
        <BaseCard title="VPN según nivel de ventas">
          <AppChart v-bind="salesCurve" :height="200" />
        </BaseCard>
      </div>
    </div>

    <BaseCard title="VPN según nivel de costos">
      <AppChart v-bind="costCurve" :height="240" />
    </BaseCard>
    <BaseCard title="Sensibilidad univariada" flush>
      <FinTable :columns="['VPN puro', 'Δ VPN', 'TIR puro', 'VPN inv.', 'TIR inv.']" :rows="uniRows" label-header="Variación" label-width="170px" dense />
    </BaseCard>
    <div class="grid grid-2">
      <BaseCard title="Tabla por nivel de ventas" flush>
        <FinTable :columns="curveColumns" :rows="curveRows(s.curvaVentas)" label-header="Ventas" label-width="80px" dense />
      </BaseCard>
      <BaseCard title="Tabla por nivel de costos" flush>
        <FinTable :columns="curveColumns" :rows="curveRows(s.curvaCostos)" label-header="Costos" label-width="80px" dense />
      </BaseCard>
    </div>
  </div>
</template>

<style scoped>
.sc-inv {
  margin: 10px 0 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12.5px;
}

.sc-inv div {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.sc-inv dt {
  color: var(--text-3);
}

.sc-inv dd {
  margin: 0;
  font-weight: 700;
}

.sim {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 28px;
}

.sliders {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 18px;
  border-radius: var(--radius-lg);
  background: var(--surface-2);
  border: 1px solid var(--border);
}

.sim-out {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.sc {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sc-head {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.sc-vpn {
  font-size: 30px;
  line-height: 1.1;
}

.small {
  font-size: 12.5px;
}

.sc-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 12px;
  padding-top: 14px;
  border-top: 1px dashed var(--border);
}

.breaks {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.brk {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px;
  border-radius: var(--radius-lg);
  background: var(--accent-soft);
  border: 1px solid var(--border);
}

.brk strong {
  font-size: 16px;
}

@media (max-width: 1000px) {
  .sim,
  .breaks {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
