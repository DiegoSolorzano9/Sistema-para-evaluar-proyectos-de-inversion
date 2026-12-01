import { interpolateZero } from '../math/financial.js';
import { evaluarProyecto } from './evaluarProyecto.js';

const rango = ({ desde, hasta, paso }) => {
  const valores = [];
  for (let v = desde; v <= hasta + 1e-9; v += paso) valores.push(Math.round(v * 1e6) / 1e6);
  return valores;
};

/** Resultado compacto de un caso de sensibilidad. */
const resumenCaso = (r) => ({
  vpnPuro: r.puro.vpn,
  tirPuro: r.puro.tir,
  vpnInversionista: r.apalancado.vpn,
  tirInversionista: r.apalancado.tir,
});

/** Convierte una variación univariada en factores del motor. */
const factoresDeVariacion = (variable, variacion) => {
  switch (variable) {
    case 'ventas':
      return { ventas: 1 + variacion };
    case 'costos':
      return { costos: 1 + variacion };
    case 'inversion':
      return { inversion: 1 + variacion };
    case 'tasa':
      return { tasa: variacion };
    case 'tmar':
      return { tmar: variacion };
    default:
      throw new Error(`Variable de sensibilidad desconocida: ${variable}`);
  }
};

/**
 * Punto de quiebre por interpolación lineal sobre una curva (x, VPN).
 * Replica la lógica de la hoja 15 (sección 3).
 */
function puntoQuiebre(curva, creciente) {
  const n = curva.filter((p) => (creciente ? p.vpnPuro < 0 : p.vpnPuro > 0)).length;

  if (creciente) {
    if (n === 0) return { valor: null, mensaje: 'VPN > 0 en todo el rango' };
    if (n === curva.length) return { valor: null, mensaje: 'VPN < 0 en todo el rango' };
  } else {
    if (n === 0) return { valor: null, mensaje: 'VPN < 0 ya con los costos del plan' };
    if (n === curva.length) return { valor: null, mensaje: 'VPN > 0 en todo el rango' };
  }
  const a = curva[n - 1];
  const b = curva[n];
  const valor = interpolateZero(a.factor, a.vpnPuro, b.factor, b.vpnPuro);
  return { valor, margen: valor - 1, mensaje: null };
}

/** Hojas 15 y 16: escenarios multivariados, univariada, curvas y puntos de quiebre. */
export function calcularSensibilidad(base, evaluacion, config) {
  const evaluar = (factores) => evaluarProyecto(base, evaluacion, factores);
  const vpnBase = evaluar({}).puro.vpn;

  const escenarios = Object.entries(config.escenarios).map(([id, factores]) => {
    const r = resumenCaso(evaluar(factores));
    return {
      id,
      factores,
      ...r,
      efectoApalancamiento: r.vpnInversionista - r.vpnPuro,
      dictamen: r.vpnPuro > 0 ? 'Viable' : 'No viable',
    };
  });

  const univariada = config.univariada.flatMap(({ variable, etiqueta, variaciones }) =>
    variaciones.map((variacion) => {
      const r = resumenCaso(evaluar(factoresDeVariacion(variable, variacion)));
      return { variable, etiqueta, variacion, ...r, deltaVpn: r.vpnPuro - vpnBase };
    }),
  );

  const curvaVentas = rango(config.rangoVentas).map((factor) => ({ factor, ...resumenCaso(evaluar({ ventas: factor })) }));
  const curvaCostos = rango(config.rangoCostos).map((factor) => ({ factor, ...resumenCaso(evaluar({ costos: factor })) }));

  return {
    vpnBase,
    escenarios,
    univariada,
    curvaVentas,
    curvaCostos,
    quiebre: {
      ventas: puntoQuiebre(curvaVentas, true),
      costos: puntoQuiebre(curvaCostos, false),
    },
  };
}

/** Simulación libre (sliders del frontend). */
export function simular(base, evaluacion, factores) {
  const r = evaluarProyecto(base, evaluacion, factores);
  return {
    factores: r.factores,
    inversionTotal: r.inversionTotal,
    puro: { vpn: r.puro.vpn, tir: r.puro.tir, prc: r.puro.prc, beneficioCosto: r.puro.beneficioCosto, flujo: r.puro.flujo, acumulado: r.puro.acumulado },
    apalancado: { vpn: r.apalancado.vpn, tir: r.apalancado.tir, prc: r.apalancado.prc, beneficioCosto: r.apalancado.beneficioCosto, flujo: r.apalancado.flujo, acumulado: r.apalancado.acumulado },
  };
}
