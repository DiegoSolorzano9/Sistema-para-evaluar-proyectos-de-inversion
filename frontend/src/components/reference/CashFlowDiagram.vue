<script setup>
/**
 * Diagrama de flujo de caja (línea de tiempo con flechas).
 * Flechas hacia arriba = entradas / dato conocido; hacia abajo = salidas / incógnita.
 * Con muchos periodos se comprime la línea mostrando los primeros y los últimos.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps({
  periodos: { type: Number, required: true },
  // [{ t, valor, etiqueta?, tono?: 'given' | 'find' | 'pos' | 'neg', arriba?: boolean }]
  flechas: { type: Array, required: true },
  formato: { type: Function, default: (v) => String(Math.round(v)) },
  unidad: { type: String, default: 'periodo' },
});

/** El ancho del SVG sigue al contenedor para que el texto conserve su tamaño. */
const root = ref(null);
const ancho = ref(640);
let observer;
onMounted(() => {
  observer = new ResizeObserver(([e]) => (ancho.value = Math.round(e.contentRect.width) || 640));
  observer.observe(root.value);
});
onBeforeUnmount(() => observer?.disconnect());

const W = computed(() => Math.max(300, ancho.value));
const H = 230;
const AXIS = 118;
const PAD = 40;
const MAX_TICKS = computed(() => (W.value < 480 ? 8 : 12));

/** Periodos visibles: todos si caben; si no, primeros, "…" y últimos. */
const visibles = computed(() => {
  const n = props.periodos;
  if (n + 1 <= MAX_TICKS.value) return Array.from({ length: n + 1 }, (_, t) => t);
  const k = MAX_TICKS.value === 8 ? 3 : 5;
  const cabeza = Array.from({ length: k }, (_, t) => t);
  const cola = Array.from({ length: k }, (_, t) => n - k + 1 + t);
  return [...cabeza, null, ...cola];
});

const xOf = computed(() => {
  const slots = visibles.value.length;
  const step = (W.value - PAD * 2) / Math.max(1, slots - 1);
  const map = new Map();
  visibles.value.forEach((t, k) => {
    if (t !== null) map.set(t, PAD + k * step);
  });
  return { map, step, gapX: visibles.value.includes(null) ? PAD + visibles.value.indexOf(null) * step : null };
});

const maxAbs = computed(() => Math.max(1, ...props.flechas.map((f) => Math.abs(f.valor || 0))));

const dibujo = computed(() => {
  // Agrupa por periodo para no superponer etiquetas.
  return props.flechas
    .filter((f) => xOf.value.map.has(f.t))
    .map((f, k) => {
      const arriba = f.arriba ?? (f.tono === 'given' || f.tono === 'pos');
      const largo = 26 + 58 * (Math.abs(f.valor || 0) / maxAbs.value);
      const x = xOf.value.map.get(f.t);
      return { ...f, k, x, arriba, largo, y2: arriba ? AXIS - largo : AXIS + largo };
    });
});

const etiquetas = computed(() => {
  const vistos = new Set();
  return dibujo.value.filter((f) => {
    if (!f.etiqueta) return false;
    const key = `${f.t}-${f.arriba}`;
    if (vistos.has(key)) return false;
    vistos.add(key);
    return true;
  });
});

const color = (tono) =>
  ({ given: 'var(--brand)', find: 'var(--accent)', pos: 'var(--positive)', neg: 'var(--negative)' })[tono] ?? 'var(--brand)';
</script>

<template>
  <div ref="root" class="cfd">
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" aria-label="Diagrama de flujo de caja">
      <defs>
        <marker v-for="tono in ['given', 'find', 'pos', 'neg']" :id="`arrow-${tono}`" :key="tono" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" :fill="color(tono)" />
        </marker>
      </defs>

      <!-- Eje de tiempo -->
      <line :x1="PAD - 14" :x2="W - PAD + 14" :y1="AXIS" :y2="AXIS" class="axis" />
      <g v-for="t in visibles.filter((v) => v !== null)" :key="`tick-${t}`">
        <line :x1="xOf.map.get(t)" :x2="xOf.map.get(t)" :y1="AXIS - 5" :y2="AXIS + 5" class="axis" />
        <text :x="xOf.map.get(t)" :y="AXIS + (dibujo.some((f) => f.t === t && !f.arriba) ? -10 : 20)" class="tick" text-anchor="middle">{{ t }}</text>
      </g>
      <text v-if="xOf.gapX !== null" :x="xOf.gapX" :y="AXIS + 5" class="gap" text-anchor="middle">⋯</text>
      <text :x="W - 4" :y="H - 6" class="unit" text-anchor="end">{{ unidad }}s</text>

      <!-- Flechas -->
      <g v-for="f in dibujo" :key="`${f.t}-${f.k}-${f.tono}`" class="arrow" :style="{ '--d': `${f.k * 40}ms` }">
        <line
          :x1="f.x"
          :x2="f.x"
          :y1="AXIS"
          :y2="f.y2"
          :stroke="color(f.tono)"
          :stroke-dasharray="f.tono === 'find' ? '5 4' : null"
          stroke-width="3"
          stroke-linecap="round"
          :marker-end="`url(#arrow-${f.tono})`"
        />
      </g>

      <!-- Etiquetas -->
      <g v-for="f in etiquetas" :key="`lbl-${f.t}-${f.arriba}`" class="label-g">
        <text
          :x="Math.min(Math.max(f.x, 64), W - 64)"
          :y="f.arriba ? f.y2 - 10 : f.y2 + 20"
          text-anchor="middle"
          class="label"
          :fill="color(f.tono)"
        >
          {{ f.etiqueta }}
        </text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.cfd {
  width: 100%;
}

svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.axis {
  stroke: var(--border-strong);
  stroke-width: 2;
}

.tick {
  font-size: 12px;
  font-weight: 700;
  fill: var(--text-3);
  font-family: var(--font-mono);
}

.gap {
  font-size: 22px;
  fill: var(--text-3);
}

.unit {
  font-size: 11px;
  fill: var(--text-3);
  font-weight: 600;
}

.label {
  font-size: 13px;
  font-weight: 800;
  font-family: var(--font-mono);
}

.arrow line {
  transform-box: fill-box;
  animation: grow 0.55s var(--ease-spring) both;
  animation-delay: var(--d);
}

.arrow line[y2] {
  transform-origin: center;
}

.label-g {
  animation: rise 0.5s var(--ease-out) both;
  animation-delay: 0.25s;
}

@keyframes grow {
  from {
    opacity: 0;
    stroke-dashoffset: 40;
  }
  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .arrow line,
  .label-g {
    animation: none;
  }
}
</style>
