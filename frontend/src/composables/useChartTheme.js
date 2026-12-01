import { computed } from 'vue';
import { useUiStore } from '@/stores/ui';

const read = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Paleta de gráficos leída desde los design tokens; se recalcula al cambiar de tema. */
export function useChartTheme() {
  const ui = useUiStore();

  return computed(() => {
    void ui.theme; // dependencia reactiva
    return {
      series: ['--chart-1', '--chart-2', '--chart-3', '--chart-4', '--chart-5', '--chart-6'].map(read),
      muted: read('--chart-muted'),
      positive: read('--positive'),
      negative: read('--negative'),
      warning: read('--warning'),
      brand: read('--brand'),
      accent: read('--accent'),
      grid: read('--chart-grid'),
      text: read('--text-2'),
      textStrong: read('--text'),
      surface: read('--surface'),
      border: read('--border'),
    };
  });
}

/** Resuelve `var(--token)` al color real (el canvas no entiende variables CSS). */
export const resolveColor = (c) =>
  typeof c === 'string' && c.startsWith('var(') ? read(c.slice(4, -1)) : c;

/** Añade transparencia a un color hex (#rrggbb). */
export const alpha = (hex, a) => {
  const h = (hex || '').replace('#', '');
  if (h.length !== 6) return hex;
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
