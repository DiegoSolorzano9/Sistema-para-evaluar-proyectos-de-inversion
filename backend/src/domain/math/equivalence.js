/**
 * Factores de equivalencia del valor del dinero en el tiempo (Anexo del informe).
 * Clave: <buscado><dado>. Ej.: 'FP' = F dado P.
 */
const FACTORES = {
  FP: { nombre: 'F/P · Futuro dado presente', formula: 'F = P(1+i)ⁿ', calc: (i, n) => (1 + i) ** n },
  PF: { nombre: 'P/F · Presente dado futuro', formula: 'P = F(1+i)⁻ⁿ', calc: (i, n) => (1 + i) ** -n },
  PA: { nombre: 'P/A · Presente dado anualidad', formula: 'P = A[(1+i)ⁿ−1]/[i(1+i)ⁿ]', calc: (i, n) => (i === 0 ? n : ((1 + i) ** n - 1) / (i * (1 + i) ** n)) },
  AP: { nombre: 'A/P · Anualidad dado presente', formula: 'A = P[i(1+i)ⁿ]/[(1+i)ⁿ−1]', calc: (i, n) => (i === 0 ? 1 / n : (i * (1 + i) ** n) / ((1 + i) ** n - 1)) },
  AF: { nombre: 'A/F · Anualidad dado futuro', formula: 'A = F·i/[(1+i)ⁿ−1]', calc: (i, n) => (i === 0 ? 1 / n : i / ((1 + i) ** n - 1)) },
  FA: { nombre: 'F/A · Futuro dado anualidad', formula: 'F = A[(1+i)ⁿ−1]/i', calc: (i, n) => (i === 0 ? n : ((1 + i) ** n - 1) / i) },
};

export function calcularEquivalencia({ factor, tasa, periodos, valor }) {
  const def = FACTORES[factor];
  const coeficiente = def.calc(tasa, periodos);
  const serie = Array.from({ length: periodos + 1 }, (_, t) => ({ periodo: t, valor: valor * (1 + tasa) ** t }));
  return { factor, nombre: def.nombre, formula: def.formula, tasa, periodos, valor, coeficiente, resultado: valor * coeficiente, serie };
}
