<script setup>
import { Plus, Trash2 } from 'lucide-vue-next';
import NumberField from '@/components/ui/NumberField.vue';
import ListEditor from './ListEditor.vue';
import YearCells from './YearCells.vue';
import InfrastructureForm from './InfrastructureForm.vue';
import { uid, resize } from '@/utils/object';

const props = defineProps({ inputs: { type: Object, required: true } });

const personalColumns = [
  { key: 'cargo', label: 'Cargo', type: 'text', placeholder: 'Ej. Operario' },
  { key: 'cantidad', label: 'Cantidad', type: 'number', width: '110px' },
  { key: 'sueldo', label: 'Sueldo mensual', type: 'slot', width: '160px' },
  { key: 'usaSalarioMinimo', label: 'Usa SMN', type: 'bool', width: '90px' },
];

const modes = [
  { value: 'mensual', label: 'Mensual' },
  { value: 'lista', label: 'Por año' },
  { value: 'porcentaje', label: '% ventas' },
  { value: 'usd', label: 'En USD' },
  { value: 'porCliente', label: 'Por cliente' },
  { value: 'porClienteNuevo', label: 'Por cliente nuevo' },
];

const calculado = (it) => props.inputs.infraestructura?.habilitada && props.inputs.infraestructura.itemCosto === it.id;

const setMode = (it, modo) => {
  it.modo = modo;
  if (modo === 'lista') it.montos = resize(it.montos?.length ? it.montos : [it.monto], props.inputs.proyecto.horizonte);
  if (['porcentaje', 'porCliente', 'porClienteNuevo'].includes(modo)) it.tipo = 'variable';
  if (modo === 'usd') {
    it.unidades ??= 1;
    it.precioUsd ??= 0;
  }
};

const setSueldo = (row, raw) => {
  const v = Number(raw);
  if (Number.isFinite(v)) row.sueldo = Math.max(0, v);
};

const addItem = () => {
  props.inputs.costos.items.push({
    id: uid('costo'),
    concepto: 'Nuevo costo',
    categoria: 'Operación',
    tipo: 'fijo',
    modo: 'mensual',
    monto: 500,
    montos: [],
    porcentaje: 0,
    ajusteInflacion: true,
    vinculadoLocalizacion: false,
  });
};
</script>

