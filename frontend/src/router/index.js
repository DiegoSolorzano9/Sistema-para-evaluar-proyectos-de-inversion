import { createRouter, createWebHistory } from 'vue-router';
import {
  BookOpenCheck,
  CalendarRange,
  ClipboardPen,
  Factory,
  Gauge,
  Landmark,
  TrendingUp,
  Waves,
} from 'lucide-vue-next';

/** Secciones de un proyecto (la barra lateral se construye a partir de aquí). */
export const projectSections = [
  { path: '', name: 'dashboard', component: () => import('@/views/project/DashboardView.vue'), meta: { title: 'Resumen', icon: Gauge, group: 'Panel' } },
  { path: 'datos', name: 'data', component: () => import('@/views/project/DataView.vue'), meta: { title: 'Datos del proyecto', icon: ClipboardPen, group: 'Panel' } },
  { path: 'ingenieria', name: 'engineering', component: () => import('@/views/project/EngineeringView.vue'), meta: { title: 'Ingeniería', short: 'II', icon: Factory, group: 'Evaluación' } },
  { path: 'flujo-libre', name: 'free-cash-flow', component: () => import('@/views/project/FreeCashFlowView.vue'), meta: { title: 'Flujo de caja libre', short: 'III', icon: TrendingUp, group: 'Evaluación' } },
  { path: 'apalancamiento', name: 'leverage', component: () => import('@/views/project/LeverageView.vue'), meta: { title: 'Apalancamiento', short: 'IV', icon: Landmark, group: 'Evaluación' } },
  { path: 'caja', name: 'monthly-cash', component: () => import('@/views/project/MonthlyCashView.vue'), meta: { title: 'Caja mensual', icon: CalendarRange, group: 'Análisis' } },
  { path: 'sensibilidad', name: 'sensitivity', component: () => import('@/views/project/SensitivityView.vue'), meta: { title: 'Sensibilidad y riesgo', icon: Waves, group: 'Análisis' } },
  { path: 'supuestos', name: 'assumptions', component: () => import('@/views/project/AssumptionsView.vue'), meta: { title: 'Supuestos y fuentes', icon: BookOpenCheck, group: 'Respaldo' } },
];

export const routes = [
  { path: '/', name: 'projects', component: () => import('@/views/ProjectsView.vue'), meta: { title: 'Mis proyectos' } },
  { path: '/nuevo', name: 'new-project', component: () => import('@/views/NewProjectView.vue'), meta: { title: 'Nuevo proyecto' } },
  { path: '/formulas', name: 'reference', component: () => import('@/views/ReferenceView.vue'), meta: { title: 'Fórmulas y calculadora' } },
  {
    path: '/p/:id',
    component: () => import('@/views/project/ProjectLayout.vue'),
    children: projectSections,
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0, behavior: 'smooth' }),
});
