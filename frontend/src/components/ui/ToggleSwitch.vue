<script setup>
defineProps({ label: String, hint: String });
const model = defineModel({ type: Boolean });
</script>

<template>
  <label class="toggle">
    <span class="text">
      <span class="label">{{ label }}</span>
      <span v-if="hint" class="hint">{{ hint }}</span>
    </span>
    <button type="button" role="switch" :aria-checked="model" :class="['switch', { on: model }]" @click="model = !model">
      <span class="knob" />
    </button>
  </label>
</template>

<style scoped>
.toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 36px;
}

.label {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-2);
  display: block;
}

.hint {
  font-size: 11.5px;
  color: var(--text-3);
}

.switch {
  width: 36px;
  height: 20px;
  border-radius: 999px;
  border: 0;
  background: var(--border-strong);
  position: relative;
  cursor: pointer;
  transition: background 0.2s;
  flex-shrink: 0;
}

.switch.on {
  background: var(--brand);
}

.knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s;
}

.on .knob {
  transform: translateX(16px);
}
</style>
