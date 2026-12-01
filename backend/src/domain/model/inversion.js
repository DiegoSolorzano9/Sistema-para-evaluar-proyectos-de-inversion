import { sum } from '../math/financial.js';

/**
 * Inversión inicial.
 * Inversión total = Inversión fija/diferida + Contingencia + Capital de trabajo.
 */
export function calcularInversion({ inversion, opexMensualAnio1 }) {
  const detalle = inversion.items.map((item) => ({ ...item, subtotal: item.cantidad * item.costoUnitario }));

  const subtotal = sum(detalle.map((d) => d.subtotal));
  const contingencia = (subtotal * inversion.contingencia) / 100;
  const capitalTrabajo = opexMensualAnio1 * inversion.mesesCapitalTrabajo;
  const total = subtotal + contingencia + capitalTrabajo;

  const porCategoria = [...new Set(detalle.map((d) => d.categoria))].map((categoria) => ({
    categoria,
    monto: sum(detalle.filter((d) => d.categoria === categoria).map((d) => d.subtotal)),
  }));

  return {
    detalle,
    porCategoria,
    resumen: [
      { id: 'subtotal', concepto: 'Inversión fija y diferida', monto: subtotal },
      { id: 'contingencia', concepto: `Contingencia (${inversion.contingencia}%)`, monto: contingencia },
      { id: 'capitalTrabajo', concepto: `Capital de trabajo (${inversion.mesesCapitalTrabajo} meses)`, monto: capitalTrabajo },
    ].map((r) => ({ ...r, participacion: total ? r.monto / total : 0 })),
    subtotal,
    contingencia,
    capitalTrabajo,
    total,
  };
}
