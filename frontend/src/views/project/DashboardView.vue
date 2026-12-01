<script setup>
import { computed } from 'vue';
import { ArrowRight, CircleAlert, CircleCheck, Coins, Landmark, PiggyBank, Scale, Wallet } from 'lucide-vue-next';
import BaseCard from '@/components/ui/BaseCard.vue';
import KpiCard from '@/components/ui/KpiCard.vue';
import AnimatedNumber from '@/components/ui/AnimatedNumber.vue';
import GaugeMeter from '@/components/ui/GaugeMeter.vue';
import RingProgress from '@/components/ui/RingProgress.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import AppChart from '@/components/charts/AppChart.vue';
import { useProject } from '@/composables/useProject';
import { byType, money, number, percent, ratio, toneOf } from '@/utils/format';

const { inputs, results: r, years, years0, tmar } = useProject();

const puro = computed(() => r.value.escenarioPuro);
const inv = computed(() => r.value.apalancamiento.flujo);
const dictamen = computed(() => r.value.resumen.dictamen);
const ing = computed(() => r.value.ingenieria);

const kpis = computed(() => [
  { label: 'Inversión inicial', value: ing.value.inversion.total, format: (v) => money(v, { decimals: 0 }), tone: 'brand', icon: Wallet, hint: `${ing.value.inversion.detalle.length} activos` },
  { label: 'Ingresos acumulados', value: ing.value.ingresos.anual.reduce((a, b) => a + b, 0), format: (v) => money(v, { decimals: 0 }), tone: 'lagoon', icon: Coins, spark: ing.value.ingresos.anual, hint: `${r.value.horizonte} años` },
  { label: 'VPN del inversionista', value: inv.value.vpn, format: (v) => money(v, { decimals: 0 }), tone: toneOf(inv.value.vpn) === 'negative' ? 'negative' : 'positive', icon: Landmark, spark: inv.value.acumulado, hint: `Con ${percent(inputs.value.evaluacion.porcentajeFinanciado, 0)} de deuda` },
  { label: 'Relación beneficio/costo', value: puro.value.beneficioCosto, format: (v) => ratio(v), tone: puro.value.beneficioCosto >= 1 ? 'positive' : 'accent', icon: Scale, hint: puro.value.beneficioCosto >= 1 ? 'Beneficios superan costos' : 'Costos superan beneficios' },
]);

const flowChart = computed(() => ({
  labels: years0.value,
  datasets: [
    { label: 'Flujo de caja libre', data: puro.value.flujo, color: 'var(--chart-1)' },
    { label: 'Flujo del inversionista', data: inv.value.flujo, color: 'var(--chart-3)' },
    { label: 'Acumulado', data: puro.value.acumulado, type: 'line', fill: true, order: -1, color: 'var(--chart-2)' },
  ],
}));

const shortLabels = { ingresos: 'Ingresos', it: 'IT', opex: 'Costos', iue: 'IUE', inversion: 'Inversión', reposiciones: 'Repos.', recuperaciones: 'Recup.' };

/** Cascada: de los ingresos al VPN. */
const waterfall = computed(() => {
  let acc = 0;
  const items = puro.value.descomposicionVpn.filter((d) => d.id !== 'reposiciones' || Math.abs(d.valor) > 0.5);
  const bars = items.map((d) => {
    const start = acc;
    acc += d.valor;
    return [start, acc];
  });
  return {
    labels: [...items.map((d) => shortLabels[d.id] ?? d.concepto), 'VPN'],
    datasets: [
      {
        label: 'Aporte al VPN',
        data: [...bars, [0, acc]],
        colors: [...items.map((d) => (d.valor >= 0 ? 'var(--chart-1)' : 'var(--chart-6)')), acc >= 0 ? 'var(--positive)' : 'var(--negative)'],
      },
    ],
  };
});

const incomeChart = computed(() => ({
  labels: years.value,
  datasets: [
    { label: 'Ingresos', data: ing.value.ingresos.anual, color: 'var(--chart-1)' },
    { label: 'Costos operativos', data: ing.value.costos.opexAnual, color: 'var(--chart-muted)' },
    { label: 'Margen operativo', data: ing.value.costos.margenOperativo, type: 'line', order: -1, color: 'var(--chart-2)' },
  ],
}));

