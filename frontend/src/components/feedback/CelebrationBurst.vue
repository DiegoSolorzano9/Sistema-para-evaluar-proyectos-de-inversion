<script setup>
/** Ráfaga de confeti cuando el proyecto pasa a ser viable. */
import { ref, watch } from 'vue';

const props = defineProps({ trigger: { type: Number, default: 0 } });
const pieces = ref([]);
const colors = ['var(--brand)', 'var(--accent)', 'var(--saffron)', 'var(--positive)', 'var(--lagoon)'];

watch(
  () => props.trigger,
  (v) => {
    if (!v) return;
    pieces.value = Array.from({ length: 36 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 36 + Math.random() * 0.4;
      const dist = 120 + Math.random() * 160;
      return {
        id: `${v}-${i}`,
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist - 60,
        r: Math.random() * 540 - 270,
        c: colors[i % colors.length],
        d: Math.random() * 0.15,
        w: 6 + Math.random() * 6,
      };
    });
    setTimeout(() => (pieces.value = []), 1600);
  },
);
</script>

<template>
  <div class="burst" aria-hidden="true">
    <span
      v-for="p in pieces"
      :key="p.id"
      class="piece"
      :style="{ '--x': `${p.x}px`, '--y': `${p.y}px`, '--r': `${p.r}deg`, background: p.c, animationDelay: `${p.d}s`, width: `${p.w}px` }"
    />
  </div>
</template>

<style scoped>
.burst {
  position: absolute;
  left: 50%;
  top: 40%;
  pointer-events: none;
  z-index: 5;
}

.piece {
  position: absolute;
  height: 10px;
  border-radius: 2px;
  animation: fly 1.4s var(--ease-out) forwards;
}

@keyframes fly {
  0% {
    transform: translate(0, 0) rotate(0) scale(0.4);
    opacity: 1;
  }
  80% {
    opacity: 1;
  }
  100% {
    transform: translate(var(--x), calc(var(--y) + 120px)) rotate(var(--r)) scale(1);
    opacity: 0;
  }
}
</style>
