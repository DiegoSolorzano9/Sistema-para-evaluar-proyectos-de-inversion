/**
 * Matemática financiera del lado del cliente para las calculadoras interactivas.
 * Replica las funciones del motor (backend/src/domain/math) para respuesta instantánea.
 */

/**
 * Factores de equivalencia. Clave <buscado><dado>: 'FP' = F dado P.
 * given/find: 'P' presente, 'F' futuro, 'A' anualidad.
 */
export const FACTORS = [
  {
    id: 'FP', given: 'P', find: 'F', nombre: 'Futuro dado presente',
    formula: 'F = P (1 + i)ⁿ',
    excel: (i, n, v) => `=VF(${i}; ${n}; ; -${v})`,
    calc: (i, n) => (1 + i) ** n,
  },
  {
    id: 'PF', given: 'F', find: 'P', nombre: 'Presente dado futuro',
    formula: 'P = F (1 + i)⁻ⁿ',
    excel: (i, n, v) => `=VA(${i}; ${n}; ; -${v})`,
    calc: (i, n) => (1 + i) ** -n,
  },
  {
    id: 'PA', given: 'A', find: 'P', nombre: 'Presente dado anualidad',
    formula: 'P = A · [(1 + i)ⁿ − 1] / [i (1 + i)ⁿ]',
    excel: (i, n, v) => `=VA(${i}; ${n}; -${v})`,
    calc: (i, n) => (i === 0 ? n : ((1 + i) ** n - 1) / (i * (1 + i) ** n)),
  },
  {
    id: 'AP', given: 'P', find: 'A', nombre: 'Anualidad dado presente',
    formula: 'A = P · [i (1 + i)ⁿ] / [(1 + i)ⁿ − 1]',
    excel: (i, n, v) => `=PAGO(${i}; ${n}; -${v})`,
    calc: (i, n) => (i === 0 ? 1 / n : (i * (1 + i) ** n) / ((1 + i) ** n - 1)),
  },
  {
    id: 'FA', given: 'A', find: 'F', nombre: 'Futuro dado anualidad',
    formula: 'F = A · [(1 + i)ⁿ − 1] / i',
    excel: (i, n, v) => `=VF(${i}; ${n}; -${v})`,
    calc: (i, n) => (i === 0 ? n : ((1 + i) ** n - 1) / i),
  },
  {
    id: 'AF', given: 'F', find: 'A', nombre: 'Anualidad dado futuro',
    formula: 'A = F · i / [(1 + i)ⁿ − 1]',
    excel: (i, n, v) => `=PAGO(${i}; ${n}; ; -${v})`,
    calc: (i, n) => (i === 0 ? 1 / n : i / ((1 + i) ** n - 1)),
  },
];

export const SYMBOL_NAMES = { P: 'Valor presente', F: 'Valor futuro', A: 'Anualidad' };

export const findFactor = (id) => FACTORS.find((f) => f.id === id) ?? FACTORS[0];

/** VPN con el flujo del año 0 sin descontar (igual que =VNA(...) + FC₀). */
export const npv = (rate, flows) => flows.reduce((acc, v, t) => acc + v / (1 + rate) ** t, 0);

/** TIR por Newton-Raphson con respaldo de bisección. Devuelve null si no existe. */
export function irr(flows) {
  const hasPos = flows.some((v) => v > 0);
  const hasNeg = flows.some((v) => v < 0);
  if (!hasPos || !hasNeg) return null;
  const f = (r) => npv(r, flows);
  const df = (r) => flows.reduce((acc, v, t) => acc - (t * v) / (1 + r) ** (t + 1), 0);

  let r = 0.1;
  for (let k = 0; k < 60; k++) {
    const d = df(r);
    if (!Number.isFinite(d) || d === 0) break;
    const next = r - f(r) / d;
    if (!Number.isFinite(next) || next <= -0.9999) break;
    if (Math.abs(next - r) < 1e-10) return next;
    r = next;
  }
  let lo = -0.9999;
  let hi = 10;
  if (f(lo) * f(hi) > 0) return null;
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2;
    if (f(lo) * f(mid) <= 0) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

export const cumulative = (flows) => {
  let acc = 0;
  return flows.map((v) => (acc += v));
};

/** Periodo de recuperación interpolado; null si no se recupera. */
export function payback(flows) {
  const acc = cumulative(flows);
  const k = acc.findIndex((v, i) => i > 0 && v >= 0 && acc[i - 1] < 0);
  if (k === -1) return acc.at(-1) >= 0 && acc[0] >= 0 ? 0 : null;
  return k - 1 + -acc[k - 1] / flows[k];
}

/** Tabla de amortización por método francés (cuota constante) o alemán (amortización constante). */
export function loanSchedule({ monto, tasa, plazo, metodo = 'frances' }) {
  const n = Math.max(1, Math.round(plazo));
  const cuotaFija = tasa === 0 ? monto / n : (monto * tasa) / (1 - (1 + tasa) ** -n);
  const amortFija = monto / n;
  let saldo = monto;
  const filas = [];
  for (let t = 1; t <= n; t++) {
    const interes = saldo * tasa;
    const amortizacion = metodo === 'aleman' ? amortFija : cuotaFija - interes;
    const cuota = amortizacion + interes;
    saldo = Math.max(0, saldo - amortizacion);
    filas.push({ periodo: t, cuota, interes, amortizacion, saldo: saldo < 1e-6 ? 0 : saldo });
  }
  const total = (k) => filas.reduce((a, f) => a + f[k], 0);
  return { filas, totales: { cuota: total('cuota'), interes: total('interes'), amortizacion: total('amortizacion') } };
}
