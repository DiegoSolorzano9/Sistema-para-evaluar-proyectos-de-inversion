<script setup>
/** Ficha de una fórmula: notación, descripción, variables, ejemplo resuelto y equivalente en Excel. */
import { computed, ref } from 'vue';
import { ChevronDown, ExternalLink, FlaskConical, Play } from 'lucide-vue-next';
import CopyChip from './CopyChip.vue';

const props = defineProps({
  formula: { type: Object, required: true },
  tono: { type: String, default: 'brand' },
  query: { type: String, default: '' },
  enlaceModelo: { type: Object, default: null }, // { to, nombre } proyecto donde se aplica
});
defineEmits(['probar']);

const open = ref(false);

const escape = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** Resalta las coincidencias de búsqueda (texto escapado antes de insertar <mark>). */
const mark = (text) => {
  const safe = escape(text ?? '');
  const q = props.query.trim();
  if (!q) return safe;
  const re = new RegExp(`(${escape(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return safe.replace(re, '<mark>$1</mark>');
};

const destino = computed(() =>
  props.enlaceModelo && props.formula.seccion != null ? `${props.enlaceModelo.to}${props.formula.seccion ? `/${props.formula.seccion}` : ''}` : null,
);
</script>

<template>
  <article :class="['fi', `tone-${tono}`, { open }]">
    <header class="fi-head">
      <h4 v-html="mark(formula.nombre)" />
      <button v-if="formula.probar" type="button" class="try" @click="$emit('probar', formula.probar)">
        <Play :size="13" /> Probar
      </button>
    </header>

    <div class="expr-box">
      <span class="expr" v-html="mark(formula.expresion)" />
    </div>

    <p class="desc" v-html="mark(formula.descripcion)" />

    <ul v-if="formula.variables?.length" class="vars">
      <li v-for="[s, d] in formula.variables" :key="s">
        <b>{{ s }}</b><span>{{ d }}</span>
      </li>
    </ul>

    <button v-if="formula.ejemplo" type="button" class="ex-toggle" :aria-expanded="open" @click="open = !open">
      <FlaskConical :size="14" /> Ejemplo resuelto
      <ChevronDown :size="15" class="chev" />
    </button>
    <div class="ex-wrap">
      <div class="ex">
        <div class="ex-inner">
          <span class="ex-q">{{ formula.ejemplo?.enunciado }}</span>
          <code class="ex-a">{{ formula.ejemplo?.resultado }}</code>
        </div>
      </div>
    </div>

    <footer class="fi-foot">
      <CopyChip :text="formula.excel" label="Excel" tone="plain" />
      <RouterLink v-if="destino" :to="destino" class="model-link" :title="`Ver en ${enlaceModelo.nombre}`">
        <ExternalLink :size="13" /> En el modelo
      </RouterLink>
    </footer>
  </article>
</template>

<style scoped>
.fi {
  --tone: var(--brand);
  --tone-soft: var(--brand-soft);
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px 18px 16px;
  border-radius: var(--radius-lg);
  background: var(--surface);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: transform 0.25s var(--ease-spring), box-shadow 0.25s, border-color 0.25s;
}

.fi::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 4px;
  background: var(--tone);
}

.fi:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md, var(--shadow-sm));
  border-color: color-mix(in srgb, var(--tone) 45%, var(--border));
}

.tone-accent {
  --tone: var(--accent);
  --on-tone: var(--on-accent);
  --tone-soft: var(--accent-soft);
}

.tone-saffron {
  --tone: var(--saffron);
  --tone-soft: var(--saffron-soft);
}

.tone-lagoon {
  --tone: var(--lagoon);
  --tone-soft: color-mix(in srgb, var(--lagoon) 14%, transparent);
}

.tone-plum {
  --tone: var(--plum);
  --tone-soft: color-mix(in srgb, var(--plum) 14%, transparent);
}

.tone-positive {
  --tone: var(--positive);
  --tone-soft: var(--positive-soft);
}

.fi-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

h4 {
  margin: 0;
  font-size: 15px;
  font-weight: 750;
  color: var(--text);
}

.try {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border-radius: 999px;
  border: none;
  background: var(--tone);
  color: var(--on-tone, #fff);
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s var(--ease-spring), filter 0.2s;
}

.try:hover {
  transform: scale(1.05);
  filter: brightness(1.08);
}

.expr-box {
  padding: 16px 14px;
  border-radius: 14px;
  background: var(--tone-soft);
  text-align: center;
}

.expr {
  font-family: var(--font-display);
  font-size: 19px;
  font-style: italic;
  line-height: 1.4;
  color: var(--text);
  overflow-wrap: anywhere;
}

.desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--text-2);
}

.vars {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.vars li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px 3px 3px;
  border-radius: 999px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  font-size: 11.5px;
  color: var(--text-2);
}

.vars b {
  display: inline-grid;
  place-items: center;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--tone);
  color: var(--on-tone, #fff);
  font-family: var(--font-mono);
  font-size: 11px;
}

.ex-toggle {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: none;
  background: none;
  color: var(--text-2);
  font: inherit;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}

.ex-toggle:hover {
  color: var(--tone);
}

.chev {
  transition: transform 0.3s var(--ease-spring);
}

.open .chev {
  transform: rotate(180deg);
}

/* Desplegable animado con grid-template-rows */
.ex-wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.35s var(--ease-out);
  margin-top: -8px;
}

.open .ex-wrap {
  grid-template-rows: 1fr;
  margin-top: 0;
}

.ex {
  overflow: hidden;
}

.ex-inner {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px dashed color-mix(in srgb, var(--tone) 55%, var(--border));
}

.ex-q {
  font-size: 12.5px;
  color: var(--text-2);
}

.ex-a {
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text);
  overflow-wrap: anywhere;
}

.fi-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: auto;
}

.model-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 700;
  color: var(--text-3);
  text-decoration: none;
}

.model-link:hover {
  color: var(--tone);
}

:deep(mark) {
  background: color-mix(in srgb, var(--saffron) 45%, transparent);
  color: inherit;
  border-radius: 3px;
  padding: 0 1px;
}
</style>
