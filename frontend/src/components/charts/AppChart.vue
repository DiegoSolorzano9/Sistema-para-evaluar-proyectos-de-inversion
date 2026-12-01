<script setup>
/**
 * Envoltorio único de Chart.js con el estilo del design system.
 * Datasets: [{ label, data, color?, colors?, type?, fill?, dashed?, stack?, points?, signColors?, axis? }]
 * axis: 'pct' dibuja la serie sobre un eje secundario de porcentaje (0–100 %), p. ej. Pareto.
 * Barras flotantes (cascada): data = [[inicio, fin], ...].
 */
import { computed } from 'vue';
import { Bar, Doughnut, Line } from 'vue-chartjs';
import { alpha, resolveColor, useChartTheme } from '@/composables/useChartTheme';
import { useUiStore } from '@/stores/ui';
import { money, moneyCompact, number, percent } from '@/utils/format';

const props = defineProps({
  type: { type: String, default: 'bar' },
  labels: { type: Array, required: true },
  datasets: { type: Array, required: true },
  height: { type: Number, default: 280 },
  format: { type: String, default: 'money' },
  stacked: Boolean,
  horizontal: Boolean,
  legend: { type: Boolean, default: true },
  cutout: { type: String, default: '70%' },
});

const ui = useUiStore();
const theme = useChartTheme();

const shortFmt = (v) =>
  props.format === 'money' ? moneyCompact(v) : props.format === 'percent' ? percent(v, 0) : number(v, props.format === 'int' ? 0 : 1);
const longFmt = (v) =>
  props.format === 'money' ? money(v) : props.format === 'percent' ? percent(v) : number(v, props.format === 'int' ? 0 : 2);

const component = computed(() => ({ bar: Bar, line: Line, doughnut: Doughnut })[props.type]);

/** Relleno plano y translúcido para áreas. */
const areaFill = (color) => alpha(color, 0.1);

const chartData = computed(() => {
  const t = theme.value;
  return {
    labels: props.labels,
    datasets: props.datasets.map((ds, i) => {
      const color = resolveColor(ds.color) ?? t.series[i % t.series.length];
      const kind = ds.type ?? props.type;

      if (props.type === 'doughnut') {
        return {
          label: ds.label,
          data: ds.data,
          backgroundColor: ds.colors ? ds.colors.map(resolveColor) : t.series,
          borderColor: t.surface,
          borderWidth: 3,
          borderRadius: 6,
          hoverOffset: 10,
          spacing: 2,
        };
      }

      if (kind === 'line') {
        return {
          type: ds.type,
          label: ds.label,
          data: ds.data,
          borderColor: color,
          backgroundColor: ds.fill ? areaFill(color) : color,
          fill: ds.fill ? 'origin' : false,
          tension: 0.38,
          borderWidth: 2.5,
          borderDash: ds.dashed ? [6, 5] : [],
          pointRadius: ds.points === false ? 0 : 3.5,
          pointHoverRadius: 6,
          pointBackgroundColor: t.surface,
          pointBorderColor: color,
          pointBorderWidth: 2,
          order: ds.order ?? 0,
          stack: ds.stack ?? `line-${i}`,
          ...(ds.axis === 'pct' ? { yAxisID: 'pct' } : {}),
        };
      }

      const barColor = (v) => {
        const value = Array.isArray(v) ? v[1] - v[0] : v;
        return ds.signColors ? (value < 0 ? t.negative : t.positive) : color;
      };
      return {
        type: ds.type,
        label: ds.label,
        data: ds.data,
        backgroundColor: ds.colors ? ds.colors.map(resolveColor) : (ds.data ?? []).map(barColor),
        borderRadius: 8,
        borderSkipped: false,
        maxBarThickness: 42,
        categoryPercentage: 0.72,
        barPercentage: 0.86,
        stack: ds.stack,
        order: ds.order ?? 1,
      };
    }),
  };
});

const valueOf = (ctx) => {
  if (Array.isArray(ctx.raw)) return ctx.raw[1] - ctx.raw[0];
  if (props.type === 'doughnut') return ctx.parsed;
  return props.horizontal ? ctx.parsed.x : ctx.parsed.y;
};

const chartOptions = computed(() => {
  const t = theme.value;
  const tooltip = {
    backgroundColor: ui.theme === 'dark' ? '#1c2350' : '#141a4f',
    titleColor: '#ffffff',
    bodyColor: '#d4d9f5',
    titleFont: { weight: '700' },
    padding: 12,
    cornerRadius: 10,
    boxPadding: 5,
    usePointStyle: true,
    callbacks: {
      label: (ctx) => ` ${ctx.dataset.label ?? ctx.label}: ${ctx.dataset.yAxisID === 'pct' ? percent(valueOf(ctx), 1) : longFmt(valueOf(ctx))}`,
    },
  };
  const legend = {
    display: props.legend,
    position: 'bottom',
    labels: { color: t.text, usePointStyle: true, pointStyle: 'circle', boxWidth: 8, boxHeight: 8, padding: 18, font: { weight: '600' } },
  };
  const animation = { duration: 900, easing: 'easeOutQuart' };

  if (props.type === 'doughnut') {
    return { responsive: true, maintainAspectRatio: false, cutout: props.cutout, animation: { ...animation, animateRotate: true, animateScale: true }, plugins: { legend, tooltip } };
  }

  const valueAxis = {
    stacked: props.stacked,
    grid: {
      color: (ctx) => (ctx.tick?.value === 0 ? t.border : t.grid),
      lineWidth: (ctx) => (ctx.tick?.value === 0 ? 1.5 : 1),
    },
    border: { display: false },
    ticks: { color: t.text, callback: (v) => shortFmt(v), maxTicksLimit: 6, padding: 8 },
  };
  const categoryAxis = {
    stacked: props.stacked,
    grid: { display: false },
    border: { color: t.border },
    ticks: { color: t.text, padding: 6, font: { weight: '600' } },
  };

  return {
    responsive: true,
    maintainAspectRatio: false,
    animation,
    indexAxis: props.horizontal ? 'y' : 'x',
    interaction: { mode: 'index', intersect: false },
    plugins: { legend, tooltip },
    scales: props.horizontal
      ? { x: valueAxis, y: categoryAxis }
      : {
          x: categoryAxis,
          y: valueAxis,
          ...(props.datasets.some((d) => d.axis === 'pct')
            ? {
                pct: {
                  position: 'right',
                  min: 0,
                  max: 1,
                  grid: { display: false },
                  border: { display: false },
                  ticks: { color: t.text, callback: (v) => percent(v, 0), stepSize: 0.25, padding: 8 },
                },
              }
            : {}),
        },
  };
});
</script>

<template>
  <div class="chart" :style="{ height: `${height}px` }">
    <component :is="component" :key="ui.theme" :data="chartData" :options="chartOptions" />
  </div>
</template>

<style scoped>
.chart {
  position: relative;
  width: 100%;
}
</style>
