<script setup>
/**
 * Campo numérico editable. Con `percent` muestra el valor ×100 y guarda la fracción.
 */
import { computed } from 'vue';

const props = defineProps({
  label: String,
  hint: String,
  prefix: String,
  suffix: String,
  step: { type: Number, default: 1 },
  min: Number,
  max: Number,
  percent: Boolean,
  compact: Boolean,
});
const model = defineModel({ type: Number });

const factor = computed(() => (props.percent ? 100 : 1));

const display = computed({
  get: () => (model.value == null ? '' : +(model.value * factor.value).toFixed(6)),
  set: (raw) => {
    const n = Number(raw);
    if (raw === '' || !Number.isFinite(n)) return;
    let v = n / factor.value;
    if (props.min != null) v = Math.max(props.min, v);
    if (props.max != null) v = Math.min(props.max, v);
    model.value = v;
  },
});
</script>

<template>
  <label :class="['field', { compact }]">
    <span v-if="label" class="field-label">{{ label }}</span>
    <span class="control">
      <span v-if="prefix" class="affix">{{ prefix }}</span>
      <input v-model.lazy="display" class="num" type="number" :step="step" inputmode="decimal" />
      <span v-if="suffix || percent" class="affix">{{ suffix ?? '%' }}</span>
    </span>
    <span v-if="hint" class="field-hint">{{ hint }}</span>
  </label>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.field-label {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-2);
}

.field-hint {
  font-size: 11.5px;
  color: var(--text-3);
}

.control {
  display: flex;
  align-items: center;
  height: 36px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  transition: border-color 0.15s, box-shadow 0.15s;
  overflow: hidden;
}

.compact .control {
  height: 32px;
}

.control:focus-within {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px var(--brand-soft);
}

input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  padding: 0 10px;
  text-align: right;
}

input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.affix {
  padding: 0 10px;
  color: var(--text-3);
  font-size: 12.5px;
  background: var(--surface-2);
  height: 100%;
  display: grid;
  place-items: center;
  white-space: nowrap;
}

.affix:first-child {
  border-right: 1px solid var(--border);
}

.affix:last-child {
  border-left: 1px solid var(--border);
}
</style>
