import { irr, npv, zeros } from '../math/financial.js';
import { tablaAmortizacion } from './amortizacion.js';
import { construirFlujo, indicadores, relacionBeneficioCosto } from './cashFlow.js';

export const FACTORES_BASE = Object.freeze({ ventas: 1, costos: 1, inversion: 1, tasa: 0 });

/**
 * Evalúa el proyecto en escenario puro (FCL, Fase III) y apalancado (FCI, Fase IV).
 * Es la misma lógica que las hojas 10, 11, 12 y el motor de sensibilidad (hoja 16):
 * los factores escalan ventas, OPEX, inversión y la tasa del crédito.
 *
 * @param {object} base        Componentes del modelo: ingresos, opex, depreciación, inversión, etc.
 * @param {object} evaluacion  Supuestos de la hoja 08.
 * @param {object} factores    { ventas, costos, inversion, tasa, tmar? }
 */
export function evaluarProyecto(base, evaluacion, factores = FACTORES_BASE) {
  const f = { ...FACTORES_BASE, ...factores };
  const tmar = f.tmar ?? evaluacion.tmar;
  const tasas = { it: evaluacion.it, iue: evaluacion.iue };

  const ingresos = base.ingresos.map((v) => v * f.ventas);
  const opex = base.opex.map((v) => v * f.costos);
  const depreciacion = base.depreciacion.map((v) => v * f.inversion);
  const capitalTrabajo = base.capitalTrabajo * f.costos;
  const salvamento = base.salvamento * f.inversion;
  const inversionTotal = base.inversionFija * f.inversion + capitalTrabajo;
  const reposiciones = (base.reposiciones ?? zeros(ingresos.length)).map((v) => v * f.inversion);

  // ---- Fase III: escenario puro (100 % capital propio)
  const fcl = construirFlujo({
    ingresos,
    opex,
    depreciacion,
    reposiciones,
    desembolsoInicial: inversionTotal,
    recuperacionCapitalTrabajo: capitalTrabajo,
    salvamento,
    tasas,
  });
  const vp = (serie) => npv(tmar, serie);
  const puro = {
    ...fcl,
    ...indicadores(fcl, tmar),
    // VPN = −Inversión − VP(reposiciones) + VP(Ingresos) − VP(IT) − VP(OPEX) − VP(IUE) + VP(recuperaciones)
    descomposicionVpn: [
      { id: 'ingresos', concepto: 'VP ingresos', valor: vp(fcl.ingresos) },
      { id: 'it', concepto: 'VP impuesto a transacciones', valor: -vp(fcl.it) },
      { id: 'opex', concepto: 'VP costos operativos', valor: -vp(fcl.opex) },
      { id: 'iue', concepto: 'VP impuesto a utilidades', valor: -vp(fcl.iue) },
      { id: 'inversion', concepto: 'Inversión inicial', valor: -inversionTotal },
      { id: 'reposiciones', concepto: 'VP reposiciones', valor: -vp(fcl.reposiciones) },
      { id: 'recuperaciones', concepto: 'VP recuperaciones', valor: vp(fcl.recuperacionCapitalTrabajo) + vp(fcl.salvamento) },
    ],
    beneficioCosto: relacionBeneficioCosto({
      tmar,
      beneficios: [fcl.ingresos, fcl.recuperacionCapitalTrabajo, fcl.salvamento],
      desembolso: inversionTotal,
      costos: [fcl.reposiciones, fcl.it, fcl.opex, fcl.iue],
    }),
  };

  // ---- Fase IV: crédito y flujo del inversionista
  const deuda = inversionTotal * evaluacion.porcentajeFinanciado;
  const aportePropio = inversionTotal - deuda;
  const credito = tablaAmortizacion({
    monto: deuda,
    tasa: Math.max(0, evaluacion.tasaCredito + f.tasa),
    plazo: Math.min(evaluacion.plazoCredito, ingresos.length),
    horizonte: ingresos.length,
    metodo: evaluacion.metodoAmortizacion ?? 'frances',
  });

  const fci = construirFlujo({
    ingresos,
    opex,
    depreciacion,
    intereses: credito.intereses,
    amortizacionCapital: credito.amortizaciones,
    reposiciones,
    desembolsoInicial: aportePropio,
    recuperacionCapitalTrabajo: capitalTrabajo,
    salvamento,
    tasas,
  });
  const apalancado = {
    ...fci,
    ...indicadores(fci, tmar),
    beneficioCosto: relacionBeneficioCosto({
      tmar,
      beneficios: [fci.ingresos, fci.recuperacionCapitalTrabajo, fci.salvamento],
      desembolso: aportePropio,
      costos: [fci.reposiciones, fci.it, fci.opex, fci.iue, fci.intereses, fci.amortizacionCapital],
    }),
  };

  // ---- Flujo del inversionista incremental (FCI − FCL): aísla el efecto de la deuda
  const incrementalFlujo = fci.flujo.map((v, i) => v - fcl.flujo[i]);
  const tirIncremental = irr(incrementalFlujo);
  const incremental = {
    flujo: incrementalFlujo,
    vpn: incrementalFlujo[0] + npv(tmar, incrementalFlujo.slice(1)),
    tir: tirIncremental,
    creaValor: tirIncremental !== null && tirIncremental < tmar,
  };

  // ---- Capacidad de pago (DSCR)
  const capacidadPago = fcl.utilidadNeta.map((un, i) => {
    const flujoOperativo = un + fcl.depreciacion[i];
    const servicio = credito.cuotas[i];
    const dscr = servicio ? flujoOperativo / servicio : null;
    let evaluacionDscr = '';
    if (dscr !== null) evaluacionDscr = dscr >= 1.2 ? 'Cubre' : dscr >= 1 ? 'Justo' : 'No cubre';
    return { anio: i + 1, flujoOperativo, servicio, dscr, evaluacion: evaluacionDscr };
  });

  return {
    tmar,
    factores: { ...f, tmar },
    inversionTotal,
    capitalTrabajo,
    salvamento,
    puro,
    credito: { ...credito, deuda, aportePropio },
    apalancado,
    incremental,
    capacidadPago,
  };
}
