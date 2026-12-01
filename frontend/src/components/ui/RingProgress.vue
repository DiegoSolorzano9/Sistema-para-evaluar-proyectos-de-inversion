<script setup>
/** Anillo de progreso animado (p. ej. periodo de recuperación vs. horizonte). */
import { computed } from 'vue';

const props = defineProps({
  progress: { type: Number, default: 0 }, // 0..1
  size: { type: Number, default: 120 },
  color: { type: String, default: 'var(--brand)' },
  stroke: { type: Number, default: 11 },
});

const r = computed(() => (props.size - props.stroke) / 2);
const c = computed(() => 2 * Math.PI * r.value);
const p = computed(() => Math.min(1, Math.max(0, props.progress || 0)));
</script>

<template>
  <div class="ring" :style="{ width: `${size}px`, height: `${size}px` }">
    <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`">
      <circle :cx="size / 2" :cy="size / 2" :r="r" class="track" :stroke-width="stroke" />
      <circle
        :cx="size / 2"
        :cy="size / 2"
        :r="r"
        class="bar"
        :stroke="color"
        :stroke-width="stroke"
        :style="{ strokeDasharray: c, strokeDashoffset: c * (1 - p) }"
      />
    </svg>
    <div class="content"><slot /></div>
  </div>
</template>

<style scoped>
.ring {
  position: relative;
  flex-shrink: 0;
}

svg {
  transform: rotate(-90deg);
}

.track {
  fill: none;
  stroke: var(--surface-hover);
}

.bar {
  fill: none;
  stroke-linecap: round;
  transition: stroke-dashoffset 1.2s var(--ease-out);
}

.content {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  line-height: 1.1;
}
</style>