const prcProgress = computed(() => (puro.value.prc == null ? 1 : puro.value.prc / r.value.horizonte));

const phases = computed(() => [
  { to: 'ingenieria', tag: 'II', title: 'Ingeniería', metric: money(ing.value.costos.opexAnual[0], { decimals: 0 }), caption: 'Costos operativos Año 1', color: 'var(--lagoon)' },
  { to: 'flujo-libre', tag: 'III', title: 'Escenario puro', metric: money(puro.value.vpn, { decimals: 0 }), caption: 'VPN con capital propio', color: 'var(--brand)' },
  { to: 'apalancamiento', tag: 'IV', title: 'Apalancamiento', metric: money(r.value.apalancamiento.incremental.vpn, { decimals: 0, sign: true }), caption: 'Valor que aporta la deuda', color: 'var(--accent)' },
  { to: 'sensibilidad', tag: '±', title: 'Riesgo', metric: money(r.value.resumen.riesgo.vpnPesimista, { decimals: 0 }), caption: 'VPN en escenario pesimista', color: 'var(--saffron)' },
]);
</script>

<template>
  <div class="stack">
    <section :class="['hero', dictamen.viable ? 'ok' : 'bad']">
      <div class="hero-main">
        <div class="tags">
          <span class="pill">{{ inputs.proyecto.sector || 'Proyecto' }}</span>
          <span class="pill">{{ inputs.proyecto.ubicacion || 'Sin ubicación' }}</span>
          <span class="pill">{{ r.horizonte }} años · {{ inputs.proyecto.anioInicio }}</span>
        </div>
        <h1 class="display">{{ inputs.proyecto.nombre }}</h1>
        <p class="desc">{{ inputs.proyecto.descripcion }}</p>
        <div class="verdict">
          <component :is="dictamen.viable ? CircleCheck : CircleAlert" :size="22" />
          <div>
            <strong>{{ dictamen.viable ? 'Proyecto viable' : 'Proyecto no viable con los datos actuales' }}</strong>
            <span>{{ dictamen.mensajes[0] }}</span>
          </div>
        </div>
      </div>
      <div class="hero-vpn">
        <span class="lbl">Valor presente neto</span>
        <strong class="display big"><AnimatedNumber :value="puro.vpn" :format="(v) => money(v, { decimals: 0 })" :duration="1200" /></strong>
        <span class="sub">descontado a la TMAR de {{ percent(tmar, 1) }}</span>
      </div>
    </section>

    <div class="grid trio">
      <BaseCard v-reveal="0" title="Tasa interna de retorno" subtitle="Comparada con la rentabilidad mínima exigida">
        <GaugeMeter :value="puro.tir" :threshold="tmar" :max="Math.max(0.6, (puro.tir ?? 0) * 1.3)" />
      </BaseCard>
      <BaseCard v-reveal="1" title="Recuperación de la inversión" subtitle="Periodo de recuperación vs. horizonte">
        <div class="ring-wrap">
          <RingProgress :progress="prcProgress" :size="140" :color="puro.prc == null ? 'var(--negative)' : 'var(--brand)'">
            <strong class="display ring-val">{{ puro.prc == null ? '—' : number(puro.prc, 1) }}</strong>
            <span class="subtle tiny">{{ puro.prc == null ? 'no recupera' : 'años' }}</span>
          </RingProgress>
          <ul class="ring-legend">
            <li><span class="sw" style="background: var(--brand)" /> Horizonte: {{ r.horizonte }} años</li>
            <li><span class="sw" style="background: var(--accent)" /> Necesidad máx. de fondos: {{ money(puro.necesidadMaxima, { decimals: 0 }) }}</li>
            <li><span class="sw" style="background: var(--saffron)" /> Déficit de caja Año 1: {{ money(r.cajaMensual.deficitMaximo, { decimals: 0 }) }}</li>
            <li v-if="r.cajaMensual.cuotaAnio1 > 0"><span class="sw" style="background: var(--plum)" /> Con crédito: {{ money(r.cajaMensual.deficitMaximoConCredito, { decimals: 0 }) }}</li>
          </ul>
        </div>
      </BaseCard>
      <BaseCard v-reveal="2" title="De ingresos a VPN" subtitle="Valor presente de cada componente">
        <AppChart v-bind="waterfall" :legend="false" :height="210" />
      </BaseCard>
    </div>

    <div class="grid grid-4">
      <KpiCard v-for="(k, i) in kpis" :key="k.label" v-reveal="i" v-bind="k" />
    </div>

    <div class="grid grid-2">
      <BaseCard v-reveal="0" title="Flujos de caja" subtitle="Puro vs. inversionista y flujo acumulado">
        <AppChart v-bind="flowChart" :height="300" />
      </BaseCard>
      <BaseCard v-reveal="1" title="Ingresos vs. costos operativos" subtitle="Margen operativo por año">
        <AppChart v-bind="incomeChart" :height="300" />
      </BaseCard>
    </div>

    <div class="phases">
      <RouterLink v-for="(p, i) in phases" :key="p.to" v-reveal="i" :to="p.to" class="phase" :style="{ '--c': p.color }">
        <span class="phase-tag">{{ p.tag }}</span>
        <div class="phase-text">
          <span class="subtle tiny">{{ p.title }}</span>
          <strong class="num">{{ p.metric }}</strong>
          <span class="subtle tiny">{{ p.caption }}</span>
        </div>
        <ArrowRight :size="16" class="arrow" />
      </RouterLink>
    </div>

    <div class="grid grid-2">
      <BaseCard v-reveal="0" title="Escenario puro vs. apalancado" :icon="PiggyBank" flush>
        <table class="compare">
          <thead>
            <tr><th>Indicador</th><th>Puro</th><th>Apalancado</th><th>Diferencia</th></tr>
          </thead>
          <tbody>
            <tr v-for="row in r.resumen.comparativo" :key="row.id">
              <td>{{ row.indicador }}</td>
              <td class="num">{{ byType(row.puro, row.tipo) }}</td>
              <td class="num strong">{{ byType(row.apalancado, row.tipo) }}</td>
              <td :class="['num', row.diferencia > 0 ? 'pos' : row.diferencia < 0 ? 'neg' : '']">
                {{ row.diferencia == null ? '—' : byType(row.diferencia, row.tipo) }}
              </td>
            </tr>
          </tbody>
        </table>
      </BaseCard>
      <BaseCard v-reveal="1" title="Conclusiones automáticas" subtitle="Se actualizan con cada cambio en los datos">
        <TransitionGroup name="list" tag="ul" class="msgs">
          <li v-for="m in dictamen.mensajes" :key="m">{{ m }}</li>
        </TransitionGroup>
        <div class="badges">
          <StatusBadge :tone="dictamen.viable ? 'positive' : 'negative'" dot>{{ dictamen.viable ? 'VPN > 0' : 'VPN ≤ 0' }}</StatusBadge>
          <StatusBadge :tone="dictamen.apalancamientoMejora ? 'positive' : 'saffron'" dot>{{ dictamen.apalancamientoMejora ? 'La deuda mejora el VPN' : 'La deuda no mejora el VPN' }}</StatusBadge>
          <StatusBadge :tone="dictamen.deudaCreaValor ? 'brand' : 'accent'" dot>{{ dictamen.deudaCreaValor ? 'Costo de deuda < TMAR' : 'Costo de deuda ≥ TMAR' }}</StatusBadge>
        </div>
      </BaseCard>
    </div>

    <BaseCard v-reveal title="Escenarios del proyecto" subtitle="S0 sin intervención · A con capital propio · B con deuda" flush>
      <div class="scen-wrap">
        <table class="compare">
          <thead>
            <tr><th>Escenario</th><th>VPN</th><th>TIR</th><th>Uso de decisión</th></tr>
          </thead>
          <tbody>
            <tr v-for="e in r.resumen.escenarios" :key="e.id">
              <td>{{ e.nombre }}</td>
              <td :class="['num', 'strong', e.vpn > 0 ? 'pos' : e.vpn < 0 ? 'neg' : '']">{{ money(e.vpn) }}</td>
              <td class="num">{{ e.tir == null ? 'n/a' : percent(e.tir, 2) }}</td>
              <td class="uso">{{ e.uso }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>
  </div>
</template>

<style scoped>
.scen-wrap {
  overflow-x: auto;
}

.compare td.uso {
  text-align: left;
  color: var(--text-2);
}

.hero {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-xl);
  padding: 34px 36px;
  color: var(--hero-text);
  background: var(--hero-bg);
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(260px, 1fr);
  gap: 28px;
  align-items: end;
  box-shadow: var(--shadow-lg);
  animation: rise 0.6s var(--ease-out) both;
}

