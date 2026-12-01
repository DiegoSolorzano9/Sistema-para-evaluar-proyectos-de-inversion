<script setup>
/** Pestañas segmentadas con indicador deslizante animado. */
import { nextTick, onMounted, ref, watch } from 'vue';

const props = defineProps({
  options: { type: Array, required: true }, // [{ value, label, icon? }]
});
const model = defineModel({ type: String, required: true });

const root = ref(null);
const indicator = ref({ left: 0, width: 0 });

const measure = async () => {
  await nextTick();
  const el = root.value?.querySelector('.seg-btn.active');
  if (el) indicator.value = { left: el.offsetLeft, width: el.offsetWidth };
};

onMounted(measure);
watch([model, () => props.options.length], measure);
</script>

<template>
  <div ref="root" class="seg" role="tablist">
    <span class="indicator" :style="{ transform: `translateX(${indicator.left}px)`, width: `${indicator.width}px` }" />
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      role="tab"
      :aria-selected="model === opt.value"
      :class="['seg-btn', { active: model === opt.value }]"
      @click="model = opt.value"
    >
      <component :is="opt.icon" v-if="opt.icon" :size="15" :stroke-width="2.2" />
      {{ opt.label }}
    </button>
  </div>
</template>

<style scoped>
.seg {
  position: relative;
  display: inline-flex;
  gap: 2px;
  padding: 4px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 12px;
  max-width: 100%;
  overflow-x: auto;
}

.indicator {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  border-radius: 9px;
  background: var(--surface);
  box-shadow: 0 1px 3px rgba(22, 33, 43, 0.1), 0 0 0 1px var(--border);
  transition: transform 0.35s var(--ease-out), width 0.35s var(--ease-out);
}

.seg-btn {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: 0;
  background: transparent;
  padding: 7px 14px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-2);
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.2s;
}

.seg-btn:hover {
  color: var(--text);
}

.seg-btn.active {
  color: var(--brand-text);
}
</style>
