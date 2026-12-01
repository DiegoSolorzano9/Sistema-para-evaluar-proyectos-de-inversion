<script setup>
/** Número que se anima (cuenta) hacia su nuevo valor. */
import { computed } from 'vue';
import { useTween } from '@/composables/useTween';

const props = defineProps({
  value: { type: Number, default: null },
  format: { type: Function, required: true },
  duration: { type: Number, default: 900 },
});

const tweened = useTween(() => props.value, { duration: props.duration });
const text = computed(() => (props.value == null || !Number.isFinite(props.value) ? props.format(null) : props.format(tweened.value)));
</script>

<template>
  <span class="num">{{ text }}</span>
</template>
