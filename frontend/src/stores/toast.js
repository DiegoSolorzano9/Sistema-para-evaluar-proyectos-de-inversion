import { defineStore } from 'pinia';
import { ref } from 'vue';

/** Notificaciones efímeras (toasts). */
export const useToastStore = defineStore('toast', () => {
  const items = ref([]);
  let seq = 0;

  function push(text, { tone = 'positive', timeout = 2800 } = {}) {
    const id = ++seq;
    items.value.push({ id, text, tone });
    setTimeout(() => dismiss(id), timeout);
  }

  function dismiss(id) {
    items.value = items.value.filter((t) => t.id !== id);
  }

  return { items, push, dismiss, success: (t) => push(t), error: (t) => push(t, { tone: 'negative', timeout: 4500 }) };
});
