<script setup>
/** Supuestos (hojas 00 y 08), justificación del horizonte, fuentes (07) y registro de cambios (17). */
import { computed } from 'vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import BaseCard from '@/components/ui/BaseCard.vue';
import { useProject } from '@/composables/useProject';
import { money, number, percent } from '@/utils/format';

const { inputs, results } = useProject();
const proyecto = computed(() => inputs.value.proyecto);

/** Recorre una ruta tipo 'costos.items.workspace.unidades'; en listas busca por id. */
const leer = (obj, ruta) =>
  ruta.split('.').reduce((acc, k) => (Array.isArray(acc) ? acc.find((x) => String(x.id) === k) : acc?.[k]), obj);

/** Valor vivo del supuesto; el prefijo '@' lee un resultado calculado. */
const valor = (s) => {
  const v = s.ref.startsWith('@') ? leer(results.value, s.ref.slice(1)) : leer(inputs.value, s.ref);
  if (v === undefined || v === null || v === '') return '—';
  if (s.formato === 'sino') return v ? 'Sí' : 'No';
  if (s.formato === 'porcentaje') return percent(v, 2);
  if (s.formato === 'moneda') return money(v);
  return typeof v === 'number' ? number(v, Number.isInteger(v) ? 0 : 2) : String(v);
};

const grupos = computed(() => {
  const nombres = [...new Set(proyecto.value.supuestos.map((s) => s.grupo))];
  return nombres.map((nombre) => ({ nombre, items: proyecto.value.supuestos.filter((s) => s.grupo === nombre) }));
});

const esUrl = (t) => /^https?:\/\//.test(t ?? '');
</script>

<template>
  <div class="stack">
    <PageHeader eyebrow="Respaldo" title="Supuestos y fuentes" description="De dónde sale cada dato del modelo. Los valores se actualizan solos al editar el proyecto." />

    <BaseCard v-if="proyecto.justificacionHorizonte" title="Horizonte de evaluación" :subtitle="`${proyecto.horizonte} años`">
      <p class="why">{{ proyecto.justificacionHorizonte }}</p>
    </BaseCard>

    <BaseCard v-for="g in grupos" :key="g.nombre" :title="`Supuestos · ${g.nombre}`" flush>
      <div class="wrap">
        <table>
          <thead><tr><th>Variable</th><th class="num">Valor</th><th>Unidad</th><th>Fuente / nota</th></tr></thead>
          <tbody>
            <tr v-for="s in g.items" :key="s.variable">
              <td class="strong">{{ s.variable }}</td>
              <td class="num strong">{{ valor(s) }}</td>
              <td>{{ s.unidad }}</td>
              <td class="note">{{ s.nota }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <BaseCard title="Fuentes" flush>
      <div class="wrap">
        <table>
          <thead><tr><th>Fuente</th><th>Dato usado</th><th>Uso</th><th>Referencia</th><th>Nota</th></tr></thead>
          <tbody>
            <tr v-for="(f, i) in proyecto.fuentes" :key="i">
              <td class="strong">{{ f.fuente }}</td>
              <td>{{ f.dato }}</td>
              <td>{{ f.uso }}</td>
              <td class="ref">
                <a v-if="esUrl(f.referencia)" :href="f.referencia" target="_blank" rel="noopener noreferrer">Abrir enlace</a>
                <span v-else>{{ f.referencia }}</span>
              </td>
              <td class="note">{{ f.nota }}</td>
            </tr>
            <tr v-if="!proyecto.fuentes.length"><td colspan="5" class="note">Sin fuentes cargadas. Agréguelas en Datos → Proyecto.</td></tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <BaseCard v-if="proyecto.registroCambios.length" title="Registro de cambios" :subtitle="`${proyecto.registroCambios.length} cambios`" flush>
      <div class="wrap">
        <table>
          <thead><tr><th>Hoja</th><th>Concepto</th><th>Valor anterior</th><th>Valor nuevo</th><th>Motivo / fuente</th></tr></thead>
          <tbody>
            <tr v-for="(c, i) in proyecto.registroCambios" :key="i">
              <td><span class="chip">{{ c.hoja }}</span></td>
              <td class="strong">{{ c.concepto }}</td>
              <td>{{ c.anterior }}</td>
              <td>{{ c.nuevo }}</td>
              <td class="note">{{ c.motivo }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>
  </div>
</template>

<style scoped>
.why {
  line-height: 1.7;
  color: var(--text-2);
}

.wrap {
  overflow-x: auto;
}

table {
  width: 100%;
  min-width: 640px;
  border-collapse: collapse;
  font-size: 13px;
}

th,
td {
  padding: 10px 16px;
  border-bottom: 1px solid var(--border);
  text-align: left;
  vertical-align: top;
}

th {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-3);
}

.num {
  text-align: right;
  white-space: nowrap;
}

.strong {
  font-weight: 650;
}

.note {
  color: var(--text-2);
}

.ref a {
  color: var(--brand-text);
  font-weight: 650;
  white-space: nowrap;
}
</style>
