import { calcularLocalizacion } from './model/localizacion.js';
import { calcularIngresos } from './model/ingresos.js';
import { calcularCostos } from './model/costos.js';
import { calcularInfraestructura } from './model/infraestructura.js';
import { aplicarVinculos, calcularMercado } from './model/mercado.js';
import { calcularInversion } from './model/inversion.js';
import { calcularDepreciacion } from './model/depreciacion.js';
import { evaluarProyecto } from './evaluation/evaluarProyecto.js';
import { calcularCajaMensual } from './evaluation/cajaMensual.js';
import { calcularSensibilidad, simular } from './evaluation/sensibilidad.js';
import { calcularResumen } from './evaluation/resumen.js';

/**
 * Ingeniería del proyecto: ingresos, costos, inversión y depreciación.
 * Devuelve también los componentes base que alimentan la evaluación financiera.
 */
function construirIngenieria(datos) {
  const horizonte = datos.proyecto.horizonte;
  const mercado = calcularMercado(datos, horizonte);
  const inputs = aplicarVinculos(datos, mercado);
  const localizacion = calcularLocalizacion(inputs.localizacion);
  const ingresos = calcularIngresos({ ingresos: inputs.ingresos, horizonte });
  const { tipoCambio } = inputs.proyecto;
  const infraestructura = calcularInfraestructura(inputs.infraestructura, horizonte, { clientes: mercado.clientes, tipoCambio });
  const costos = calcularCostos({
    costos: inputs.costos,
    horizonte,
    ingresosAnuales: ingresos.anual,
    alquilerLocalizacion: localizacion.seleccionada?.costoMensual ?? null,
    infraestructura,
    contexto: { clientes: mercado.clientes, nuevos: mercado.nuevos, tipoCambio },
  });
  const inversion = calcularInversion({ inversion: inputs.inversion, opexMensualAnio1: costos.opexMensual[0] ?? 0 });
  const depreciacion = calcularDepreciacion(inversion.detalle, horizonte, { reponer: inputs.inversion.reponerActivos !== false });

  const base = {
    ingresos: ingresos.anual,
    opex: costos.opexAnual,
    depreciacion: depreciacion.totalPorAnio,
    inversionFija: inversion.subtotal + inversion.contingencia,
    capitalTrabajo: inversion.capitalTrabajo,
    salvamento: depreciacion.valorSalvamento,
    reposiciones: depreciacion.reposicionesPorAnio,
  };

  return { horizonte, mercado, localizacion, ingresos, infraestructura, costos, inversion, depreciacion, base };
}

/** Calcula el modelo completo (equivalente a recalcular todo el libro de Excel). */
export function calcularModelo(inputs) {
  const ing = construirIngenieria(inputs);
  const evaluacion = evaluarProyecto(ing.base, inputs.evaluacion);
  const cajaMensual = calcularCajaMensual({
    ingresosMensuales: ing.ingresos.mensualAnio1,
    proporciones: ing.ingresos.proporcionesMensuales,
    lineasCosto: ing.costos.lineas,
    capitalTrabajo: ing.inversion.capitalTrabajo,
    tasaIt: inputs.evaluacion.it,
    cuotaAnio1: evaluacion.credito.cuotas[0] ?? 0,
  });
  const sensibilidad = calcularSensibilidad(ing.base, inputs.evaluacion, inputs.sensibilidad);
  const resumen = calcularResumen({ evaluacion, sensibilidad, cajaMensual });

  return {
    generadoEn: new Date().toISOString(),
    horizonte: ing.horizonte,
    ingenieria: {
      localizacion: ing.localizacion,
      mercado: ing.mercado,
      ingresos: ing.ingresos,
      infraestructura: ing.infraestructura,
      costos: ing.costos,
      inversion: ing.inversion,
      depreciacion: ing.depreciacion,
    },
    escenarioPuro: evaluacion.puro,
    apalancamiento: {
      credito: evaluacion.credito,
      flujo: evaluacion.apalancado,
      capacidadPago: evaluacion.capacidadPago,
      incremental: evaluacion.incremental,
    },
    cajaMensual,
    sensibilidad,
    resumen,
  };
}

/** Simulación rápida con factores (sliders) sin recalcular todo el reporte. */
export function simularModelo(inputs, factores) {
  const { base } = construirIngenieria(inputs);
  return simular(base, inputs.evaluacion, factores);
}
