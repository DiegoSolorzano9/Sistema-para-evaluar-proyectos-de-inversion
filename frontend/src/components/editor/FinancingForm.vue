<script setup>
import { computed } from 'vue';
import NumberField from '@/components/ui/NumberField.vue';
import RangeSlider from '@/components/ui/RangeSlider.vue';
import { percent } from '@/utils/format';

const props = defineProps({ inputs: { type: Object, required: true } });
const ev = computed(() => props.inputs.evaluacion);

const methods = [
  { value: 'frances', label: 'Francés', desc: 'Cuota constante; el interés baja y la amortización sube.' },
  { value: 'aleman', label: 'Alemán', desc: 'Amortización constante; la cuota total decrece.' },
];
</script>

<template>
  <div class="form">
    <section class="block">
      <h4 class="sub">Rentabilidad exigida e impuestos</h4>
      <div class="grid3">
        <NumberField v-model="ev.tmar" label="TMAR (tasa de descuento)" percent :step="0.5" hint="Rendimiento mínimo de los socios" />
        <NumberField v-model="ev.it" label="Impuesto a las transacciones" percent :step="0.5" hint="Sobre ingresos" />
        <NumberField v-model="ev.iue" label="Impuesto a las utilidades" percent :step="1" hint="Con arrastre de pérdidas" />
      </div>
    </section>

    <section class="block">
      <h4 class="sub">Financiamiento bancario</h4>
      <div class="split">
        <div class="ring-box">
          <div class="pie" :style="{ '--p': ev.porcentajeFinanciado * 100 }">
            <div class="pie-in">
              <strong class="display">{{ percent(ev.porcentajeFinanciado, 0) }}</strong>
              <span>deuda</span>
            </div>
          </div>
          <div class="legend">
            <span><i class="sw debt" /> Banco</span>
            <span><i class="sw own" /> Socios</span>
          </div>
        </div>
        <div class="controls">
          <RangeSlider v-model="ev.porcentajeFinanciado" label="Porcentaje de la inversión financiado" :min="0" :max="1" :step="0.05" :display="(v) => percent(v, 0)" />
          <div class="grid2">
            <NumberField v-model="ev.tasaCredito" label="Tasa de interés anual" percent :step="0.1" :min="0" />
            <NumberField v-model="ev.plazoCredito" label="Plazo" suffix="años" :min="1" :max="inputs.proyecto.horizonte" />
          </div>
          <div class="methods">
            <button
              v-for="m in methods"
              :key="m.value"
              type="button"
              :class="['method', { on: ev.metodoAmortizacion === m.value }]"
              @click="ev.metodoAmortizacion = m.value"
            >
              <strong>Método {{ m.label }}</strong>
              <span>{{ m.desc }}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 26px;
}

.sub {
  font-size: 14px;
  margin-bottom: 12px;
}

.grid3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.grid2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.split {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 28px;
  align-items: center;
}

.ring-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.pie {
  width: 170px;
  height: 170px;
  border-radius: 50%;
  background: conic-gradient(var(--accent) calc(var(--p) * 1%), var(--brand) 0);
  display: grid;
  place-items: center;
  transition: background 0.4s;
  box-shadow: var(--shadow);
}

.pie-in {
  width: 118px;
  height: 118px;
  border-radius: 50%;
  background: var(--surface);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.pie-in strong {
  font-size: 30px;
  line-height: 1;
}

.pie-in span {
  font-size: 12px;
  color: var(--text-3);
  font-weight: 600;
}

.legend {
  display: flex;
  gap: 14px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-2);
}

.sw {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 3px;
  margin-right: 4px;
}

.sw.debt {
  background: var(--accent);
}

.sw.own {
  background: var(--brand);
}

.controls {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.methods {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.method {
  text-align: left;
  border: 1.5px solid var(--border);
  border-radius: var(--radius);
  padding: 12px 14px;
  background: var(--surface);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: all 0.25s var(--ease-out);
}

.method span {
  font-size: 12px;
  color: var(--text-3);
}

.method:hover {
  border-color: var(--border-strong);
  transform: translateY(-2px);
}

.method.on {
  border-color: var(--brand);
  background: var(--brand-soft);
  box-shadow: 0 0 0 3px var(--brand-soft);
}

.method.on strong {
  color: var(--brand-text);
}

@media (max-width: 760px) {
  .grid3,
  .split,
  .methods {
    grid-template-columns: 1fr;
  }
}
</style>
