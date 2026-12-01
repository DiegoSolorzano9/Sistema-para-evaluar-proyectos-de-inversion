import { blank } from './blank.js';
import { edugest } from './edugest.js';

/** Catálogo de plantillas disponibles para crear proyectos. */
export const templates = [
  { id: 'edugest', nombre: 'EduGest · SaaS escolar', descripcion: 'Caso del proyecto IND-210 (EduGest_AnalisisEconomico.xlsx).', sector: 'Software / SaaS', tono: 'petrol', inputs: edugest },
  { id: 'blank', nombre: 'Proyecto en blanco', descripcion: 'Estructura mínima para cualquier idea de inversión.', sector: 'Cualquier sector', tono: 'saffron', inputs: blank },
];

export const findTemplate = (id) => templates.find((t) => t.id === id);

export const templateSummary = ({ inputs, ...meta }) => ({ ...meta, horizonte: inputs.proyecto.horizonte });