.hero-main,
.hero-vpn {
  position: relative;
}

.tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.pill {
  font-size: 11.5px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.16);
}

.hero h1 {
  font-size: 40px;
  line-height: 1.05;
}

.desc {
  margin-top: 8px;
  color: var(--hero-muted);
  max-width: 620px;
}

.verdict {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  margin-top: 20px;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.16);
  max-width: 640px;
}

.verdict svg {
  flex-shrink: 0;
  color: #ffa494;
  animation: pop 0.5s var(--ease-spring) 0.3s both;
}

.ok .verdict svg {
  color: #6ee7b7;
}

.verdict strong {
  display: block;
}

.verdict span {
  font-size: 12.5px;
  color: var(--hero-muted);
}

.hero-vpn {
  text-align: right;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lbl {
  font-size: 11.5px;
  font-weight: 750;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--hero-muted);
}

.big {
  font-size: 48px;
  line-height: 1;
}

.bad .big {
  color: #ffa494;
}

.ok .big {
  color: #6ee7b7;
}

.sub {
  font-size: 12.5px;
  color: var(--hero-muted);
}

.trio {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.ring-wrap {
  display: flex;
  align-items: center;
  gap: 18px;
}

.ring-val {
  font-size: 30px;
}

.tiny {
  font-size: 11.5px;
}

.ring-legend {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 12.5px;
  color: var(--text-2);
}

.sw {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 6px;
}

.phases {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.phase {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  border-radius: var(--radius-lg);
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text);
  overflow: hidden;
  transition: transform 0.3s var(--ease-out), box-shadow 0.3s, border-color 0.2s;
}

.phase::after {
  content: '';
  position: absolute;
  inset: auto 0 0 0;
  height: 3px;
  background: var(--c);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.4s var(--ease-out);
}

.phase:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow);
  border-color: var(--c);
}

