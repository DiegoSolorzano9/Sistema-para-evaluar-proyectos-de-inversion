<script setup>
import { computed } from 'vue';
import { Plus, Trash2 } from 'lucide-vue-next';
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue';
import ListEditor from './ListEditor.vue';
import { percent } from '@/utils/format';
import { uid } from '@/utils/object';

const props = defineProps({ inputs: { type: Object, required: true } });
const loc = computed(() => props.inputs.localizacion);

const altColumns = [
  { key: 'nombre', label: 'Alternativa', type: 'text', placeholder: 'Ej. Zona industrial' },
  { key: 'costoMensual', label: 'Costo mensual', type: 'number', width: '150px', step: 100 },
  { key: 'nota', label: 'Nota', type: 'text' },
];

const sumaPesos = computed(() => loc.value.criterios.reduce((a, c) => a + (c.peso || 0), 0));

const score = (alt) => loc.value.criterios.reduce((a, c) => a + c.peso * (c.calificaciones[alt.id] ?? 0), 0);
const best = computed(() => {
  let top = null;
  loc.value.alternativas.forEach((a) => {
    if (!top || score(a) > score(top)) top = a;
  });
  return top?.id;
});

const setScore = (c, altId, raw) => {
  c.calificaciones = { ...c.calificaciones, [altId]: Math.min(5, Math.max(0, Number(raw) || 0)) };
};

const addCriterion = () =>
  loc.value.criterios.push({ id: uid('crit'), nombre: 'Nuevo criterio', peso: 0, calificaciones: {} });

const normalize = () => {
  const s = sumaPesos.value;
  if (!s) return;
  loc.value.criterios.forEach((c) => {
    c.peso = Math.round((c.peso / s) * 1000) / 1000;
  });
};
</script>

<template>
  <div class="form">
    <ToggleSwitch v-model="inputs.localizacion.habilitada" label="Evaluar alternativas de localización" hint="Matriz de puntaje ponderado (Σ peso × calificación)" />

    <Transition name="slide">
      <div v-if="loc.habilitada" class="body">
        <ListEditor
          v-model="inputs.localizacion.alternativas"
          :columns="altColumns"
          :new-row="() => ({ id: uid('alt'), nombre: '', costoMensual: 0, nota: '' })"
          add-label="Agregar alternativa"
        />

        <div class="matrix-wrap">
          <table class="matrix">
            <thead>
              <tr>
                <th>Criterio</th>
                <th>Peso</th>
                <th v-for="a in loc.alternativas" :key="a.id" :class="{ best: a.id === best }">{{ a.nombre || '—' }}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              <tr v-for="(c, i) in loc.criterios" :key="c.id">
                <td>
                  <input v-model="c.nombre" class="cell-input" />
                  <input v-model="c.justificacion" class="cell-input why" placeholder="Justificación" />
                </td>
                <td>
                  <div class="weight">
                    <input v-model.number="c.peso" type="range" min="0" max="1" step="0.05" />
                    <span class="num">{{ percent(c.peso, 0) }}</span>
                  </div>
                </td>
                <td v-for="a in loc.alternativas" :key="a.id">
                  <div class="stars">
                    <button
                      v-for="s in 5"
                      :key="s"
                      type="button"
                      :class="['star', { on: (c.calificaciones[a.id] ?? 0) >= s }]"
                      :aria-label="`${s} de 5`"
                      @click="setScore(c, a.id, s)"
                    />
                  </div>
                </td>
                <td>
                  <button class="btn btn-ghost btn-icon btn-sm" title="Quitar criterio" @click="loc.criterios.splice(i, 1)"><Trash2 :size="14" /></button>
                </td>
              </tr>
              <tr class="total">
                <td>Puntaje ponderado</td>
                <td :class="['num', Math.abs(sumaPesos - 1) > 0.001 ? 'neg' : 'pos']">{{ percent(sumaPesos, 0) }}</td>
                <td v-for="a in loc.alternativas" :key="a.id" :class="['num', { best: a.id === best }]">{{ score(a).toFixed(2) }}</td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
        <div class="row">
          <button class="btn" @click="addCriterion"><Plus :size="15" /> Agregar criterio</button>
          <button v-if="Math.abs(sumaPesos - 1) > 0.001" class="btn btn-accent" @click="normalize">Normalizar pesos a 100 %</button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.why {
  font-size: 12px;
  color: var(--text-2);
}

.form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.body {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.matrix-wrap {
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
}

.matrix {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.matrix th {
  text-align: left;
  font-size: 11px;
  font-weight: 700;
  color: var(--text-3);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 10px 12px;
  border-bottom: 1px solid var(--border);
  background: var(--surface-2);
  white-space: nowrap;
}

.matrix th.best {
  color: var(--positive);
}

.matrix td {
  padding: 6px 10px;
  border-bottom: 1px solid var(--border);
}

.matrix tr.total td {
  font-weight: 750;
  background: var(--surface-2);
  border-bottom: 0;
  padding: 10px 12px;
}

td.best {
  color: var(--positive);
}

.weight {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 140px;
}

.weight input {
  flex: 1;
  accent-color: var(--brand);
}

.weight span {
  width: 38px;
  text-align: right;
  font-weight: 650;
}

.stars {
  display: inline-flex;
  gap: 3px;
}

.star {
  width: 16px;
  height: 16px;
  border: 0;
  padding: 0;
  cursor: pointer;
  background: var(--border-strong);
  clip-path: polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
  transition: transform 0.2s var(--ease-spring), background 0.2s;
}

.star:hover {
  transform: scale(1.25);
}

.star.on {
  background: var(--saffron);
}

.row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
