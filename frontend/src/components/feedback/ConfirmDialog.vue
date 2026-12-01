<script setup>
/** Diálogo de confirmación animado (reemplaza window.confirm). */
import { AlertTriangle } from 'lucide-vue-next';

defineProps({
  open: Boolean,
  title: { type: String, required: true },
  message: String,
  confirmLabel: { type: String, default: 'Confirmar' },
  danger: Boolean,
});
defineEmits(['confirm', 'cancel']);
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="backdrop" @click.self="$emit('cancel')" @keydown.esc="$emit('cancel')">
        <div class="dialog" role="dialog" aria-modal="true">
          <div :class="['icon', { danger }]"><AlertTriangle :size="22" /></div>
          <h3>{{ title }}</h3>
          <p v-if="message" class="muted">{{ message }}</p>
          <div class="actions">
            <button class="btn" @click="$emit('cancel')">Cancelar</button>
            <button :class="['btn', danger ? 'btn-accent' : 'btn-primary']" autofocus @click="$emit('confirm')">{{ confirmLabel }}</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(7, 16, 18, 0.45);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: 16px;
}

.dialog {
  width: min(420px, 100%);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: 24px;
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.icon {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: var(--brand-soft);
  color: var(--brand-text);
}

.icon.danger {
  background: var(--accent-soft);
  color: var(--accent-strong);
}

h3 {
  font-size: 17px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 10px;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease;
}

.modal-enter-active .dialog,
.modal-leave-active .dialog {
  transition: transform 0.3s var(--ease-spring);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .dialog,
.modal-leave-to .dialog {
  transform: scale(0.92) translateY(10px);
}
</style>
