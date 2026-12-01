<script setup>
/** Costos de infraestructura que escalan por tramos según los clientes de cada año (opcional). */
import { Plus, Trash2, X } from 'lucide-vue-next';
import NumberField from '@/components/ui/NumberField.vue';
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue';
import { uid } from '@/utils/object';

const props = defineProps({ inputs: { type: Object, required: true } });

const bases = [
  { value: 'clientes', label: 'Tramos por clientes' },
  { value: 'correos', label: 'Tramos por correos al mes' },
  { value: 'porcentaje', label: '% de otro componente' },
];

const addComponent = () => {
  props.inputs.infraestructura.componentes.push({
    id: uid('comp'),
    nombre: 'Nuevo componente',
    base: 'clientes',
    tramos: [{ hasta: 25, usd: 10 }],
    excedente: 20,
    referencia: '',
    porcentaje: 0,
  });
};

const addTier = (c) => {
  const last = c.tramos.at(-1);
  c.tramos.push({ hasta: last ? last.hasta * 2 : 25, usd: c.excedente });
};

const setNum = (obj, key, raw) => {
  const v = Number(raw);
  if (Number.isFinite(v)) obj[key] = Math.max(0, v);
};

/** Un componente porcentual solo puede referirse a uno anterior en la lista. */
const previous = (i) => props.inputs.infraestructura.componentes.slice(0, i);
</script>

<template>
  <section class="infra">
    <ToggleSwitch
      v-model="inputs.infraestructura.habilitada"
      label="Calcular infraestructura por tramos"
      hint="El costo enlazado se recalcula solo al cambiar la cantidad de clientes"
    />

    <Transition name="list">
      <div v-if="inputs.infraestructura.habilitada" class="body">
        <label class="link">
          <span class="label">Costo que reemplaza</span>
          <select v-model="inputs.infraestructura.itemCosto" class="input">
            <option value="">Agregar como línea nueva</option>
            <option v-for="it in inputs.costos.items" :key="it.id" :value="it.id">{{ it.concepto }}</option>
          </select>
        </label>

        <p class="subtle">Usa los clientes de Datos → Ingresos y el tipo de cambio de Datos → Proyecto.</p>

        <div class="params">
          <NumberField v-model="inputs.infraestructura.usuariosPorCliente" label="Usuarios por cliente" hint="Ej. estudiantes por colegio" :min="0" />
          <NumberField v-model="inputs.infraestructura.correosPorUsuario" label="Correos por usuario al mes" :min="0" />
          <NumberField v-model="inputs.infraestructura.transaccionesPorUsuario" label="Transacciones por usuario al año" hint="Ej. facturas" :min="0" />
          <NumberField v-model="inputs.infraestructura.costoTransaccion" label="Costo por transacción" :prefix="inputs.proyecto.simbolo" :step="0.05" :min="0" />
        </div>

        <TransitionGroup name="list" tag="div" class="comps">
          <article v-for="(c, i) in inputs.infraestructura.componentes" :key="c.id" class="comp">
            <div class="head">
              <input v-model="c.nombre" class="cell-input name" placeholder="Componente" />
              <select v-model="c.base" class="cell-input base">
                <option v-for="b in bases" :key="b.value" :value="b.value">{{ b.label }}</option>
              </select>
              <button type="button" class="btn btn-ghost btn-icon btn-sm" title="Eliminar componente" @click="inputs.infraestructura.componentes.splice(i, 1)">
                <Trash2 :size="15" />
              </button>
            </div>

            <div v-if="c.base === 'porcentaje'" class="pct">
              <input class="cell-input num" type="number" min="0" :value="c.porcentaje" @change="setNum(c, 'porcentaje', $event.target.value)" />
              <span>% de</span>
              <select v-model="c.referencia" class="cell-input">
                <option value="">Elegir componente</option>
                <option v-for="p in previous(i)" :key="p.id" :value="p.id">{{ p.nombre }}</option>
              </select>
            </div>

            <div v-else class="tiers">
              <div v-for="(t, k) in c.tramos" :key="k" class="tier">
                <span>Hasta</span>
                <input class="cell-input num" type="number" min="0" :value="t.hasta" @change="setNum(t, 'hasta', $event.target.value)" />
                <span>USD/mes</span>
                <input class="cell-input num" type="number" min="0" :value="t.usd" @change="setNum(t, 'usd', $event.target.value)" />
                <button type="button" class="btn btn-ghost btn-icon btn-sm" title="Quitar tramo" @click="c.tramos.splice(k, 1)"><X :size="13" /></button>
              </div>
              <div class="tier">
                <span>Más</span>
                <span class="subtle">del último</span>
                <span>USD/mes</span>
                <input class="cell-input num" type="number" min="0" :value="c.excedente" @change="setNum(c, 'excedente', $event.target.value)" />
              </div>
              <button type="button" class="btn btn-sm" @click="addTier(c)"><Plus :size="13" /> Tramo</button>
            </div>
          </article>
        </TransitionGroup>
        <button type="button" class="btn add" @click="addComponent"><Plus :size="15" /> Agregar componente</button>
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.infra,
.body,
.comps {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.comps {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 10px;
}

.link {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-width: 360px;
}

.params {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 12px;
  padding: 16px;
  border-radius: var(--radius-lg);
  background: var(--surface-2);
  border: 1px solid var(--border);
}

.comp {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--border);
  border-left: 4px solid var(--lagoon);
  border-radius: var(--radius);
  background: var(--surface);
}

.head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 36px;
  gap: 8px;
  align-items: center;
}

.name {
  font-weight: 650;
}

.base {
  grid-column: 1 / -1;
  grid-row: 2;
}

.pct,
.tier {
  display: grid;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-2);
}

.pct {
  grid-template-columns: 80px auto minmax(0, 1fr);
}

.tiers {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
}

.tier {
  grid-template-columns: 40px minmax(0, 1fr) 56px minmax(0, 1fr) 32px;
}

.tiers > .btn {
  align-self: flex-start;
}

.add {
  align-self: flex-start;
  border-style: dashed;
  color: var(--brand-text);
}
</style>
