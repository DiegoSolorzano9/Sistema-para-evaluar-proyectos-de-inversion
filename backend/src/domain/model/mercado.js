import { sum } from '../math/financial.js';
import { fitLength } from './ingresos.js';

/**
 * Clientes del proyecto (hoja 02) y valores enlazados a supuestos (hojas 00 y 05).
 *
 * Clientes al cierre de año: si la demanda se deriva de los clientes, el Año 1 es el último mes
 * de la curva mensual y los siguientes los define el usuario.
 *   Cantidad Año 1 = Σ clientes por mes
 *   Cantidad Año t = Promedio(cierre t−1; cierre t) × 12
 *   Nuevos         = cierre t − cierre t−1   (Año 1: todos son nuevos)
 *   Penetración    = cierre t / mercado atendible
 */
export function calcularMercado({ mercado, ingresos }, horizonte) {
  const distribucion = fitLength(ingresos.distribucionMensual, 12);
  const derivar = Boolean(mercado.derivarDemanda);
  const clientes = fitLength(mercado.clientes, horizonte);
  if (derivar) clientes[0] = distribucion[11];

  const cantidades = clientes.map((c, t) => (t === 0 ? sum(distribucion) : ((clientes[t - 1] + c) / 2) * 12));
  const linea = ingresos.lineas.find((l) => l.id === mercado.lineaId);
  const vendidas = derivar && linea ? cantidades : linea ? fitLength(linea.cantidades, horizonte) : null;

  return {
    habilitado: derivar || mercado.atendible > 0,
    derivarDemanda: derivar,
    lineaId: mercado.lineaId,
    atendible: mercado.atendible,
    clientes,
    nuevos: clientes.map((c, t) => Math.max(0, t === 0 ? c : c - clientes[t - 1])),
    promedio: vendidas ? vendidas.map((q) => q / 12) : null,
    penetracion: mercado.atendible > 0 ? clientes.map((c) => c / mercado.atendible) : null,
    cantidades,
  };
}

/**
 * Devuelve los datos con los valores calculados a partir de otros supuestos:
 * cantidades derivadas de clientes, sueldos en salario mínimo y activos cotizados en USD.
 * No modifica el objeto original.
 */
export function aplicarVinculos(inputs, mercado) {
  const tc = inputs.proyecto.tipoCambio;
  const { salarioMinimo } = inputs.costos;

  return {
    ...inputs,
    ingresos: {
      ...inputs.ingresos,
      lineas: inputs.ingresos.lineas.map((l) =>
        mercado.derivarDemanda && l.id === mercado.lineaId ? { ...l, cantidades: mercado.cantidades } : l,
      ),
    },
    costos: {
      ...inputs.costos,
      personal: inputs.costos.personal.map((p) =>
        p.usaSalarioMinimo && salarioMinimo > 0 ? { ...p, sueldo: salarioMinimo } : p,
      ),
    },
    inversion: {
      ...inputs.inversion,
      // Costo en moneda local = precio USD × tipo de cambio, redondeado (=REDONDEAR(USD*TC;0)).
      items: inputs.inversion.items.map((it) =>
        it.precioUsd > 0 && tc > 0 ? { ...it, costoUnitario: Math.round(it.precioUsd * tc) } : it,
      ),
    },
  };
}
