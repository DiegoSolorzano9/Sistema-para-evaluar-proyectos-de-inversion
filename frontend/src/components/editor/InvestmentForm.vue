<script setup>
import { computed } from 'vue';
import NumberField from '@/components/ui/NumberField.vue';
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue';
import ListEditor from './ListEditor.vue';
import { money } from '@/utils/format';
import { uid } from '@/utils/object';

const props = defineProps({ inputs: { type: Object, required: true } });

const columns = [
  { key: 'categoria', label: 'Rubro', type: 'text', width: '150px', placeholder: 'Equipos' },
  { key: 'detalle', label: 'Detalle', type: 'text', placeholder: 'Descripción del activo' },
  { key: 'cantidad', label: 'Cant.', type: 'number', width: '90px' },
  { key: 'precioUsd', label: 'Precio USD', type: 'number', width: '110px', step: 10 },
  { key: 'costoUnitario', label: 'Costo unitario', type: 'slot', width: '140px' },
  { key: 'vidaUtil', label: 'Vida útil', type: 'number', width: '90px' },
  { key: 'depreciable', label: 'Deprec.', type: 'bool', width: '70px' },
  { key: 'subtotal', label: 'Subtotal', type: 'slot', width: '140px' },
];

/** Con precio en USD el costo local se calcula: redondear(USD × tipo de cambio). */
const cotizado = (it) => it.precioUsd > 0 && props.inputs.proyecto.tipoCambio > 0;
const costoDe = (it) => (cotizado(it) ? Math.round(it.precioUsd * props.inputs.proyecto.tipoCambio) : it.costoUnitario);
const setCosto = (row, raw) => {
  const v = Number(raw);
  if (Number.isFinite(v)) row.costoUnitario = Math.max(0, v);
};

const subtotal = computed(() => props.inputs.inversion.items.reduce((a, it) => a + it.cantidad * costoDe(it), 0));
</script>

<template>
  <div class="form">
    <div class="params">
      <NumberField v-model="inputs.inversion.contingencia" label="Contingencia" suffix="% s/ inversión fija" :step="1" :min="0" />
      <NumberField v-model="inputs.inversion.mesesCapitalTrabajo" label="Capital de trabajo" suffix="meses de OPEX" :step="0.5" :min="0" />
      <div class="total">
        <span class="section-title">Inversión fija y diferida</span>
        <strong class="num">{{ money(subtotal, { decimals: 0 }) }}</strong>
      </div>
    </div>
    <ToggleSwitch
      v-model="inputs.inversion.reponerActivos"
      label="Reponer activos al terminar su vida útil"
      hint="Si un activo dura menos que el horizonte, se vuelve a comprar y su valor en libros final suma al salvamento"
    />
    <ListEditor
      v-model="inputs.inversion.items"
      :columns="columns"
      :new-row="() => ({ id: uid('activo'), categoria: 'Equipos', detalle: '', cantidad: 1, costoUnitario: 1000, vidaUtil: 5, depreciable: true, precioUsd: 0 })"
      add-label="Agregar activo"
    >
      <template #cell-costoUnitario="{ row }">
        <input class="cell-input num" type="number" step="100" :disabled="cotizado(row)" :value="costoDe(row)" @change="setCosto(row, $event.target.value)" />
      </template>
      <template #cell-subtotal="{ row }">
        <span class="num sub">{{ money(row.cantidad * costoDe(row), { decimals: 0 }) }}</span>
      </template>
    </ListEditor>
    <p class="subtle note">La depreciación es en línea recta (subtotal ÷ vida útil). Use vida útil 5 para gastos diferidos y desmarque "Deprec." para activos que no se deprecian (p. ej. terrenos). Si un activo tiene precio en USD, su costo se calcula con el tipo de cambio.</p>
  </div>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.params {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 14px;
  align-items: end;
}

.total {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 14px;
  border-radius: var(--radius);
  background: var(--brand-soft);
}

.total strong {
  font-size: 20px;
  color: var(--brand-text);
}

.sub {
  display: block;
  text-align: right;
  font-weight: 650;
  padding-right: 6px;
}

.note {
  font-size: 12.5px;
}

@media (max-width: 760px) {
  .params {
    grid-template-columns: 1fr;
  }
}
</style>
