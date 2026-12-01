import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

const STORAGE_KEY = 'edugest-theme';

const readTheme = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* almacenamiento no disponible */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export const useUiStore = defineStore('ui', () => {
  const theme = ref(readTheme());
  const sidebarOpen = ref(false);

  const apply = (t) => document.documentElement.setAttribute('data-theme', t);
  apply(theme.value);

  watch(theme, (t) => {
    apply(t);
    try {
      localStorage.setItem(STORAGE_KEY, t);
    } catch {
      /* ignorar */
    }
  });

  const toggleTheme = () => {
    theme.value = theme.value === 'dark' ? 'light' : 'dark';
  };

  return { theme, sidebarOpen, toggleTheme };
});
