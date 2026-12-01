import { sum } from '../math/financial.js';

/**
 * Depreciación / amortización en línea recta durante el horizonte (hoja 09).
 * Cuota anual = Subtotal / Vida útil.
 *
 * Reposición: si `reponer` está activo, un activo depreciable cuya vida útil termina antes del
 * horizonte se vuelve a comprar al cierre de su vida (años vida, 2·vida, … < horizonte) por el
 * mismo monto, y se deprecia de nuevo desde el año siguiente. El valor en libros al cierre del
 * horizonte (activos originales + repuestos) es el valor de salvamento.
 */
export function calcularDepreciacion(detalleInversion, horizonte, { reponer = false } = {}) {
  const activos = detalleInversion.map((item) => {
    const vida = item.vidaUtil;
    const anual = item.depreciable && vida > 0 ? item.subtotal / vida : 0;

    // Años (1..n) en que se compra el activo: 0 = inversión inicial, luego reposiciones.
    const compras = [0];
    if (reponer && anual && vida < horizonte) {
      for (let t = vida; t < horizonte; t += vida) compras.push(t);
    }

    const porAnio = Array.from({ length: horizonte }, (_, i) => {
      const anio = i + 1;
      return compras.some((c) => anio > c && anio <= c + vida) ? anual : 0;
    });
    const porAnioOriginal = Array.from({ length: horizonte }, (_, i) => (i + 1 <= vida ? anual : 0));
    const porAnioReposicion = porAnio.map((v, i) => v - porAnioOriginal[i]);
    const reposiciones = Array.from({ length: horizonte }, (_, i) => (compras.includes(i + 1) ? item.subtotal : 0));
    const costoTotal = item.subtotal * compras.length;

    return {
      id: item.id,
      categoria: item.categoria,
      detalle: item.detalle,
      subtotal: item.subtotal,
      vidaUtil: vida,
      anual,
      porAnio,
      porAnioOriginal,
      porAnioReposicion,
      reposiciones,
      valorLibrosOriginal: item.depreciable ? Math.max(0, item.subtotal - sum(porAnioOriginal)) : 0,
      valorLibros: item.depreciable ? Math.max(0, costoTotal - sum(porAnio)) : 0,
    };
  });

  const porAnio = (key) => Array.from({ length: horizonte }, (_, t) => sum(activos.map((a) => a[key][t])));

  return {
    activos,
    totalPorAnio: porAnio('porAnio'),
    reposicionesPorAnio: porAnio('reposiciones'),
    originalPorAnio: porAnio('porAnioOriginal'),
    reposicionPorAnio: porAnio('porAnioReposicion'),
    valorLibrosOriginal: sum(activos.map((a) => a.valorLibrosOriginal)),
    baseOriginal: sum(activos.filter((a) => a.anual).map((a) => a.subtotal)),
    valorSalvamento: sum(activos.map((a) => a.valorLibros)),
  };
}
