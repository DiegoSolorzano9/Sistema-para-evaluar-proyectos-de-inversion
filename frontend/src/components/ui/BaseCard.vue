<script setup>
defineProps({
  title: String,
  subtitle: String,
  flush: Boolean,
  icon: [Object, Function],
});
</script>

<template>
  <section class="card">
    <header v-if="title || $slots.actions" class="card-head">
      <div class="head-text">
        <span v-if="icon" class="head-icon"><component :is="icon" :size="16" :stroke-width="2.2" /></span>
        <div>
          <h3 v-if="title" class="card-title">{{ title }}</h3>
          <p v-if="subtitle" class="card-sub">{{ subtitle }}</p>
        </div>
      </div>
      <div v-if="$slots.actions" class="card-actions"><slot name="actions" /></div>
    </header>
    <div :class="['card-body', { flush }]"><slot /></div>
    <footer v-if="$slots.footer" class="card-foot"><slot name="footer" /></footer>
  </section>
</template>

<style scoped>
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  min-width: 0;
  display: flex;
  flex-direction: column;
  transition: box-shadow 0.3s var(--ease-out), border-color 0.3s;
}

.card:hover {
  box-shadow: var(--shadow);
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px 0;
}

.head-text {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.head-icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: var(--brand-soft);
  color: var(--brand-text);
  flex-shrink: 0;
}

.card-title {
  font-size: 15px;
  font-weight: 700;
}

.card-sub {
  margin-top: 2px;
  color: var(--text-3);
  font-size: 12.5px;
}

.card-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.card-body {
  padding: 16px 20px 20px;
  flex: 1;
  min-width: 0;
}

.card-body.flush {
  padding: 12px 0 4px;
  overflow-x: auto;
}

.card-foot {
  border-top: 1px solid var(--border);
  padding: 12px 20px;
  color: var(--text-3);
  font-size: 12.5px;
}
</style>
