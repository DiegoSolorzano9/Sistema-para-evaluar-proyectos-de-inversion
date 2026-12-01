<script setup>
/**
 * Tabla financiera genérica.
 * rows: [{ label, values, format?, kind?: 'total'|'subtotal'|'section'|'muted', tone?: boolean, hint?, cells? }]
 * `cells` permite pasar texto ya formateado (p. ej. estados) en lugar de números.
 */
import { byType, toneOf } from '@/utils/format';

defineProps({
  columns: { type: Array, required: true },
  rows: { type: Array, required: true },
  labelHeader: { type: String, default: 'Concepto' },
  format: { type: String, default: 'money' },
  dense: Boolean,
  labelWidth: { type: String, default: '220px' },
});
</script>

<template>
  <div class="table-wrap">
    <table :class="['fin', { dense }]" :style="{ '--label-w': labelWidth }">
      <thead>
        <tr>
          <th class="label-col">{{ labelHeader }}</th>
          <th v-for="col in columns" :key="col" class="num">{{ col }}</th>
        </tr>
      </thead>
      <tbody>
        <template v-for="(row, ri) in rows" :key="ri">
          <tr v-if="row.kind === 'section'" class="section">
            <td :colspan="columns.length + 1">{{ row.label }}</td>
          </tr>
          <tr v-else :class="row.kind">
            <td class="label-col">
              <span>{{ row.label }}</span>
              <span v-if="row.hint" class="hint">{{ row.hint }}</span>
            </td>
            <td
              v-for="(v, ci) in row.cells ?? row.values"
              :key="ci"
              :class="['num', row.tone ? `t-${toneOf(v)}` : '']"
            >
              {{ row.cells ? v : v == null ? '—' : byType(v, row.format ?? format) }}
            </td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-wrap {
  overflow-x: auto;
  width: 100%;
}

.fin {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

th,
td {
  padding: 10px 14px;
  white-space: nowrap;
  border-bottom: 1px solid var(--border);
}

.dense th,
.dense td {
  padding: 7px 12px;
}

th {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-3);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: var(--surface);
  position: sticky;
  top: 0;
}

.num {
  text-align: right;
}

.label-col {
  text-align: left;
  position: sticky;
  left: 0;
  background: var(--surface);
  z-index: 1;
  min-width: var(--label-w, 220px);
}

th.label-col {
  z-index: 2;
}

.hint {
  display: block;
  font-size: 11.5px;
  color: var(--text-3);
}

tbody tr:hover td {
  background: var(--surface-2);
}

tr.muted td {
  color: var(--text-2);
}

tr.subtotal td {
  font-weight: 600;
}

tr.total td {
  font-weight: 650;
  background: var(--surface-2);
  border-top: 1px solid var(--border-strong);
}

tr.section td {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--brand-text);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding-top: 16px;
  background: var(--surface);
}

tr:last-child td {
  border-bottom: 0;
}

.t-positive {
  color: var(--positive);
}

.t-negative {
  color: var(--negative);
}
</style>
