<script setup>
defineProps({
  eyebrow: String,
  title: { type: String, required: true },
  description: String,
});
</script>

<template>
  <header class="page-head">
    <div class="text">
      <span v-if="eyebrow" class="eyebrow"><span class="bar" />{{ eyebrow }}</span>
      <h1 class="display">{{ title }}</h1>
      <p v-if="description" class="desc">{{ description }}</p>
    </div>
    <div v-if="$slots.default" class="actions"><slot /></div>
  </header>
</template>

<style scoped>
.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  animation: rise 0.5s var(--ease-out) both;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  font-weight: 750;
  color: var(--accent-strong);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 8px;
}

.bar {
  width: 18px;
  height: 2px;
  border-radius: 2px;
  background: var(--accent);
}

h1 {
  font-size: 32px;
  line-height: 1.1;
}

.desc {
  margin-top: 8px;
  color: var(--text-2);
  max-width: 720px;
  font-size: 14.5px;
}

.actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

@media (max-width: 640px) {
  h1 {
    font-size: 26px;
  }
}
</style>