.phase:hover::after {
  transform: scaleX(1);
}

.phase-tag {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-family: var(--font-display);
  font-size: 16px;
  color: #fff;
  background: var(--c);
  flex-shrink: 0;
}

.phase-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.phase-text strong {
  font-size: 16px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.arrow {
  margin-left: auto;
  color: var(--text-3);
  transition: transform 0.25s var(--ease-out);
  flex-shrink: 0;
}

.phase:hover .arrow {
  transform: translateX(3px);
  color: var(--c);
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
  letter-spacing: 0.06em;
  padding: 8px 20px;
  border-bottom: 1px solid var(--border);
}

.compare th:first-child,
.compare td:first-child {
  text-align: left;
}

.compare td {
  padding: 11px 20px;
  border-bottom: 1px solid var(--border);
  text-align: right;
  white-space: nowrap;
}

.compare tr:last-child td {
  border-bottom: 0;
}

.compare tbody tr {
  transition: background 0.2s;
}

.compare tbody tr:hover {
  background: var(--surface-2);
}

.strong {
  font-weight: 700;
}

.msgs {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.msgs li {
  padding: 10px 12px 10px 14px;
  border-left: 3px solid var(--accent);
  border-radius: 0 10px 10px 0;
  background: var(--surface-2);
  color: var(--text-2);
  font-size: 13px;
}

.badges {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 14px;
}

@media (max-width: 1150px) {
  .trio {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .phases {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .hero {
    grid-template-columns: 1fr;
    padding: 24px 20px;
  }

  .hero h1 {
    font-size: 30px;
  }

  .hero-vpn {
    text-align: left;
  }

  .big {
    font-size: 36px;
  }

  .trio,
  .phases {
    grid-template-columns: 1fr;
  }
}
</style>
