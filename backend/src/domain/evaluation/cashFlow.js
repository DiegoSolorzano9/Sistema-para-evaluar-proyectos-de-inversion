import { cumulative, irr, npv, paybackPeriod, zeros } from '../math/financial.js';

/**
 * Construye un flujo de caja anual (FCL o FCI según se incluya deuda).
 *   UAI  = Ingresos − IT − OPEX − Depreciación − Interés
 *   IUE  = máx(0, UAI − pérdida pendiente) × tasa IUE   (arrastre de pérdidas, Ley 843)
 *   Flujo = Utilidad neta + Depreciación − Amortización de capital − Reposiciones (+ recuperaciones en el último año)
 */
export function construirFlujo({
  ingresos,
  opex,
  depreciacion,
  intereses = zeros(ingresos.length),
  amortizacionCapital = zeros(ingresos.length),
  reposiciones = zeros(ingresos.length),
  desembolsoInicial,
  recuperacionCapitalTrabajo,
  salvamento,
  tasas,
}) {
  const n = ingresos.length;
  const it = ingresos.map((v) => v * tasas.it);
  const uai = ingresos.map((v, i) => v - it[i] - opex[i] - depreciacion[i] - intereses[i]);

  const iue = [];
  const perdidaPendiente = [];
  let pendiente = 0;
  uai.forEach((u, i) => {
    iue[i] = Math.max(0, u - pendiente) * tasas.iue;
    pendiente = Math.max(0, pendiente - u);
    perdidaPendiente[i] = pendiente;
  });

  const utilidadNeta = uai.map((u, i) => u - iue[i]);
  const recuperaciones = Array.from({ length: n }, (_, i) =>
    i === n - 1 ? recuperacionCapitalTrabajo + salvamento : 0,
  );

  const flujo = [
    -desembolsoInicial,
    ...utilidadNeta.map((u, i) => u + depreciacion[i] - amortizacionCapital[i] - reposiciones[i] + recuperaciones[i]),
  ];

  return {
    ingresos,
    it,
    opex,
    depreciacion,
    intereses,
    uai,
    iue,
    utilidadNeta,
    amortizacionCapital,
    reposiciones,
    recuperacionCapitalTrabajo: recuperaciones.map((_, i) => (i === n - 1 ? recuperacionCapitalTrabajo : 0)),
    salvamento: recuperaciones.map((_, i) => (i === n - 1 ? salvamento : 0)),
    perdidaPendiente,
    desembolsoInicial,
    flujo,
    acumulado: cumulative(flujo),
  };
}

/** Indicadores de viabilidad: VPN, TIR, PRC y necesidad máxima de fondos. */
export function indicadores(flujoCaja, tmar) {
  const { flujo, acumulado } = flujoCaja;
  return {
    vpn: flujo[0] + npv(tmar, flujo.slice(1)),
    tir: irr(flujo),
    prc: paybackPeriod(flujo),
    necesidadMaxima: -Math.min(...acumulado),
  };
}

/** Relación Beneficio/Costo = VP(beneficios) / VP(costos). */
export function relacionBeneficioCosto({ tmar, beneficios, desembolso, costos }) {
  const vp = (serie) => npv(tmar, serie);
  const numerador = beneficios.reduce((acc, serie) => acc + vp(serie), 0);
  const denominador = desembolso + costos.reduce((acc, serie) => acc + vp(serie), 0);
  return denominador ? numerador / denominador : null;
}
