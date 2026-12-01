import { onBeforeUnmount, reactive, ref, watch } from 'vue';
import { modelApi } from '@/services/api';
import { useWorkspaceStore } from '@/stores/workspace';

/** Simulador con factores (sliders) que consulta /model/simulate con debounce. */
export function useSimulation(delay = 160) {
  const ws = useWorkspaceStore();
  const base = () => ({ ventas: 1, costos: 1, inversion: 1, tasa: 0, tmar: ws.inputs.evaluacion.tmar });
  const factores = reactive(base());
  const result = ref(null);
  let timer;
  let controller;

  async function run() {
    controller?.abort();
    controller = new AbortController();
    try {
      result.value = await modelApi.simulate(ws.inputs, { ...factores }, { signal: controller.signal });
    } catch (err) {
      if (err.name !== 'AbortError') console.error(err);
    }
  }

  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(run, delay);
  };

  watch(factores, schedule, { deep: true });
  watch(() => ws.inputs, schedule, { deep: true });
  run();
  onBeforeUnmount(() => {
    clearTimeout(timer);
    controller?.abort();
  });

  return { factores, result, reset: () => Object.assign(factores, base()) };
}
