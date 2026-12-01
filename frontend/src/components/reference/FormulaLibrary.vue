<script setup>
/** Biblioteca de fórmulas con búsqueda resaltada, filtro por grupo y fichas interactivas. */
import { computed, onMounted, ref } from 'vue';
import { Building2, Clock3, Gauge, Landmark, Percent, Search, SearchX, Waves, X } from 'lucide-vue-next';
import FormulaItem from './FormulaItem.vue';
import LoadingState from '@/components/feedback/LoadingState.vue';
import { referenceApi } from '@/services/api';
import { useProjectsStore } from '@/stores/projects';

defineEmits(['probar']);

const ICONS = { clock: Clock3, percent: Percent, building: Building2, waves: Waves, gauge: Gauge, landmark: Landmark };

const grupos = ref([]);
const loading = ref(true);
const query = ref('');
const activo = ref('todas');
const projects = useProjectsStore();

onMounted(async () => {
  try {
    grupos.value = await referenceApi.formulas();
  } finally {
    loading.value = false;
  }
  if (!projects.items.length) projects.fetchAll().catch(() => {});
});

/** Proyecto al que apuntan los enlaces "En el modelo" (el primero de la galería). */
const enlaceModelo = computed(() => {
  const p = projects.items[0];
  return p ? { to: `/p/${p.id}`, nombre: p.nombre } : null;
});

const total = computed(() => grupos.value.reduce((a, g) => a + g.items.length, 0));

const normal = (s) => (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const filtrados = computed(() => {
  const q = normal(query.value.trim());
  return grupos.value
    .filter((g) => activo.value === 'todas' || g.id === activo.value)
    .map((g) => ({
      ...g,
      items: q
        ? g.items.filter((f) => normal(`${f.nombre} ${f.expresion} ${f.descripcion} ${f.excel} ${(f.variables ?? []).flat().join(' ')}`).includes(q))
        : g.items,
    }))
    .filter((g) => g.items.length);
});

const visibles = computed(() => filtrados.value.reduce((a, g) => a + g.items.length, 0));
const sugerencias = ['VPN', 'TIR', 'PAGO', 'anualidad', 'inflación', 'IUE'];
</script>

<template>
  <div class="lib">
    <div class="toolbar">
      <label class="search">
        <Search :size="17" />
        <input v-model="query" placeholder="Buscar por nombre, símbolo o función de Excel…" />
        <button v-if="query" type="button" class="clear" title="Limpiar" @click="query = ''"><X :size="15" /></button>
      </label>
      <span class="count">
        <strong>{{ visibles }}</strong> de {{ total }} fórmulas
      </span>
    </div>

    <div class="chips" role="tablist">
      <button type="button" :class="['chip', { on: activo === 'todas' }]" @click="activo = 'todas'">Todas</button>
      <button
        v-for="g in grupos"
        :key="g.id"
        type="button"
        :class="['chip', `tone-${g.tono}`, { on: activo === g.id }]"
        @click="activo = activo === g.id ? 'todas' : g.id"
      >
        <component :is="ICONS[g.icono]" :size="14" />
        {{ g.grupo }}
        <span class="n">{{ g.items.length }}</span>
      </button>
    </div>

    <LoadingState v-if="loading" />

    <div v-else-if="!filtrados.length" class="empty">
      <SearchX :size="34" />
      <strong>Sin resultados para “{{ query }}”</strong>
      <span>Prueba con:</span>
      <div class="sugs">
        <button v-for="s in sugerencias" :key="s" type="button" class="chip" @click="query = s">{{ s }}</button>
      </div>
    </div>

    <TransitionGroup v-else name="list" tag="div" class="groups">
      <section v-for="g in filtrados" :key="g.id" :class="['group', `tone-${g.tono}`]">
        <header class="g-head">
          <span class="g-icon"><component :is="ICONS[g.icono]" :size="20" /></span>
          <div>
            <h3 class="display">{{ g.grupo }}</h3>
            <p>{{ g.descripcion }}</p>
          </div>
          <span class="g-count">{{ g.items.length }}</span>
        </header>
        <TransitionGroup name="list" tag="div" class="cards">
          <FormulaItem
            v-for="f in g.items"
            :key="f.id"
            :formula="f"
            :tono="g.tono"
            :query="query"
            :enlace-modelo="enlaceModelo"
            @probar="$emit('probar', $event)"
          />
        </TransitionGroup>
      </section>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.lib {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.search {
  flex: 1 1 320px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  height: 46px;
  border-radius: 14px;
  background: var(--surface);
  border: 1.5px solid var(--border);
  color: var(--text-3);
  box-shadow: var(--shadow-sm);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search:focus-within {
  border-color: var(--brand);
  box-shadow: 0 0 0 4px var(--brand-soft);
}

.search input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 14px;
}

.clear {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: none;
  background: var(--surface-2);
  color: var(--text-2);
  cursor: pointer;
}

.count {
  font-size: 13px;
  color: var(--text-3);
}

.count strong {
  color: var(--text);
  font-size: 15px;
}

.chips,
.sugs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  --tone: var(--brand);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border-radius: 999px;
  border: 1.5px solid var(--border);
  background: var(--surface);
  color: var(--text-2);
  font: inherit;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s var(--ease-spring), background 0.2s, border-color 0.2s, color 0.2s;
}

.chip:hover {
  transform: translateY(-1px);
  border-color: var(--tone);
  color: var(--tone);
}

.chip.on {
  background: var(--tone);
  border-color: var(--tone);
  color: var(--on-tone, #fff);
}

.chip .n {
  padding: 0 6px;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 16%, transparent);
  font-size: 11px;
}

.tone-accent {
  --tone: var(--accent);
  --on-tone: var(--on-accent);
}

.tone-saffron {
  --tone: var(--saffron);
}

.tone-lagoon {
  --tone: var(--lagoon);
}

.tone-plum {
  --tone: var(--plum);
}

.tone-positive {
  --tone: var(--positive);
}

.tone-brand {
  --tone: var(--brand);
}

.groups {
  display: flex;
  flex-direction: column;
  gap: 26px;
}

.g-head {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 14px;
}

.g-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: var(--tone);
  color: var(--on-tone, #fff);
  box-shadow: 0 10px 22px -12px var(--tone);
}

.g-head h3 {
  margin: 0;
  font-size: 20px;
}

.g-head p {
  margin: 2px 0 0;
  font-size: 13px;
  color: var(--text-3);
}

.g-count {
  margin-left: auto;
  font-family: var(--font-display);
  font-size: 28px;
  color: color-mix(in srgb, var(--tone) 55%, var(--text-3));
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 14px;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 48px 16px;
  color: var(--text-3);
  text-align: center;
}

.empty strong {
  color: var(--text);
  font-size: 15px;
}

@media (max-width: 760px) {
  .chips {
    flex-wrap: nowrap;
    overflow-x: auto;
    margin: 0 -16px;
    padding: 2px 16px 6px;
    scrollbar-width: none;
  }

  .chips::-webkit-scrollbar {
    display: none;
  }

  .chip {
    flex: none;
  }
}

@media (max-width: 560px) {
  .cards {
    grid-template-columns: minmax(0, 1fr);
  }

  .g-count {
    display: none;
  }
}
</style>
