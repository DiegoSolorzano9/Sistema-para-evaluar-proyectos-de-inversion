<script setup>
/** Fórmula de Excel con botón para copiar al portapapeles (con confirmación animada). */
import { ref } from 'vue';
import { Check, Copy } from 'lucide-vue-next';
import { useToastStore } from '@/stores/toast';

const props = defineProps({
  text: { type: String, required: true },
  label: { type: String, default: '' },
  tone: { type: String, default: 'light' }, // light (sobre fondo oscuro) | plain
});

const copied = ref(false);
const toast = useToastStore();
let timer;

async function copy() {
  try {
    await navigator.clipboard.writeText(props.text);
    copied.value = true;
    toast.success('Fórmula copiada al portapapeles');
    clearTimeout(timer);
    timer = setTimeout(() => (copied.value = false), 1600);
  } catch {
    toast.error('No se pudo copiar la fórmula');
  }
}
</script>

<template>
  <button type="button" :class="['copy', tone, { copied }]" :title="`Copiar ${text}`" @click="copy">
    <span v-if="label" class="tag">{{ label }}</span>
    <code>{{ text }}</code>
    <Transition name="pop-icon" mode="out-in">
      <Check v-if="copied" key="ok" :size="14" />
      <Copy v-else key="cp" :size="14" />
    </Transition>
  </button>
</template>

<style scoped>
.copy {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 5px 10px 5px 6px;
  border-radius: 10px;
  border: 1px solid transparent;
  cursor: pointer;
  font: inherit;
  transition: transform 0.2s var(--ease-spring), background 0.2s, border-color 0.2s;
}

.copy:hover {
  transform: translateY(-1px);
}

.copy:active {
  transform: scale(0.97);
}

.copy code {
  font-family: var(--font-mono);
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.tag {
  flex: none;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 2px 6px;
  border-radius: 6px;
}

.light {
  background: rgba(255, 255, 255, 0.12);
  color: var(--hero-text);
}

.light .tag {
  background: #16935f;
  color: #fff;
}

.light:hover {
  background: rgba(255, 255, 255, 0.2);
}

.plain {
  background: var(--surface-2);
  border-color: var(--border);
  color: var(--brand-text);
}

.plain .tag {
  background: #16935f;
  color: #fff;
}

.plain:hover {
  border-color: var(--brand);
}

.copied.plain {
  border-color: var(--positive);
}

.pop-icon-enter-active,
.pop-icon-leave-active {
  transition: transform 0.18s var(--ease-spring), opacity 0.18s;
}

.pop-icon-enter-from,
.pop-icon-leave-to {
  transform: scale(0.4);
  opacity: 0;
}
</style>
