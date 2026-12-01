import { pmt, sum } from '../math/financial.js';

/**
 * Tabla de amortización.
 *  - Francés (cuota constante): Cuota = Monto × i / (1 − (1 + i)⁻ⁿ); Amortización = Cuota − Interés
 *  - Alemán (amortización constante): Amortización = Monto / n; Cuota = Amortización + Interés
 * Interésₜ = Saldoₜ₋₁ × i en ambos casos.
 */
export function tablaAmortizacion({ monto, tasa, plazo, horizonte = plazo, metodo = 'frances' }) {
  const cuotaFrancesa = monto > 0 ? pmt(tasa, plazo, monto) : 0;
  const amortAleman = monto > 0 ? monto / plazo : 0;
  const periodos = [{ periodo: 0, cuota: 0, interes: 0, amortizacion: 0, saldo: monto }];

  let saldo = monto;
  for (let t = 1; t <= horizonte; t += 1) {
    const activo = t <= plazo && monto > 0;
    const interes = activo ? saldo * tasa : 0;
    const amortizacion = activo ? (metodo === 'aleman' ? amortAleman : cuotaFrancesa - interes) : 0;
    const cuota = activo ? amortizacion + interes : 0;
    saldo = Math.max(0, saldo - amortizacion);
    periodos.push({ periodo: t, cuota, interes, amortizacion, saldo: Math.abs(saldo) < 1e-6 ? 0 : saldo });
  }

  const filas = periodos.slice(1);
  return {
    metodo,
    monto,
    tasa,
    plazo,
    cuota: metodo === 'aleman' ? filas[0]?.cuota ?? 0 : cuotaFrancesa,
    periodos,
    intereses: filas.map((p) => p.interes),
    amortizaciones: filas.map((p) => p.amortizacion),
    cuotas: filas.map((p) => p.cuota),
    totales: {
      cuota: sum(filas.map((p) => p.cuota)),
      interes: sum(filas.map((p) => p.interes)),
      amortizacion: sum(filas.map((p) => p.amortizacion)),
    },
  };
}
