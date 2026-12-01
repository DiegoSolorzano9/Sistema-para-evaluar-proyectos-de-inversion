<script setup>
import { computed } from 'vue';
import { MapPin, Trophy } from 'lucide-vue-next';
import BaseCard from '@/components/ui/BaseCard.vue';
import AppChart from '@/components/charts/AppChart.vue';
import { useProject } from '@/composables/useProject';
import { money, number, percent } from '@/utils/format';

const { results, inputs } = useProject();
const loc = computed(() => results.value.ingenieria.localizacion);

const chart = computed(() => ({
  labels: loc.value.alternativas.map((a) => a.nombre),
  datasets: [
    {
      label: 'Puntaje ponderado',
      data: loc.value.alternativas.map((a) => a.puntaje),
      colors: loc.value.alternativas.map((a) => (a.seleccionada ? 'var(--accent)' : 'var(--chart-muted)')),
    },
  ],
}));

/** Mejor alternativa en un criterio (todas las empatadas). */
const mejores = (c) => {
  const alts = loc.value.alternativas;
  const top = Math.max(...alts.map((a) => c.calificaciones[a.id] ?? 0));
  return alts.filter((a) => (c.calificaciones[a.id] ?? 0) === top).map((a) => a.nombre).join(' · ');
};

const maxScore = computed(() => Math.max(...loc.value.alternativas.map((a) => a.puntaje), 5));
</script>

<template>
  <div class="stack">
    <div class="grid alts">
      <article v-for="(a, i) in loc.alternativas" :key="a.id" v-reveal="i" :class="['alt', 'lift', { win: a.seleccionada }]">
        <div class="top">
          <MapPin :size="16" />
          <span v-if="a.seleccionada" class="crown"><Trophy :size="14" /> Elegida</span>
        </div>
        <h3>{{ a.nombre }}</h3>
        <div class="score display num">{{ number(a.puntaje, 2) }}<small>/5</small></div>
        <div class="meter"><span :style="{ width: `${(a.puntaje / maxScore) * 100}%` }" /></div>
        <div class="row"><span class="subtle">Costo mensual</span><strong class="num">{{ money(a.costoMensual, { decimals: 0 }) }}</strong></div>
        <p class="subtle note">{{ a.nota }}</p>
      </article>
    </div>
    <BaseCard title="Matriz de localización" subtitle="Calificación de 1 a 5 por criterio" flush>
      <div class="matrix-wrap">
        <table class="matrix">
          <thead>
            <tr>
              <th>Criterio</th><th class="num">Peso</th>
              <th v-for="a in loc.alternativas" :key="a.id" class="num">{{ a.nombre }}</th>
              <th>Mejor opción</th><th>Justificación</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in inputs.localizacion.criterios" :key="c.id">
              <td><strong>{{ c.nombre }}</strong></td>
              <td class="num">{{ percent(c.peso, 0) }}</td>
              <td v-for="a in loc.alternativas" :key="a.id" class="num">{{ c.calificaciones[a.id] ?? 0 }}</td>
              <td>{{ mejores(c) }}</td>
              <td class="subtle">{{ c.justificacion }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>
    <BaseCard title="Ranking de alternativas" subtitle="Σ (peso × calificación) · se edita en Datos → Localización">
      <AppChart v-bind="chart" format="number" horizontal :legend="false" :height="Math.max(160, loc.alternativas.length * 60)" />
      <template #footer>
        {{ inputs.costos.items.some((i) => i.vinculadoLocalizacion) ? 'El alquiler del OPEX usa el costo de la alternativa elegida.' : 'Ningún costo está vinculado a la localización.' }}
      </template>
    </BaseCard>
  </div>
</template>

<style scoped>
.matrix-wrap {
  overflow-x: auto;
}

.matrix {
  width: 100%;
  min-width: 720px;
  border-collapse: collapse;
  font-size: 13px;
}

.matrix th,
.matrix td {
  padding: 10px 14px;
  border-bottom: 1px solid var(--border);
  text-align: left;
  vertical-align: top;
}

.matrix th {
  font-size: 11px;
  text-transform: uppercase;
  color: var(--text-3);
}

.matrix .num {
  text-align: right;
}

.alts {
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
}

.alt {
  position: relative;
  padding: 18px;
  border-radius: var(--radius-lg);
  background: var(--surface);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.alt.win {
  border-color: var(--accent);
  box-shadow: 0 0 0 4px var(--accent-soft);
}

.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--text-3);
  min-height: 24px;
}

.crown {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 750;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--accent);
  color: var(--on-accent);
  animation: pop 0.5s var(--ease-spring) both;
}

.alt h3 {
  font-size: 15px;
}

.score {
  font-size: 34px;
  line-height: 1;
}

.score small {
  font-size: 14px;
  color: var(--text-3);
  margin-left: 2px;
}

.meter {
  height: 6px;
  border-radius: 6px;
  background: var(--surface-hover);
  overflow: hidden;
}

.meter span {
  display: block;
  height: 100%;
  border-radius: 6px;
  background: var(--brand);
  transition: width 1s var(--ease-out);
}

.win .meter span {
  background: var(--accent);
}

.row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.note {
  font-size: 12.5px;
}
</style>
