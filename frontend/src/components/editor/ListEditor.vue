<script setup>
/**
 * Editor genérico de listas (filas añadibles/eliminables con animación).
 * columns: [{ key, label, type: 'text'|'number'|'select'|'bool'|'slot', options?, width?, step?, placeholder? }]
 * Para celdas personalizadas use el slot `cell-<key>` (recibe { row, index }).
 */
import { Plus, Trash2 } from 'lucide-vue-next';

const props = defineProps({
  columns: { type: Array, required: true },
  newRow: { type: Function, required: true },
  addLabel: { type: String, default: 'Agregar fila' },
  empty: { type: String, default: 'Sin elementos todavía.' },
});
const rows = defineModel({ type: Array, required: true });

const add = () => {
  rows.value = [...rows.value, props.newRow(rows.value.length)];
};
const remove = (i) => {
  rows.value = rows.value.filter((_, idx) => idx !== i);
};
const setNum = (row, key, raw) => {
  const v = Number(raw);
  if (Number.isFinite(v)) row[key] = v;
};
</script>

<template>
  <div class="list">
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th v-for="c in columns" :key="c.key" :style="{ width: c.width }">{{ c.label }}</th>
            <th class="act" />
          </tr>
        </thead>
        <TransitionGroup tag="tbody" name="list">
          <tr v-for="(row, i) in rows" :key="row.id ?? i">
            <td v-for="c in columns" :key="c.key">
              <slot v-if="c.type === 'slot'" :name="`cell-${c.key}`" :row="row" :index="i" />
              <input v-else-if="c.type === 'text'" v-model="row[c.key]" class="cell-input" :placeholder="c.placeholder" />
              <input
                v-else-if="c.type === 'number'"
                class="cell-input num"
                type="number"
                :step="c.step ?? 1"
                :value="row[c.key]"
                @change="setNum(row, c.key, $event.target.value)"
              />
              <select v-else-if="c.type === 'select'" v-model="row[c.key]" class="cell-input">
                <option v-for="o in c.options" :key="o.value" :value="o.value">{{ o.label }}</option>
              </select>
              <label v-else-if="c.type === 'bool'" class="check">
                <input v-model="row[c.key]" type="checkbox" />
                <span />
              </label>
            </td>
            <td class="act">
              <button class="btn btn-ghost btn-icon btn-sm del" title="Eliminar" @click="remove(i)"><Trash2 :size="15" /></button>
            </td>
          </tr>
        </TransitionGroup>
      </table>
    </div>
    <p v-if="!rows.length" class="empty">{{ empty }}</p>
    <button class="btn add" @click="add"><Plus :size="15" /> {{ addLabel }}</button>
  </div>
</template>

<style scoped>
.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.table-wrap {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0 4px;
  font-size: 13px;
}

th {
  text-align: left;
  font-size: 11px;
  font-weight: 700;
  color: var(--text-3);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 0 6px 4px;
  white-space: nowrap;
}

td {
  padding: 2px 4px;
  vertical-align: middle;
}

.act {
  width: 40px;
}

.del {
  color: var(--text-3);
}

.del:hover {
  color: var(--negative);
  background: var(--negative-soft);
}

.empty {
  color: var(--text-3);
  font-size: 13px;
  padding: 8px 4px;
}

.add {
  align-self: flex-start;
  border-style: dashed;
  color: var(--brand-text);
}

.add:hover {
  border-color: var(--brand);
  background: var(--brand-soft);
}

.check {
  display: inline-flex;
  cursor: pointer;
}

.check input {
  display: none;
}

.check span {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  border: 1.5px solid var(--border-strong);
  display: grid;
  place-items: center;
  transition: all 0.2s var(--ease-spring);
}

.check input:checked + span {
  background: var(--brand);
  border-color: var(--brand);
  transform: scale(1.05);
}

.check input:checked + span::after {
  content: '';
  width: 5px;
  height: 9px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg) translate(-1px, -1px);
}
</style>
