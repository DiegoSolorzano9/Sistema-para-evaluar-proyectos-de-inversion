<script setup>
defineProps({ error: Object });
defineEmits(['retry']);
</script>

<template>
  <div class="state">
    <template v-if="error">
      <div class="err">
        <h3>No se pudo conectar con la API</h3>
        <p class="muted">{{ error.message }}. Verifique que el backend esté corriendo en el puerto 4000.</p>
        <button class="btn btn-primary" @click="$emit('retry')">Reintentar</button>
      </div>
    </template>
    <template v-else>
      <div class="sk sk-hero" />
      <div class="row">
        <div v-for="i in 4" :key="i" class="sk sk-kpi" :style="{ animationDelay: `${i * 80}ms` }" />
      </div>
      <div class="row two">
        <div class="sk sk-chart" />
        <div class="sk sk-chart" />
      </div>
    </template>
  </div>
</template>

<style scoped>
.state {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.err {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
  padding: 28px;
  border-radius: var(--radius-lg);
  background: var(--surface);
  border: 1px solid var(--border);
}

.row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.row.two {
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
}

.sk {
  border-radius: var(--radius-lg);
  background: linear-gradient(90deg, var(--surface) 0%, var(--surface-hover) 50%, var(--surface) 100%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
  border: 1px solid var(--border);
}

.sk-hero {
  height: 190px;
  border-radius: var(--radius-xl);
}

.sk-kpi {
  height: 120px;
}

.sk-chart {
  height: 320px;
}
</style>
