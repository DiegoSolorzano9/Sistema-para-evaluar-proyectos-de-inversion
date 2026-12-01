<script setup>
defineProps({
  tone: { type: String, default: 'neutral' }, // brand | accent | saffron | positive | negative | warning | neutral
  dot: Boolean,
  pulse: Boolean,
});
</script>

<template>
  <span :class="['badge', `tone-${tone}`]">
    <span v-if="dot" :class="['dot', { pulse }]" />
    <slot />
  </span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 650;
  background: var(--surface-2);
  color: var(--text-2);
  border: 1px solid var(--border);
  white-space: nowrap;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.dot.pulse {
  animation: pulse-ring 1.4s ease-out infinite;
}

.tone-brand {
  background: var(--brand-soft);
  color: var(--brand-text);
  border-color: transparent;
}

.tone-accent {
  background: var(--accent-soft);
  color: var(--accent-strong);
  border-color: transparent;
}

.tone-saffron,
.tone-warning {
  background: var(--saffron-soft);
  color: var(--warning);
  border-color: transparent;
}

.tone-positive {
  background: var(--positive-soft);
  color: var(--positive);
  border-color: transparent;
}

.tone-negative {
  background: var(--negative-soft);
  color: var(--negative);
  border-color: transparent;
}
</style>
