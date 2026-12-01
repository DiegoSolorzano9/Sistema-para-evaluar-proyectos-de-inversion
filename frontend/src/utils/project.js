import { resize } from './object';

/** Ajusta todas las series anuales del proyecto al nuevo horizonte. */
export function applyHorizon(inputs) {
  const n = inputs.proyecto.horizonte;
  inputs.ingresos.lineas.forEach((l) => {
    l.cantidades = resize(l.cantidades, n);
  });
  inputs.costos.items.forEach((it) => {
    if (it.modo === 'lista' || it.montos?.length) it.montos = resize(it.montos?.length ? it.montos : [it.monto], n);
  });
  inputs.mercado.clientes = resize(inputs.mercado.clientes, n);
  inputs.evaluacion.plazoCredito = Math.min(inputs.evaluacion.plazoCredito, n);
}

/** Valida lo mínimo necesario para que el modelo tenga sentido; devuelve avisos legibles. */
export function checkProject(inputs) {
  const issues = [];
  if (!inputs.proyecto.nombre?.trim()) issues.push('El proyecto necesita un nombre.');
  if (!inputs.ingresos.lineas.length) issues.push('Agregue al menos una línea de ingresos.');
  if (!inputs.inversion.items.length) issues.push('Agregue al menos un ítem de inversión.');
  const pesos = inputs.localizacion.criterios.reduce((a, c) => a + c.peso, 0);
  if (inputs.localizacion.habilitada && Math.abs(pesos - 1) > 0.001) issues.push('Los pesos de localización deben sumar 100 %.');
  return issues;
}
