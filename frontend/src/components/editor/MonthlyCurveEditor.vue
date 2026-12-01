<script setup>
/**
 * Editor visual de la curva de ventas del Año 1: arrastre las barras para cambiar el peso de cada mes.
 */
import { computed, ref } from 'vue';
import { MONTHS } from '@/utils/format';

const model = defineModel({ type: Array, required: true });
const area = ref(null);
const dragging = ref(null);

const max = computed(() => Math.max(1, ...model.value) * 1.15);
const total = computed(() => model.value.reduce((a, b) => a + b, 0) || 1);

const setFromPointer = (i, e) => {
  const rect = area.value.getBoundingClientRect();
  const ratio = 1 - (e.clientY - rect.top) / rect.height;
  const v = Math.max(0, Math.round(Math.min(1, ratio) * max.value * 10) / 10);
  const next = [...model.value];
  next[i] = v;
  model.value = next;
};

const start = (i, e) => {
  dragging.value = i;
  e.target.setPointerCapture?.(e.pointerId);
  setFromPointer(i, e);
};
const move = (i, e) => {
  if (dragging.value === i) setFromPointer(i, e);
};
const end = () => {
  dragging.value = null;
};

const presets = {
  Uniforme: () => Array(12).fill(1),
  Rampa: () => Array.from({ length: 12 }, (_, i) => i + 1),
  'Arranque lento': () => Array.from({ length: 12 }, (_, i) => Math.round((1 + (i / 11) ** 2 * 9) * 10) / 10),
  Estacional: () => [8, 7, 9, 10, 11, 12, 12, 11, 10, 9, 10, 14],
};
</script>

<template>
  <div class="curve">
    <div class="presets">
      <span class="section-title">Curva de ventas del Año 1</span>
      <div class="chips">
        <button v-for="(fn, name) in presets" :key="name" type="button" class="chip" @click="model = fn()">{{ name }}</button>
      </div>
    </div>
    <div ref="area" class="bars">
      <div v-for="(v, i) in model" :key="i" class="col">
        <span class="pct num">{{ Math.round((v / total) * 1000) / 10 }}%</span>
        <div
          :class="['bar', { active: dragging === i }]"
          :style="{ height: `${(v / max) * 100}%` }"
          @pointerdown.prevent="start(i, $event)"
          @pointermove="move(i, $event)"
          @pointerup="end"
          @pointercancel="end"
        >
          <span class="handle" />
        </div>
        <span class="month">{{ MONTHS[i] }}</span>
      </div>
    </div>
    <p class="hint subtle">Arrastre cada barra hacia arriba o abajo. Los ingresos y costos variables del Año 1 se reparten con estas proporciones.</p>
  </div>
</template>

<style scoped>
.curve {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.presets {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.chip {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 999px;
  padding: 4px 11px;
  font-size: 12px;
  font-weight: 650;
  cursor: pointer;
  color: var(--text-2);
  transition: all 0.2s var(--ease-out);
}

.chip:hover {
  border-color: var(--accent);
  color: var(--accent-strong);
  background: var(--accent-soft);
  transform: translateY(-1px);
}

.bars {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 8px;
  height: 190px;
  padding: 22px 4px 0;
  border-radius: var(--radius);
  background:
    repeating-linear-gradient(to top, var(--chart-grid) 0 1px, transparent 1px 38px),
    var(--surface-2);
  touch-action: none;
}

.col {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  height: 100%;
}

.bar {
  position: relative;
  width: 100%;
  max-width: 34px;
  min-height: 6px;
  border-radius: 8px 8px 3px 3px;
  background: var(--brand);
  cursor: ns-resize;
  transition: height 0.18s var(--ease-out), filter 0.2s;
}

.bar:hover,
.bar.active {
  filter: brightness(1.12);
  background: var(--accent);
}

.handle {
  position: absolute;
  top: 4px;
  left: 50%;
  width: 14px;
  height: 3px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.7);
  transform: translateX(-50%);
}

.pct {
  position: absolute;
  top: -18px;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--text-3);
}

.month {
  position: absolute;
  bottom: -20px;
  font-size: 11px;
  font-weight: 650;
  color: var(--text-2);
}

.hint {
  margin-top: 20px;
  font-size: 12px;
}
</style>
