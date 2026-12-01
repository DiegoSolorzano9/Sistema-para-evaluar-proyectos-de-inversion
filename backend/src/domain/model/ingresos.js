import { sum } from '../math/financial.js';

/** Ajusta una lista a longitud n (rellena con el último valor o 0). */
export const fitLength = (arr = [], n) =>
  Array.from({ length: n }, (_, i) => (i < arr.length ? Number(arr[i]) || 0 : Number(arr.at(-1)) || 0));

/**
 * Ingresos del proyecto a partir de líneas de producto/servicio.
 *   Precio neto = Precio / (1 + IVA)   (si el precio incluye IVA)
 *   Precioₜ     = Precio neto × (1 + crecimiento)ᵗ
 *   Ingresoₜ    = Σ (Cantidadₜ × Precioₜ)
 * El Año 1 se reparte por meses según la curva de distribución (pesos).
 */
export function calcularIngresos({ ingresos, horizonte }) {
  const factorIva = ingresos.incluyeIva ? 1 + ingresos.iva / 100 : 1;

  const lineas = ingresos.lineas.map((l) => {
    const precioNeto = l.precio / factorIva;
    const cantidades = fitLength(l.cantidades, horizonte);
    const precios = cantidades.map((_, t) => precioNeto * (1 + (l.crecimientoPrecio ?? 0) / 100) ** t);
    return {
      id: l.id,
      nombre: l.nombre,
      unidad: l.unidad,
      precioNeto,
      cantidades,
      precios,
      ingresos: cantidades.map((q, t) => q * precios[t]),
    };
  });

  const anual = Array.from({ length: horizonte }, (_, t) => sum(lineas.map((l) => l.ingresos[t])));

  const pesos = fitLength(ingresos.distribucionMensual, 12).map((w) => Math.max(0, w));
  const totalPesos = sum(pesos) || 12;
  const proporciones = pesos.map((w) => (sum(pesos) ? w / totalPesos : 1 / 12));
  const mensualAnio1 = proporciones.map((p, i) => ({ mes: i + 1, peso: pesos[i], proporcion: p, ingreso: (anual[0] ?? 0) * p }));

  return {
    lineas,
    anual,
    mensualAnio1,
    proporcionesMensuales: proporciones,
    crecimiento: anual.map((v, t) => (t === 0 || !anual[t - 1] ? null : v / anual[t - 1] - 1)),
  };
}
