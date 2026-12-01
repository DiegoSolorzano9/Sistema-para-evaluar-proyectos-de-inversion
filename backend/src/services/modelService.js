import { blank } from '../data/templates/blank.js';
import { calcularModelo, simularModelo } from '../domain/engine.js';
import { deepMerge } from '../utils/deepMerge.js';
import { HttpError } from '../utils/httpError.js';
import { inputsSchema } from '../validators/modelSchemas.js';

/**
 * Completa los campos faltantes con la estructura del proyecto en blanco y valida.
 * Así un cliente puede enviar proyectos parciales o de versiones anteriores.
 */
export function resolverInputs(raw = {}) {
  const parsed = inputsSchema.safeParse(deepMerge(blank, raw));
  if (!parsed.success) {
    throw HttpError.badRequest(
      'Datos del proyecto inválidos',
      parsed.error.issues.map((i) => ({ campo: i.path.join('.'), mensaje: i.message })),
    );
  }
  return parsed.data;
}

/** Indicadores clave para tarjetas y listados. */
export function indicadoresClave(inputs) {
  const r = calcularModelo(inputs);
  return {
    vpnPuro: r.escenarioPuro.vpn,
    tirPuro: r.escenarioPuro.tir,
    prc: r.escenarioPuro.prc,
    vpnInversionista: r.apalancamiento.flujo.vpn,
    inversionTotal: r.ingenieria.inversion.total,
    viable: r.resumen.dictamen.viable,
    flujo: r.escenarioPuro.flujo,
    acumulado: r.escenarioPuro.acumulado,
  };
}

export const modelService = {
  calculate(raw) {
    const inputs = resolverInputs(raw);
    return { inputs, resultados: calcularModelo(inputs) };
  },

  simulate(raw, factores) {
    return simularModelo(resolverInputs(raw), factores);
  },
};
