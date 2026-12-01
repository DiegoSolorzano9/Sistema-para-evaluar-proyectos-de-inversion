import { markRaw } from 'vue';
import { Banknote, Boxes, Landmark, MapPin, Receipt, Sparkles } from 'lucide-vue-next';
import GeneralForm from './GeneralForm.vue';
import RevenueForm from './RevenueForm.vue';
import CostsForm from './CostsForm.vue';
import InvestmentForm from './InvestmentForm.vue';
import LocationForm from './LocationForm.vue';
import FinancingForm from './FinancingForm.vue';

/** Secciones de datos de un proyecto: usadas por el asistente y por el editor. */
export const dataSteps = [
  { id: 'general', title: 'Proyecto', desc: 'Nombre, moneda y horizonte', icon: markRaw(Sparkles), component: markRaw(GeneralForm) },
  { id: 'ingresos', title: 'Ingresos', desc: 'Productos, precios y cantidades', icon: markRaw(Banknote), component: markRaw(RevenueForm) },
  { id: 'costos', title: 'Costos', desc: 'Personal y costos operativos', icon: markRaw(Receipt), component: markRaw(CostsForm) },
  { id: 'inversion', title: 'Inversión', desc: 'Activos, contingencia y capital de trabajo', icon: markRaw(Boxes), component: markRaw(InvestmentForm) },
  { id: 'localizacion', title: 'Localización', desc: 'Matriz de alternativas (opcional)', icon: markRaw(MapPin), component: markRaw(LocationForm) },
  { id: 'financiamiento', title: 'Financiamiento', desc: 'TMAR, impuestos y crédito', icon: markRaw(Landmark), component: markRaw(FinancingForm) },
];
