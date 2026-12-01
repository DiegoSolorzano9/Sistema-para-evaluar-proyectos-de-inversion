<script setup>
import { computed } from 'vue';

const props = defineProps({
  label: { type: String, required: true },
  min: { type: Number, required: true },
  max: { type: Number, required: true },
  step: { type: Number, default: 0.01 },
  display: { type: Function, default: (v) => v },
});
const model = defineModel({ type: Number, required: true });

const fill = computed(() => `${((model.value - props.min) / (props.max - props.min)) * 100}%`);
</script>

<template>
  <label class="slider">
    <span class="top">
      <span class="label">{{ label }}</span>
      <span class="value num">{{ display(model) }}</span>
    </span>
    <input v-model.number="model" type="range" :min="min" :max="max" :step="step" :style="{ '--fill': fill }" />
  </label>
</template>

<style scoped>
.slider {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.top {
  display: flex;
  justify-content: space-between;
  font-size: 12.5px;
}

.label {
  color: var(--text-2);
  font-weight: 500;
}

.value {
  font-weight: 600;
}

input[type='range'] {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 4px;
  border-radius: 4px;
  background: linear-gradient(to right, var(--brand) var(--fill), var(--border) var(--fill));
  outline: none;
  cursor: pointer;
}

input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--surface);
  border: 2px solid var(--brand);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
}

input[type='range']::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--surface);
  border: 2px solid var(--brand);
}
</style>
