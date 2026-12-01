import { defineStore } from 'pinia';
import { ref } from 'vue';
import { projectApi, templateApi } from '@/services/api';

/** Catálogo de proyectos guardados y plantillas disponibles. */
export const useProjectsStore = defineStore('projects', () => {
  const items = ref([]);
  const templates = ref([]);
  const loading = ref(false);
  const error = ref(null);

  async function fetchAll() {
    loading.value = true;
    try {
      const [list, tpl] = await Promise.all([projectApi.list(), templateApi.list()]);
      items.value = list;
      templates.value = tpl;
      error.value = null;
    } catch (err) {
      error.value = err;
    } finally {
      loading.value = false;
    }
  }

  async function create(payload) {
    const created = await projectApi.create(payload);
    return created;
  }

  async function duplicate(id) {
    const copy = await projectApi.duplicate(id);
    await fetchAll();
    return copy;
  }

  async function remove(id) {
    await projectApi.remove(id);
    items.value = items.value.filter((p) => p.id !== id);
  }

  return { items, templates, loading, error, fetchAll, create, duplicate, remove };
});
