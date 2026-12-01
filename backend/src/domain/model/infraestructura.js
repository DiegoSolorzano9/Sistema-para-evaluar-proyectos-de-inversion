import { fitLength } from './ingresos.js';
import { sum } from '../math/financial.js';

/** Precio (USD/mes) del tramo que corresponde: primer tramo con cantidad ≤ hasta. */
function precioTramo(cantidad, { tramos, excedente }) {
  const ordenados = [...tramos].sort((a, b) => a.hasta - b.hasta);
  return ordenados.find((t) => cantidad <= t.hasta)?.usd ?? excedente;
}

/**
 * Infraestructura escalable por tramos (hoja 03 del Excel).
 *   Usuarios = Clientes × usuarios por cliente
 *   Correos/mes = Usuarios × correos por usuario
 *   Transacciones/año = Usuarios × transacciones por usuario
 *   Costo anual = Σ componentes (USD/mes) × 12 × tipo de cambio + Transacciones × costo unitario
 * Cada componente se cobra por tramos de clientes o correos, o como % de un componente anterior.
 */
export function calcularInfraestructura(infra, horizonte, { clientes: cierre, tipoCambio }) {
  if (!infra?.habilitada) return { habilitada: false };

  const clientes = fitLength(cierre, horizonte);
  const usuarios = clientes.map((c) => c * infra.usuariosPorCliente);
  const correos = usuarios.map((u) => u * infra.correosPorUsuario);
  const transacciones = usuarios.map((u) => u * infra.transaccionesPorUsuario);

  const componentes = [];
  for (const c of infra.componentes) {
    let usdMensual;
    if (c.base === 'porcentaje') {
      const ref = componentes.find((x) => x.id === c.referencia);
      usdMensual = clientes.map((_, t) => ((ref?.usdMensual[t] ?? 0) * c.porcentaje) / 100);
    } else {
      const cantidades = c.base === 'correos' ? correos : clientes;
      usdMensual = cantidades.map((q) => precioTramo(q, c));
    }
    componentes.push({ id: c.id, nombre: c.nombre, base: c.base, usdMensual });
  }

  const usdMensualTotal = clientes.map((_, t) => sum(componentes.map((c) => c.usdMensual[t])));
  const costoComponentes = usdMensualTotal.map((usd) => usd * 12 * tipoCambio);
  const costoTransacciones = transacciones.map((q) => q * infra.costoTransaccion);
  const costoAnual = costoComponentes.map((v, t) => v + costoTransacciones[t]);

  return {
    habilitada: true,
    itemCosto: infra.itemCosto,
    tipoCambio,
    clientes,
    correos,
    transacciones,
    componentes,
    usdMensualTotal,
    costoComponentes,
    costoTransacciones,
    costoAnual,
    costoMensual: costoAnual.map((v) => v / 12),
  };
}
