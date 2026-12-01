<script setup>
/** Mini gráfico de línea en SVG con trazo animado. */
import { computed } from 'vue';

const props = defineProps({
  values: { type: Array, required: true },
  color: { type: String, default: 'var(--brand)' },
  width: { type: Number, default: 120 },
  height: { type: Number, default: 36 },
});

const path = computed(() => {
  const v = props.values.filter((x) => Number.isFinite(x));
  if (v.length < 2) return { line: '', area: '', zeroY: null };
  const min = Math.min(...v, 0);
  const max = Math.max(...v, 0);
  const span = max - min || 1;
  const pad = 3;
  const x = (i) => pad + (i * (props.width - pad * 2)) / (v.length - 1);
  const y = (val) => pad + ((max - val) * (props.height - pad * 2)) / span;
  const pts = v.map((val, i) => `${x(i).toFixed(1)},${y(val).toFixed(1)}`);
  return {
    line: `M${pts.join(' L')}`,
    area: `M${x(0)},${y(0)} L${pts.join(' L')} L${x(v.length - 1)},${y(0)} Z`,
    zeroY: y(0),
    last: { x: x(v.length - 1), y: y(v.at(-1)) },
  };
});

</script>

<template>
  <svg :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" class="spark" aria-hidden="true">
    <line v-if="path.zeroY != null" x1="0" :x2="width" :y1="path.zeroY" :y2="path.zeroY" class="zero" />
    <path :d="path.area" :fill="color" fill-opacity="0.1" />
    <path :d="path.line" :stroke="color" class="line" pathLength="1" />
    <circle v-if="path.last" :cx="path.last.x" :cy="path.last.y" r="3" :fill="color" class="end" />
  </svg>
</template>

<style scoped>
.spark {
  overflow: visible;
  display: block;
}

.zero {
  stroke: var(--border-strong);
  stroke-dasharray: 2 3;
}

.line {
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw 1.1s var(--ease-out) 0.15s forwards;
}

.end {
  opacity: 0;
  animation: pop 0.4s var(--ease-spring) 1.1s forwards;
}

@keyframes draw {
  to {
    stroke-dashoffset: 0;
  }
}
</style>
