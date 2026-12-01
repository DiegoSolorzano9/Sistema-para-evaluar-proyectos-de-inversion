<script setup>
/**
 * Tarjeta de indicador con número animado, franja de color, icono y sparkline opcional.
 */
import AnimatedNumber from './AnimatedNumber.vue';
import Sparkline from './Sparkline.vue';

defineProps({
  label: { type: String, required: true },
  value: { type: Number, default: null },
  format: { type: Function, required: true },
  hint: String,
  tone: { type: String, default: 'brand' }, // brand | accent | saffron | positive | negative | lagoon
  icon: [Object, Function],
  spark: Array,
});

const toneColor = {
  brand: 'var(--brand)',
  accent: 'var(--accent)',
  saffron: 'var(--saffron)',
  positive: 'var(--positive)',
  negative: 'var(--negative)',
  lagoon: 'var(--lagoon)',
};
</script>

<template>
  <div :class="['kpi', 'lift', `tone-${tone}`]" :style="{ '--tone': toneColor[tone] }">
    <div class="kpi-top">
      <span class="kpi-label">{{ label }}</span>
      <span v-if="icon" class="kpi-icon"><component :is="icon" :size="17" :stroke-width="2.2" /></span>
    </div>
    <div class="kpi-value">
      <AnimatedNumber :value="value" :format="format" />
    </div>
    <div class="kpi-foot">
      <span v-if="hint || $slots.hint" class="kpi-hint"><slot name="hint">{{ hint }}</slot></span>
      <Sparkline v-if="spark?.length" :values="spark" :color="toneColor[tone]" :width="90" :height="30" />
    </div>
  </div>
</template>

<style scoped>
.kpi {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 18px 18px 16px;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  overflow: hidden;
}

.kpi::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 3px;
  background: var(--tone);
  transform: scaleX(0.25);
  transform-origin: left;
  transition: transform 0.5s var(--ease-out);
}

.kpi:hover::before {
  transform: scaleX(1);
}

.kpi::after {
  content: '';
  position: absolute;
  right: -40px;
  top: -40px;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: var(--tone);
  opacity: 0.06;
  transition: transform 0.6s var(--ease-out);
}

.kpi:hover::after {
  transform: scale(1.4);
}

.kpi-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.kpi-label {
  color: var(--text-2);
  font-size: 12.5px;
  font-weight: 600;
}

.kpi-icon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  color: var(--tone);
  background: color-mix(in srgb, var(--tone) 13%, transparent);
}

.kpi-value {
  font-size: 26px;
  font-weight: 750;
  letter-spacing: -0.025em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--text);
}

.tone-positive .kpi-value {
  color: var(--positive);
}

.tone-negative .kpi-value {
  color: var(--negative);
}

.kpi-foot {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
  min-height: 30px;
}

.kpi-hint {
  font-size: 12.5px;
  color: var(--text-3);
}
</style>
