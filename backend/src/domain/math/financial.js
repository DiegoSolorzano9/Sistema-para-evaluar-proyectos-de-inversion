/**
 * Funciones financieras puras equivalentes a las de Excel (VNA, TIR, PAGO, etc.).
 * Convención: los flujos se pasan como arreglos; el índice 0 corresponde al Año 0.
 */

export const sum = (values) => values.reduce((acc, v) => acc + v, 0);

export const average = (values) => (values.length ? sum(values) / values.length : 0);

export const zeros = (n) => Array.from({ length: n }, () => 0);

/** Excel VNA/NPV: descuenta desde el periodo 1 (no incluye el Año 0). */
export const npv = (rate, flows) =>
  flows.reduce((acc, cf, i) => acc + cf / (1 + rate) ** (i + 1), 0);

/** Valor presente de una serie que inicia en el Año 0. */
const presentValueFrom0 = (rate, flows) =>
  flows.reduce((acc, cf, t) => acc + cf / (1 + rate) ** t, 0);

const presentValueDerivative = (rate, flows) =>
  flows.reduce((acc, cf, t) => acc - (t * cf) / (1 + rate) ** (t + 1), 0);

/**
 * Excel TIR/IRR. Newton-Raphson con respaldo por bisección.
 * Devuelve null cuando no existe una tasa (equivale a "n/d").
 */
export function irr(flows, guess = 0.1) {
  const hasPositive = flows.some((f) => f > 0);
  const hasNegative = flows.some((f) => f < 0);
  if (!hasPositive || !hasNegative) return null;

  let rate = guess;
  for (let i = 0; i < 100; i += 1) {
    const value = presentValueFrom0(rate, flows);
    if (Math.abs(value) < 1e-9) return rate;
    const derivative = presentValueDerivative(rate, flows);
    if (derivative === 0) break;
    const next = rate - value / derivative;
    if (!Number.isFinite(next) || next <= -0.999) break;
    if (Math.abs(next - rate) < 1e-12) return next;
    rate = next;
  }

  let lo = -0.99;
  let hi = 10;
  let fLo = presentValueFrom0(lo, flows);
  const fHi = presentValueFrom0(hi, flows);
  if (fLo * fHi > 0) return null;
  for (let i = 0; i < 300; i += 1) {
    const mid = (lo + hi) / 2;
    const fMid = presentValueFrom0(mid, flows);
    if (Math.abs(fMid) < 1e-9 || hi - lo < 1e-12) return mid;
    if (fLo * fMid < 0) hi = mid;
    else {
      lo = mid;
      fLo = fMid;
    }
  }
  return (lo + hi) / 2;
}

/** Excel PAGO/PMT con monto positivo: cuota constante del método francés. */
export const pmt = (rate, periods, principal) =>
  rate === 0 ? principal / periods : (principal * rate) / (1 - (1 + rate) ** -periods);

/** Flujo acumulado periodo a periodo. */
export const cumulative = (flows) => {
  let acc = 0;
  return flows.map((f) => (acc += f));
};

/**
 * Periodo de recuperación con interpolación lineal (misma lógica que la hoja 10 del Excel).
 * Devuelve null si el flujo acumulado final es negativo ("No recupera").
 */
export function paybackPeriod(flows) {
  const acc = cumulative(flows);
  if (acc.at(-1) < 0) return null;
  const negatives = acc.slice(0, -1).filter((v) => v < 0).length;
  if (negatives === 0) return 0;
  return negatives - 1 + -acc[negatives - 1] / flows[negatives];
}

/** Interpolación lineal para hallar x tal que y(x) = 0 entre dos puntos. */
export const interpolateZero = (x0, y0, x1, y1) => x0 + ((0 - y0) * (x1 - x0)) / (y1 - y0);

/** Selecciona el valor de un tramo escalonado ({ hasta, valor }) según una cantidad. */
export const tierValue = (tiers, quantity) => {
  const tier = tiers.find((t) => t.hasta === null || quantity <= t.hasta);
  return tier ? tier.usd : 0;
};