<template>
  <div class="form">
    <div class="params">
      <NumberField v-model="inputs.costos.inflacion" label="Inflación anual" suffix="%" :step="0.1" hint="Ajusta costos fijos y sueldos" />
      <NumberField v-model="inputs.costos.beneficios.cargasSociales" label="Aportes patronales" suffix="%" :step="0.01" />
      <NumberField v-model="inputs.costos.beneficios.aguinaldo" label="Aguinaldo" suffix="%" :step="0.01" />
      <NumberField v-model="inputs.costos.beneficios.indemnizacion" label="Indemnización" suffix="%" :step="0.01" />
      <NumberField v-model="inputs.costos.salarioMinimo" label="Salario mínimo" :prefix="inputs.proyecto.simbolo" :step="50" :min="0" />
    </div>

    <section>
      <h4 class="sub">Personal</h4>
      <ListEditor
        v-model="inputs.costos.personal"
        :columns="personalColumns"
        :new-row="() => ({ id: uid('cargo'), cargo: '', cantidad: 1, sueldo: 3300, usaSalarioMinimo: false })"
        add-label="Agregar cargo"
      >
        <template #cell-sueldo="{ row }">
          <input
            class="cell-input num"
            type="number"
            step="50"
            :disabled="row.usaSalarioMinimo && inputs.costos.salarioMinimo > 0"
            :value="row.usaSalarioMinimo && inputs.costos.salarioMinimo > 0 ? inputs.costos.salarioMinimo : row.sueldo"
            @change="setSueldo(row, $event.target.value)"
          />
        </template>
      </ListEditor>
    </section>

    <section>
      <h4 class="sub">Costos operativos</h4>
      <TransitionGroup name="list" tag="div" class="items">
        <article v-for="(it, i) in inputs.costos.items" :key="it.id" :class="['item', `t-${it.tipo}`]">
          <div class="item-main">
            <input v-model="it.concepto" class="cell-input concept" placeholder="Concepto" />
            <input v-model="it.categoria" class="cell-input cat" placeholder="Categoría" list="cost-categories" />
            <div class="type">
              <button type="button" :class="{ on: it.tipo === 'fijo' }" @click="it.tipo = 'fijo'">Fijo</button>
              <button type="button" :class="{ on: it.tipo === 'variable' }" @click="it.tipo = 'variable'">Variable</button>
            </div>
            <select class="cell-input mode" :disabled="calculado(it)" :value="it.modo" @change="setMode(it, $event.target.value)">
              <option v-for="m in modes" :key="m.value" :value="m.value">{{ m.label }}</option>
            </select>
            <button class="btn btn-ghost btn-icon btn-sm del" title="Eliminar" @click="inputs.costos.items.splice(i, 1)"><Trash2 :size="15" /></button>
          </div>
          <div class="item-value">
            <span v-if="calculado(it)" class="auto">Calculado automáticamente por la infraestructura por tramos</span>
            <template v-else-if="it.modo === 'mensual'">
              <NumberField v-model="it.monto" :prefix="inputs.proyecto.simbolo" suffix="/ mes" compact :min="0" :step="50" />
              <label class="opt"><input v-model="it.ajusteInflacion" type="checkbox" /> Ajustar por inflación</label>
              <label v-if="inputs.localizacion.habilitada" class="opt"><input v-model="it.vinculadoLocalizacion" type="checkbox" /> Usar costo de la localización elegida</label>
            </template>
            <YearCells v-else-if="it.modo === 'lista'" v-model="it.montos" :n="inputs.proyecto.horizonte" :step="50" />
            <template v-else-if="it.modo === 'usd'">
              <NumberField v-model="it.unidades" suffix="unidades" compact :min="0" />
              <NumberField v-model="it.precioUsd" prefix="USD" suffix="/ mes c/u" compact :min="0" :step="1" />
              <span class="auto">× tipo de cambio {{ inputs.proyecto.tipoCambio }}</span>
            </template>
            <NumberField v-else-if="it.modo === 'porCliente'" v-model="it.monto" :prefix="inputs.proyecto.simbolo" suffix="por cliente / mes" compact :min="0" />
            <NumberField v-else-if="it.modo === 'porClienteNuevo'" v-model="it.monto" :prefix="inputs.proyecto.simbolo" suffix="por cliente nuevo" compact :min="0" />
            <NumberField v-else v-model="it.porcentaje" suffix="% de los ingresos" compact :min="0" :step="0.5" />
          </div>
        </article>
      </TransitionGroup>
      <datalist id="cost-categories">
        <option v-for="c in ['Operación', 'Tecnología', 'Comercial', 'Administración', 'Costo de ventas', 'Variable', 'Logística']" :key="c" :value="c" />
      </datalist>
      <button class="btn add" @click="addItem"><Plus :size="16" /> Agregar costo</button>
    </section>

    <section>
      <h4 class="sub">Infraestructura por tramos</h4>
      <InfrastructureForm :inputs="inputs" />
    </section>
  </div>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.params {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  padding: 16px;
  border-radius: var(--radius-lg);
  background: var(--surface-2);
  border: 1px solid var(--border);
}

.sub {
  font-size: 14px;
  margin-bottom: 10px;
}

.items {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 10px;
}

.item {
  border: 1px solid var(--border);
  border-left: 4px solid var(--brand);
  border-radius: var(--radius);
  padding: 10px 12px;
  background: var(--surface);
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: border-color 0.25s, box-shadow 0.25s;
}

.item.t-variable {
  border-left-color: var(--accent);
}

.item:focus-within {
  box-shadow: 0 0 0 3px var(--brand-soft);
}

.item-main {
  display: grid;
  grid-template-columns: minmax(160px, 2fr) minmax(110px, 1fr) auto 120px 36px;
  gap: 8px;
  align-items: center;
}

.concept {
  font-weight: 650;
}

.type {
  display: inline-flex;
  padding: 3px;
  border-radius: 9px;
  background: var(--surface-2);
  border: 1px solid var(--border);
}

.type button {
  border: 0;
  background: transparent;
  padding: 4px 10px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 650;
  color: var(--text-3);
  cursor: pointer;
  transition: all 0.2s;
}

.type button.on {
  background: var(--surface);
  color: var(--text);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

.t-variable .type button.on {
  color: var(--accent-strong);
}

.item-value {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  overflow-x: auto;
}

.item-value > :first-child {
  max-width: 260px;
}

.item-value > .auto {
  max-width: none;
  font-size: 12.5px;
  font-weight: 650;
  color: var(--brand-text);
}

.opt {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--text-2);
  cursor: pointer;
}

.opt input {
  accent-color: var(--brand);
}

.del:hover {
  color: var(--negative);
  background: var(--negative-soft);
}

.add {
  border-style: dashed;
  color: var(--brand-text);
}

.add:hover {
  border-color: var(--brand);
  background: var(--brand-soft);
}

@media (max-width: 900px) {
  .params {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .item-main {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
