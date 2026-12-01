/**
 * Hoja 13: resumen comparativo, escenarios S0 / A / B y conclusión automática.
 */
export function calcularResumen({ evaluacion, sensibilidad, cajaMensual }) {
  const { puro, apalancado, incremental, capacidadPago, credito } = evaluacion;

  const comparativo = [
    { id: 'inversion', indicador: 'Inversión propia (Año 0)', tipo: 'moneda', puro: -puro.flujo[0], apalancado: credito.aportePropio },
    { id: 'vpn', indicador: 'VPN', tipo: 'moneda', puro: puro.vpn, apalancado: apalancado.vpn },
    { id: 'tir', indicador: 'TIR', tipo: 'porcentaje', puro: puro.tir, apalancado: apalancado.tir },
    { id: 'prc', indicador: 'PRC (años)', tipo: 'anios', puro: puro.prc, apalancado: apalancado.prc },
    { id: 'bc', indicador: 'Relación Beneficio/Costo', tipo: 'ratio', puro: puro.beneficioCosto, apalancado: apalancado.beneficioCosto },
    { id: 'necesidad', indicador: 'Necesidad máxima de fondos', tipo: 'moneda', puro: puro.necesidadMaxima, apalancado: apalancado.necesidadMaxima },
  ].map((r) => ({
    ...r,
    diferencia: r.puro != null && r.apalancado != null ? r.apalancado - r.puro : null,
  }));

  const escenarios = [
    { id: 'S0', nombre: 'S0. Sin intervención (no se ejecuta)', vpn: 0, tir: null, uso: 'Referencia obligatoria. Negocio nuevo: flujo nulo' },
    { id: 'A', nombre: 'A. Mejora con capital propio', vpn: puro.vpn, tir: puro.tir, uso: 'Viabilidad y rentabilidad de A' },
    { id: 'A-S0', nombre: 'Flujo incremental A − S0', vpn: puro.vpn, tir: puro.tir, uso: 'Determina si la intervención crea valor' },
    { id: 'B', nombre: 'B. Mejora con deuda (inversionista)', vpn: apalancado.vpn, tir: apalancado.tir, uso: 'Rentabilidad del capital propio y capacidad de pago' },
    { id: 'B-A', nombre: 'Inversionista incremental (B − A)', vpn: incremental.vpn, tir: incremental.tir, uso: 'Aísla el efecto del apalancamiento (TIR = costo de la deuda)' },
  ];

  const pesimista = sensibilidad.escenarios.find((e) => e.id === 'pesimista');
  const dscrAnio1 = capacidadPago[0]?.dscr ?? null;

  const viable = puro.vpn > 0;
  const apalancamientoMejora = apalancado.vpn > puro.vpn;

  const mensajes = [];
  if (!viable) {
    mensajes.push('Con los supuestos vigentes el proyecto NO es viable en el escenario puro (VPN ≤ 0). Revise precio, demanda y estructura de costos antes de recomendar la inversión.');
  } else if (apalancamientoMejora) {
    mensajes.push('El apalancamiento MEJORA la rentabilidad: el VPN del inversionista supera al del escenario puro.');
  } else {
    mensajes.push('El apalancamiento NO mejora la rentabilidad en estas condiciones.');
  }
  mensajes.push(
    pesimista && pesimista.vpnPuro <= 0
      ? 'En el escenario pesimista el VPN es negativo: el proyecto es sensible a ventas y costos.'
      : 'El VPN se mantiene positivo en el escenario pesimista.',
  );
  if (dscrAnio1 !== null && dscrAnio1 < 1) {
    mensajes.push('Advertencia: el flujo operativo del Año 1 no cubre la cuota del crédito; los socios deben aportar fondos adicionales.');
  }

  return {
    comparativo,
    escenarios,
    riesgo: {
      vpnPesimista: pesimista?.vpnPuro ?? null,
      vpnOptimista: sensibilidad.escenarios.find((e) => e.id === 'optimista')?.vpnPuro ?? null,
      ventasMinimas: sensibilidad.quiebre.ventas,
      costosMaximos: sensibilidad.quiebre.costos,
      dscrAnio1,
      deficitMaximoCaja: cajaMensual.deficitMaximo,
      deficitMaximoCajaConCredito: cajaMensual.deficitMaximoConCredito,
    },
    dictamen: {
      viable,
      apalancamientoMejora,
      deudaCreaValor: incremental.creaValor,
      mensajes,
    },
  };
}
