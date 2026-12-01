<script setup>
/** Fila de celdas numéricas, una por año del horizonte. */
import { watch } from 'vue';
import { resize } from '@/utils/object';

const props = defineProps({
  n: { type: Number, required: true },
  step: { type: Number, default: 1 },
});
const model = defineModel({ type: Array, required: true });

watch(
  () => props.n,
  (n) => {
    if (model.value.length !== n) model.value = resize(model.value, n);
  },
  { immediate: true },
);

const set = (i, raw) => {
  const v = Number(raw);
  if (!Number.isFinite(v)) return;
  const next = [...model.value];
  next[i] = Math.max(0, v);
  model.value = next;
};
</script>

<template>
  <div class="years" :style="{ '--n': n }">
    <label v-for="i in n" :key="i" class="cell">
      <span class="lbl">A{{ i }}</span>
      <input class="cell-input num" type="number" :step="step" :value="model[i - 1]" @change="set(i - 1, $event.target.value)" />
    </label>
  </div>
</template>

<style scoped>
.years {
  display: grid;
  grid-template-columns: repeat(var(--n), minmax(72px, 1fr));
  gap: 6px;
}

.cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.lbl {
  font-size: 10px;
  font-weight: 700;
  color: var(--text-3);
  padding-left: 2px;
}
</style>
