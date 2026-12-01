<script setup>
/**
 * Medidor semicircular: compara un valor (p. ej. TIR) con un umbral (TMAR).
 */
import { computed } from 'vue';
import AnimatedNumber from './AnimatedNumber.vue';
import { percent } from '@/utils/format';

const props = defineProps({
  value: { type: Number, default: null },
  threshold: { type: Number, required: true },
  max: { type: Number, default: 0.6 },
  min: { type: Number, default: -0.2 },
  label: { type: String, default: 'TIR' },
  thresholdLabel: { type: String, default: 'TMAR' },
});

const R = 80;
const C = Math.PI * R;
const pos = (v) => Math.min(1, Math.max(0, (v - props.min) / (props.max - props.min)));

const progress = computed(() => (props.value == null ? 0 : pos(props.value)));
const thresholdAngle = computed(() => Math.PI * (1 - pos(props.threshold)));
const tick = computed(() => ({
  x1: 100 + (R - 14) * Math.cos(thresholdAngle.value),
  y1: 100 - (R - 14) * Math.sin(thresholdAngle.value),
  x2: 100 + (R + 14) * Math.cos(thresholdAngle.value),
  y2: 100 - (R + 14) * Math.sin(thresholdAngle.value),
}));
const ok = computed(() => props.value != null && props.value > props.threshold);
</script>

<template>
  <div class="gauge">
    <svg viewBox="0 0 200 120" class="svg">
      <path d="M20 100 A80 80 0 0 1 180 100" class="track" />
      <path
        d="M20 100 A80 80 0 0 1 180 100"
        class="bar"
        :style="{ strokeDasharray: C, strokeDashoffset: C * (1 - progress), stroke: ok ? 'var(--positive)' : 'var(--negative)' }"
      />
      <line v-bind="tick" class="tick" />
    </svg>
    <div class="center">
      <span class="label">{{ label }}</span>
      <AnimatedNumber :value="value" :format="(v) => percent(v, 1)" :class="['val', ok ? 'pos' : 'neg']" />
      <span class="th">{{ thresholdLabel }} {{ percent(threshold, 0) }}</span>
    </div>
  </div>
</template>

<style scoped>
.gauge {
  position: relative;
  width: 100%;
  max-width: 260px;
  margin: 0 auto;
}

.svg {
  width: 100%;
  display: block;
}

.track {
  fill: none;
  stroke: var(--surface-hover);
  stroke-width: 16;
  stroke-linecap: round;
}

.bar {
  fill: none;
  
  stroke-width: 16;
  stroke-linecap: round;
  transition: stroke-dashoffset 1.2s var(--ease-out);
}

.tick {
  stroke: var(--text);
  stroke-width: 3;
  stroke-linecap: round;
}

.center {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 2px;
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1.15;
}

.label {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--text-3);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.val {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.th {
  font-size: 12px;
  color: var(--text-2);
  font-weight: 600;
}
</style>
