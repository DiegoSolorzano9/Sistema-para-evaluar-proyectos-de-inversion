import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';
import { modelApi, projectApi } from '@/services/api';
import { setCurrency } from '@/utils/format';
import { clone } from '@/utils/object';

const CALC_DELAY = 220;
const SAVE_DELAY = 900;

/**
 * Proyecto abierto: datos editables (inputs), resultados calculados y estado de guardado.
 * Cada cambio recalcula el modelo (como Excel) y se guarda automáticamente en el backend.
 */
export const useWorkspaceStore = defineStore('workspace', () => {
  const projectId = ref(null);
  const inputs = ref(null);
  const results = ref(null);
  const loading = ref(false);
  const calculating = ref(false);
  const error = ref(null);
  const saveState = ref('saved'); // saved | pending | saving | error
  const lastSavedAt = ref(null);

  let calcTimer;
  let saveTimer;
  let calcController;
  let stopWatch = null;

  const ready = computed(() => !!results.value && !!inputs.value);
  const horizonte = computed(() => inputs.value?.proyecto.horizonte ?? 5);
  const nombre = computed(() => inputs.value?.proyecto.nombre ?? '');

  async function calculate() {
    calcController?.abort();
    calcController = new AbortController();
    calculating.value = true;
    try {
      const data = await modelApi.calculate(inputs.value, { signal: calcController.signal });
      results.value = data.resultados;
      error.value = null;
    } catch (err) {
      if (err.name !== 'AbortError') error.value = err;
    } finally {
      calculating.value = false;
    }
  }

  async function save() {
    if (!projectId.value) return;
    saveState.value = 'saving';
    try {
      await projectApi.update(projectId.value, inputs.value);
      saveState.value = 'saved';
      lastSavedAt.value = new Date().toISOString();
    } catch {
      saveState.value = 'error';
    }
  }

  function onChange() {
    setCurrency(inputs.value?.proyecto.simbolo);
    clearTimeout(calcTimer);
    clearTimeout(saveTimer);
    calcTimer = setTimeout(calculate, CALC_DELAY);
    saveState.value = 'pending';
    saveTimer = setTimeout(save, SAVE_DELAY);
  }

  async function open(id) {
    if (projectId.value === id && inputs.value) return;
    stopWatch?.();
    loading.value = true;
    error.value = null;
    results.value = null;
    try {
      const project = await projectApi.get(id);
      projectId.value = id;
      inputs.value = clone(project.inputs);
      lastSavedAt.value = project.actualizadoEn;
      saveState.value = 'saved';
      setCurrency(inputs.value.proyecto.simbolo);
      await calculate();
      stopWatch = watch(inputs, onChange, { deep: true });
    } catch (err) {
      error.value = err;
      projectId.value = null;
    } finally {
      loading.value = false;
    }
  }

  /** Guarda inmediatamente (p. ej. antes de salir del proyecto). */
  async function flush() {
    if (saveState.value === 'pending') {
      clearTimeout(saveTimer);
      await save();
    }
  }

  function close() {
    stopWatch?.();
    stopWatch = null;
    projectId.value = null;
    inputs.value = null;
    results.value = null;
  }

  return {
    projectId,
    inputs,
    results,
    loading,
    calculating,
    error,
    saveState,
    lastSavedAt,
    ready,
    horizonte,
    nombre,
    open,
    close,
    flush,
    calculate,
  };
});
