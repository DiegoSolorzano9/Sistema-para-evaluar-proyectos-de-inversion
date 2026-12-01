/**
 * Vista previa en los formularios de la demanda derivada de clientes.
 * Mismas reglas que backend/src/domain/model/mercado.js.
 */
export function cierreClientes(inputs) {
  const n = inputs.proyecto.horizonte;
  const { clientes, derivarDemanda } = inputs.mercado;
  const cierre = Array.from({ length: n }, (_, i) => Number(clientes[i] ?? clientes.at(-1) ?? 0) || 0);
  if (derivarDemanda) cierre[0] = inputs.ingresos.distribucionMensual[11] ?? 0;
  return cierre;
}

export function cantidadesDerivadas(inputs) {
  const cierre = cierreClientes(inputs);
  const anio1 = inputs.ingresos.distribucionMensual.reduce((a, b) => a + (Number(b) || 0), 0);
  return cierre.map((c, t) => (t === 0 ? anio1 : ((cierre[t - 1] + c) / 2) * 12));
}

export const esLineaDerivada = (inputs, linea) => inputs.mercado.derivarDemanda && inputs.mercado.lineaId === linea.id;
