<script setup>
defineProps({
  items: { type: Array, required: true }, // [{ nombre, expresion, excel? }]
  title: { type: String, default: 'Fórmulas aplicadas' },
});
</script>

<template>
  <div class="formulas">
    <span class="section-title">{{ title }}</span>
    <div v-for="f in items" :key="f.nombre" class="formula">
      <span class="name">{{ f.nombre }}</span>
      <code class="expr">{{ f.expresion }}</code>
      <code v-if="f.excel" class="excel">{{ f.excel }}</code>
    </div>
  </div>
</template>

<style scoped>
.formulas {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.formula {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  border-radius: var(--radius);
  background: var(--surface-2);
  border: 1px solid var(--border);
}

.name {
  font-size: 12px;
  color: var(--text-3);
  font-weight: 500;
}

.expr {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--text);
}

.excel {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--brand-text);
}
</style>
