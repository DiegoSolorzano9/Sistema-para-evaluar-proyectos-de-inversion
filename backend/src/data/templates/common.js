/** Configuración de sensibilidad compartida por todas las plantillas. */
export const sensibilidadPorDefecto = () => ({
  escenarios: {
    pesimista: { ventas: 0.8, costos: 1.1, inversion: 1.1, tasa: 0.03 },
    base: { ventas: 1, costos: 1, inversion: 1, tasa: 0 },
    optimista: { ventas: 1.1, costos: 0.95, inversion: 0.95, tasa: -0.01 },
  },
  univariada: [
    { variable: 'ventas', etiqueta: 'Ventas', variaciones: [-0.2, -0.1, 0.1, 0.2] },
    { variable: 'costos', etiqueta: 'Costos operativos', variaciones: [-0.1, 0.1, 0.2] },
    { variable: 'inversion', etiqueta: 'Inversión inicial', variaciones: [-0.2, 0.2] },
    { variable: 'tasa', etiqueta: 'Tasa del crédito', variaciones: [0.03, 0.06] },
    { variable: 'tmar', etiqueta: 'TMAR', variaciones: [0.2, 0.25, 0.3] },
  ],
  rangoVentas: { desde: 0.5, hasta: 1.2, paso: 0.05 },
  rangoCostos: { desde: 1, hasta: 1.6, paso: 0.05 },
});

/** Fábricas de ítems para escribir plantillas de forma compacta. */
export const fijo = (id, concepto, categoria, monto, extra = {}) => ({
  id, concepto, categoria, tipo: 'fijo', modo: 'mensual', monto, montos: [], porcentaje: 0, ajusteInflacion: true, vinculadoLocalizacion: false, ...extra,
});

export const lista = (id, concepto, categoria, tipo, montos) => ({
  id, concepto, categoria, tipo, modo: 'lista', monto: montos[0] ?? 0, montos, porcentaje: 0, ajusteInflacion: false, vinculadoLocalizacion: false,
});

export const porcentaje = (id, concepto, categoria, pct) => ({
  id, concepto, categoria, tipo: 'variable', modo: 'porcentaje', monto: 0, montos: [], porcentaje: pct, ajusteInflacion: false, vinculadoLocalizacion: false,
});

export const activo = (id, categoria, detalle, cantidad, costoUnitario, vidaUtil, depreciable = true, precioUsd = 0) => ({
  id, categoria, detalle, cantidad, costoUnitario, vidaUtil, depreciable, precioUsd,
});

/** Costo variable enlazado a clientes: modo 'porCliente' o 'porClienteNuevo'. */
export const porCliente = (id, concepto, categoria, modo, monto) => ({
  id, concepto, categoria, tipo: 'variable', modo, monto, montos: [], porcentaje: 0, ajusteInflacion: false, vinculadoLocalizacion: false,
});
