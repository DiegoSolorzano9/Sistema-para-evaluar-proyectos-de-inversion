<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Banknote, Boxes, MapPin, Receipt, Server } from 'lucide-vue-next';
import PageHeader from '@/components/ui/PageHeader.vue';
import SegmentedTabs from '@/components/ui/SegmentedTabs.vue';
import RevenuePanel from '@/components/results/RevenuePanel.vue';
import CostsPanel from '@/components/results/CostsPanel.vue';
import InvestmentPanel from '@/components/results/InvestmentPanel.vue';
import LocationPanel from '@/components/results/LocationPanel.vue';
import InfrastructurePanel from '@/components/results/InfrastructurePanel.vue';
import { useProject } from '@/composables/useProject';

const { results } = useProject();
const route = useRoute();
const router = useRouter();

const tabs = computed(() =>
  [
    { value: 'ingresos', label: 'Ingresos', icon: Banknote, component: RevenuePanel },
    results.value.ingenieria.infraestructura?.habilitada && { value: 'infraestructura', label: 'Infraestructura', icon: Server, component: InfrastructurePanel },
    { value: 'costos', label: 'Costos operativos', icon: Receipt, component: CostsPanel },
    { value: 'inversion', label: 'Inversión', icon: Boxes, component: InvestmentPanel },
    results.value.ingenieria.localizacion.habilitada && { value: 'localizacion', label: 'Localización', icon: MapPin, component: LocationPanel },
  ].filter(Boolean),
);

const tab = computed({
  get: () => (tabs.value.some((t) => t.value === route.query.tab) ? route.query.tab : tabs.value[0].value),
  set: (value) => router.replace({ query: { tab: value } }),
});
const active = computed(() => tabs.value.find((t) => t.value === tab.value));
</script>

<template>
  <div class="stack">
    <PageHeader eyebrow="Fase II" title="Ingeniería del proyecto" description="Demanda e ingresos, estructura de costos, inversión inicial con depreciación y localización estratégica." />
    <SegmentedTabs v-model="tab" :options="tabs" />
    <Transition name="slide" mode="out-in">
      <component :is="active.component" :key="tab" />
    </Transition>
  </div>
</template>
