import { onBeforeUnmount, ref, watch } from 'vue';

const easeOutExpo = (t) => (t === 1 ? 1 : 1 - 2 ** (-10 * t));

/** Interpola suavemente un valor numérico reactivo (efecto contador). */
export function useTween(source, { duration = 900 } = {}) {
  const value = ref(typeof source() === 'number' ? 0 : source());
  let frame;

  const animate = (to) => {
    cancelAnimationFrame(frame);
    if (typeof to !== 'number' || !Number.isFinite(to)) {
      value.value = to;
      return;
    }
    const from = typeof value.value === 'number' && Number.isFinite(value.value) ? value.value : 0;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      value.value = from + (to - from) * easeOutExpo(t);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  watch(source, animate, { immediate: true });
  onBeforeUnmount(() => cancelAnimationFrame(frame));
  return value;
}
