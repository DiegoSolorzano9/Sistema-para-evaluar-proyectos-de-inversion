<script setup>
import { CircleAlert, CircleCheck, X } from 'lucide-vue-next';
import { useToastStore } from '@/stores/toast';

const toasts = useToastStore();
</script>

<template>
  <div class="toasts" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="t in toasts.items" :key="t.id" :class="['toast', `tone-${t.tone}`]">
        <component :is="t.tone === 'negative' ? CircleAlert : CircleCheck" :size="18" />
        <span>{{ t.text }}</span>
        <button class="close" aria-label="Cerrar" @click="toasts.dismiss(t.id)"><X :size="14" /></button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.toast {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 260px;
  max-width: 380px;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--side-bg);
  color: var(--side-text-strong);
  box-shadow: var(--shadow-lg);
  font-weight: 600;
  font-size: 13px;
}

.tone-positive svg:first-child {
  color: #6ee7b7;
}

.tone-negative svg:first-child {
  color: #ffa494;
}

.close {
  margin-left: auto;
  border: 0;
  background: transparent;
  color: var(--side-text);
  cursor: pointer;
  display: grid;
  place-items: center;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.35s var(--ease-spring);
}

.toast-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(40px);
}
</style>
