import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useWorkspaceStore } from '@/stores/workspace';
import { yearLabels, yearLabels0 } from '@/utils/format';

/** Acceso cómodo al proyecto abierto desde cualquier vista de resultados. */
export function useProject() {
  const ws = useWorkspaceStore();
  const { inputs, results } = storeToRefs(ws);
  const years = computed(() => yearLabels(results.value?.horizonte ?? 5));
  const years0 = computed(() => yearLabels0(results.value?.horizonte ?? 5));
  const tmar = computed(() => inputs.value?.evaluacion.tmar ?? 0);
  return { ws, inputs, results, years, years0, tmar };
}
