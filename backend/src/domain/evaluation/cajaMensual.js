import { sum } from '../math/financial.js';

/**
 * Presupuesto mensual de caja del Año 1.
 * Los costos fijos se mantienen constantes cada mes; los variables se reparten según las ventas.
 * Escenario B (con crédito): la cuota del Año 1 se paga en 12 partes iguales.
 */
export function calcularCajaMensual({ ingresosMensuales, proporciones, lineasCosto, capitalTrabajo, tasaIt, cuotaAnio1 = 0 }) {
  const anio1 = (filtro) => sum(lineasCosto.filter(filtro).map((l) => l.mensual[0]));

  const personal = anio1((l) => l.categoria === 'Personal' || l.categoria === 'Beneficios sociales');
  const fijos = anio1((l) => l.tipo !== 'variable' && l.categoria !== 'Personal' && l.categoria !== 'Beneficios sociales');
  const variableAnual = anio1((l) => l.tipo === 'variable') * 12;

  const esFijo = (l) => l.tipo !== 'variable' && l.categoria !== 'Personal' && l.categoria !== 'Beneficios sociales';
  const fijosPorCategoria = [...new Set(lineasCosto.filter(esFijo).map((l) => l.categoria))].map((categoria) => ({
    categoria,
    monto: anio1((l) => esFijo(l) && l.categoria === categoria),
  }));

  const servicioDeuda = cuotaAnio1 / 12;
  let acumulado = 0;
  const meses = ingresosMensuales.map((m, i) => {
    const variable = variableAnual * proporciones[i];
    const it = m.ingreso * tasaIt;
    const opex = personal + fijos + variable;
    const flujoOperativo = m.ingreso - it - opex;
    acumulado += flujoOperativo;
    const saldo = capitalTrabajo + acumulado;
    const saldoConCredito = saldo - servicioDeuda * (i + 1);
    return {
      mes: m.mes,
      ingresos: m.ingreso,
      it,
      personal,
      fijos,
      variable,
      opex,
      flujoOperativo,
      acumulado,
      saldo,
      estado: saldo < 0 ? 'Déficit' : 'OK',
      servicioDeuda,
      saldoConCredito,
      estadoConCredito: saldoConCredito < 0 ? 'Déficit' : 'OK',
    };
  });

  const saldos = meses.map((m) => m.saldo);
  const minimo = Math.min(...saldos);
  const deficitMaximo = Math.max(0, -minimo);
  const saldosCredito = meses.map((m) => m.saldoConCredito);
  const minimoCredito = Math.min(...saldosCredito);
  const deficitMaximoConCredito = Math.max(0, -minimoCredito);

  return {
    meses,
    fijosPorCategoria,
    totales: {
      ingresos: sum(meses.map((m) => m.ingresos)),
      it: sum(meses.map((m) => m.it)),
      opex: sum(meses.map((m) => m.opex)),
      flujoOperativo: sum(meses.map((m) => m.flujoOperativo)),
      servicioDeuda: servicioDeuda * meses.length,
    },
    capitalTrabajo,
    deficitMaximo,
    mesMayorDeficit: deficitMaximo === 0 ? null : meses[saldos.indexOf(minimo)].mes,
    primerMesPositivo: meses.find((m) => m.flujoOperativo > 0)?.mes ?? null,
    primerMesDeficit: meses.find((m) => m.saldo < 0)?.mes ?? null,
    cuotaAnio1,
    deficitMaximoConCredito,
    mesMayorDeficitConCredito: deficitMaximoConCredito === 0 ? null : meses[saldosCredito.indexOf(minimoCredito)].mes,
    primerMesDeficitConCredito: meses.find((m) => m.saldoConCredito < 0)?.mes ?? null,
  };
}
