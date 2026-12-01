<script setup>
import { watch } from 'vue';
import ListEditor from './ListEditor.vue';
import NumberField from '@/components/ui/NumberField.vue';
import { applyHorizon } from '@/utils/project';

const props = defineProps({ inputs: { type: Object, required: true }, compact: Boolean });

const currencies = ['Bs', 'USD', '$', '€', 'S/', 'ARS', 'CLP', 'COP', 'MXN'];

watch(
  () => props.inputs.proyecto.horizonte,
  () => applyHorizon(props.inputs),
);

const sourceColumns = [
  { key: 'fuente', label: 'Fuente', type: 'text', width: '28%', placeholder: 'Ej. INE, cotización…' },
  { key: 'dato', label: 'Dato usado', type: 'text', placeholder: 'Qué valor respalda' },
  { key: 'referencia', label: 'Referencia / URL', type: 'text', width: '20%' },
  { key: 'uso', label: 'Uso en el modelo', type: 'text', width: '18%' },
  { key: 'nota', label: 'Nota', type: 'text', width: '18%' },
];

const changeColumns = [
  { key: 'hoja', label: 'Hoja', type: 'text', width: '80px' },
  { key: 'concepto', label: 'Concepto', type: 'text' },
  { key: 'anterior', label: 'Valor anterior', type: 'text' },
  { key: 'nuevo', label: 'Valor nuevo', type: 'text' },
  { key: 'motivo', label: 'Motivo / fuente', type: 'text' },
];
</script>

<template>
  <div class="form">
    <div class="grid-form">
      <label class="label span-2">
        Nombre del proyecto
        <input v-model="inputs.proyecto.nombre" class="input big" maxlength="80" placeholder="Ej. Planta de reciclaje de PET" />
      </label>
      <label class="label span-2">
        Descripción
        <textarea v-model="inputs.proyecto.descripcion" class="input" maxlength="500" placeholder="¿Qué problema resuelve y para quién?" />
      </label>
      <label class="label">
        Sector
        <input v-model="inputs.proyecto.sector" class="input" placeholder="Ej. Agroindustria" />
      </label>
      <label class="label">
        Ubicación
        <input v-model="inputs.proyecto.ubicacion" class="input" placeholder="Ciudad, país" />
      </label>
      <label class="label">
        Moneda
        <div class="currencies">
          <button
            v-for="c in currencies"
            :key="c"
            type="button"
            :class="['cur', { on: inputs.proyecto.simbolo === c }]"
            @click="inputs.proyecto.simbolo = c"
          >
            {{ c }}
          </button>
        </div>
      </label>
      <label class="label">
        Año de inicio
        <input v-model.number="inputs.proyecto.anioInicio" class="input num" type="number" min="1900" max="2200" />
      </label>
      <NumberField v-model="inputs.proyecto.tipoCambio" label="Tipo de cambio" :suffix="`${inputs.proyecto.simbolo} por USD`" :step="0.01" :min="0" />
    </div>

    <div class="horizon">
      <div>
        <span class="section-title">Horizonte de evaluación</span>
        <p class="subtle">Cantidad de años que se proyectan los flujos de caja.</p>
      </div>
      <div class="horizon-ctrl">
        <input v-model.number="inputs.proyecto.horizonte" type="range" min="1" max="15" step="1" class="range" :style="{ '--p': `${((inputs.proyecto.horizonte - 1) / 14) * 100}%` }" />
        <Transition name="flip" mode="out-in">
          <span :key="inputs.proyecto.horizonte" class="horizon-val display">{{ inputs.proyecto.horizonte }}</span>
        </Transition>
        <span class="subtle">años</span>
      </div>
    </div>

    <template v-if="!compact">
      <label class="label">
        Justificación del horizonte
        <textarea v-model="inputs.proyecto.justificacionHorizonte" class="input" rows="4" maxlength="2000" placeholder="¿Por qué se eligió este número de años?" />
      </label>
      <label class="label">
        Responsable / equipo
        <input v-model="inputs.proyecto.responsable" class="input" placeholder="Opcional" />
      </label>
      <div>
        <span class="section-title">Fuentes y respaldo de los supuestos</span>
        <ListEditor
          v-model="inputs.proyecto.fuentes"
          :columns="sourceColumns"
          :new-row="() => ({ fuente: '', dato: '', referencia: '', uso: '', nota: '' })"
          add-label="Agregar fuente"
          empty="Documente de dónde salen sus datos (cotizaciones, estadísticas, normativa)."
        />
      </div>
      <details>
        <summary class="section-title">Registro de cambios ({{ inputs.proyecto.registroCambios.length }})</summary>
        <ListEditor
          v-model="inputs.proyecto.registroCambios"
          :columns="changeColumns"
          :new-row="() => ({ hoja: '', concepto: '', anterior: '', nuevo: '', motivo: '' })"
          add-label="Agregar cambio"
        />
      </details>
    </template>
  </div>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.grid-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.span-2 {
  grid-column: span 2;
}

.big {
  height: 46px;
  font-size: 17px;
  font-weight: 650;
}

.currencies {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.cur {
  height: 34px;
  min-width: 46px;
  padding: 0 10px;
  border-radius: 9px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-weight: 700;
  font-size: 12.5px;
  cursor: pointer;
  color: var(--text-2);
  transition: all 0.2s var(--ease-spring);
}

.cur:hover {
  border-color: var(--brand);
}

.cur.on {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;
  transform: scale(1.06);
}

.horizon {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  padding: 18px 20px;
  border-radius: var(--radius-lg);
  background: var(--brand-soft);
  border: 1px solid var(--border);
}

.horizon-ctrl {
  display: flex;
  align-items: center;
  gap: 14px;
  flex: 1;
  max-width: 420px;
}

.range {
  flex: 1;
  -webkit-appearance: none;
  appearance: none;
  height: 6px;
  border-radius: 6px;
  background: linear-gradient(to right, var(--brand) var(--p), var(--border-strong) var(--p));
  cursor: pointer;
}

.range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--accent);
  border: 4px solid var(--surface);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s var(--ease-spring);
}

.range::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.horizon-val {
  font-size: 40px;
  line-height: 1;
  color: var(--brand-text);
  min-width: 48px;
  text-align: right;
}

.flip-enter-active,
.flip-leave-active {
  transition: all 0.2s var(--ease-out);
}

.flip-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.flip-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 640px) {
  .grid-form {
    grid-template-columns: 1fr;
  }

  .span-2 {
    grid-column: auto;
  }
}
</style>
