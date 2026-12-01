<script setup>
import { Plus, Trash2 } from 'lucide-vue-next';
import NumberField from '@/components/ui/NumberField.vue';
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue';
import Sparkline from '@/components/ui/Sparkline.vue';
import YearCells from './YearCells.vue';
import MonthlyCurveEditor from './MonthlyCurveEditor.vue';
import { money } from '@/utils/format';
import { uid } from '@/utils/object';
import { cantidadesDerivadas, cierreClientes, esLineaDerivada } from '@/utils/mercado';

const props = defineProps({ inputs: { type: Object, required: true } });

const n = () => props.inputs.proyecto.horizonte;
const factorIva = () => (props.inputs.ingresos.incluyeIva ? 1 + props.inputs.ingresos.iva / 100 : 1);

const cantidadesDe = (l) => (esLineaDerivada(props.inputs, l) ? cantidadesDerivadas(props.inputs) : l.cantidades);
const setCliente = (i, raw) => {
  const v = Number(raw);
  if (!Number.isFinite(v)) return;
  const next = cierreClientes(props.inputs);
  next[i] = Math.max(0, v);
  props.inputs.mercado.clientes = next;
};

const revenueOf = (l) =>
  cantidadesDe(l).map((q, t) => (q * l.precio * (1 + (l.crecimientoPrecio || 0) / 100) ** t) / factorIva());

const add = () => {
  props.inputs.ingresos.lineas.push({
    id: uid('linea'),
    nombre: 'Nuevo producto',
    unidad: 'unidad',
    precio: 100,
    cantidades: Array(n()).fill(1000),
    crecimientoPrecio: 0,
  });
};
const remove = (i) => props.inputs.ingresos.lineas.splice(i, 1);
</script>

<template>
  <div class="form">
    <div class="iva">
      <ToggleSwitch v-model="inputs.ingresos.incluyeIva" label="Los precios incluyen IVA" hint="Se descuenta para obtener el ingreso neto" />
      <NumberField v-if="inputs.ingresos.incluyeIva" v-model="inputs.ingresos.iva" label="Tasa de IVA" suffix="%" compact />
    </div>

    <TransitionGroup name="list" tag="div" class="lines">
      <article v-for="(l, i) in inputs.ingresos.lineas" :key="l.id" class="line">
        <header class="line-head">
          <span class="dot" :style="{ background: `var(--chart-${(i % 6) + 1})` }" />
          <input v-model="l.nombre" class="name" placeholder="Producto o servicio" />
          <Sparkline :values="revenueOf(l)" :color="`var(--chart-${(i % 6) + 1})`" :width="110" :height="30" />
          <button class="btn btn-ghost btn-icon btn-sm del" title="Eliminar línea" @click="remove(i)"><Trash2 :size="15" /></button>
        </header>
        <div class="line-grid">
          <label class="label">
            Unidad de venta
            <input v-model="l.unidad" class="input" placeholder="unidad, kg, mes…" />
          </label>
          <NumberField v-model="l.precio" label="Precio unitario" :prefix="inputs.proyecto.simbolo" :step="1" :min="0" />
          <NumberField v-model="l.crecimientoPrecio" label="Crecimiento anual del precio" suffix="%" :step="0.5" />
        </div>
        <div class="qty">
          <span class="section-title">Cantidad vendida por año</span>
          <p v-if="esLineaDerivada(inputs, l)" class="derived">
            Calculada desde los clientes:
            <span v-for="(q, t) in cantidadesDe(l)" :key="t" class="num">A{{ t + 1 }}: {{ Math.round(q * 100) / 100 }}</span>
          </p>
          <YearCells v-else v-model="l.cantidades" :n="inputs.proyecto.horizonte" :step="10" />
        </div>
        <footer class="line-foot">
          Ingreso neto Año 1 <strong class="num">{{ money(revenueOf(l)[0] ?? 0, { decimals: 0 }) }}</strong>
          · Año {{ inputs.proyecto.horizonte }} <strong class="num">{{ money(revenueOf(l).at(-1) ?? 0, { decimals: 0 }) }}</strong>
        </footer>
      </article>
    </TransitionGroup>

    <button class="btn add" @click="add"><Plus :size="16" /> Agregar producto o servicio</button>

    <MonthlyCurveEditor v-model="inputs.ingresos.distribucionMensual" />

    <section class="market">
      <h4>Clientes y mercado</h4>
      <ToggleSwitch
        v-model="inputs.mercado.derivarDemanda"
        label="Derivar la demanda de los clientes"
        hint="La curva mensual indica los clientes de cada mes; las cantidades anuales se calculan solas"
      />
      <div class="market-grid">
        <label v-if="inputs.mercado.derivarDemanda" class="label">
          Línea de ingreso que se calcula
          <select v-model="inputs.mercado.lineaId" class="input">
            <option value="">Elegir línea</option>
            <option v-for="l in inputs.ingresos.lineas" :key="l.id" :value="l.id">{{ l.nombre }}</option>
          </select>
        </label>
        <NumberField v-model="inputs.mercado.atendible" label="Mercado atendible (clientes)" hint="0 si no aplica" :min="0" />
      </div>
      <span class="section-title">Clientes activos al cierre de cada año</span>
      <div class="clients">
        <label v-for="(c, i) in cierreClientes(inputs)" :key="i">
          <span>A{{ i + 1 }}</span>
          <input
            class="cell-input num"
            type="number"
            min="0"
            :value="c"
            :disabled="i === 0 && inputs.mercado.derivarDemanda"
            :title="i === 0 && inputs.mercado.derivarDemanda ? 'Es el mes 12 de la curva' : ''"
            @change="setCliente(i, $event.target.value)"
          />
        </label>
      </div>
    </section>
  </div>
</template>

<style scoped>
.derived {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  font-size: 12.5px;
  font-weight: 650;
  color: var(--brand-text);
}

.market {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
}

.market h4 {
  font-size: 14px;
}

.market-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
}

.clients {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  gap: 6px;
}

.clients label {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 10px;
  font-weight: 700;
  color: var(--text-3);
}

.clients input {
  width: 100%;
  min-width: 0;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.iva {
  display: flex;
  align-items: flex-end;
  gap: 24px;
  flex-wrap: wrap;
  padding: 14px 16px;
  border-radius: var(--radius);
  background: var(--surface-2);
  border: 1px solid var(--border);
}

.iva > :first-child {
  flex: 1;
  min-width: 240px;
}

.lines {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.line {
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 16px;
  background: var(--surface);
  display: flex;
  flex-direction: column;
  gap: 14px;
  transition: border-color 0.2s, box-shadow 0.3s;
}

.line:focus-within {
  border-color: var(--brand);
  box-shadow: 0 0 0 4px var(--brand-soft);
}

.line-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 4px;
  flex-shrink: 0;
}

.name {
  flex: 1;
  border: 0;
  background: transparent;
  font-size: 16px;
  font-weight: 700;
  outline: none;
  min-width: 0;
  padding: 4px 0;
  border-bottom: 1.5px dashed transparent;
}

.name:focus {
  border-bottom-color: var(--brand);
}

.del:hover {
  color: var(--negative);
  background: var(--negative-soft);
}

.line-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.qty {
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-x: auto;
}

.line-foot {
  font-size: 12.5px;
  color: var(--text-3);
}

.line-foot strong {
  color: var(--text);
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

@media (max-width: 720px) {
  .line-grid {
    grid-template-columns: 1fr;
  }
}
</style>
