import { sum } from '../math/financial.js';
import { fitLength } from './ingresos.js';

/**
 * Costos operativos mensuales por año.
 * Modos de cada ítem:
 *   - 'mensual'    : monto mensual del Año 1; si ajusteInflacion, Cₜ = Cₜ₋₁ × (1 + inflación)
 *   - 'lista'      : monto mensual explícito para cada año
 *   - 'porcentaje' : % de los ingresos del año (costo variable)
 *   - 'usd'        : unidades × precio en USD × tipo de cambio (mensual)
 *   - 'porCliente' : clientes al cierre del año × monto mensual por cliente
 *   - 'porClienteNuevo' : clientes nuevos del año × monto único, repartido en 12 meses
 * Tipo 'variable' indica que en la caja mensual se reparte según las ventas.
 */
export function calcularCostos({ costos, horizonte, ingresosAnuales, alquilerLocalizacion, infraestructura, contexto }) {
  const calculado = infraestructura?.habilitada ? infraestructura : null;
  const f = 1 + costos.inflacion / 100;
  const inflar = (monto) => Array.from({ length: horizonte }, (_, t) => monto * f ** t);
  const b = costos.beneficios;

  const personal = costos.personal.map((p) => ({
    id: p.id,
    concepto: p.cantidad > 1 ? `${p.cargo} (×${p.cantidad})` : p.cargo,
    categoria: 'Personal',
    tipo: 'fijo',
    mensual: inflar(p.sueldo * p.cantidad),
    criterio: 'Sueldo ajustado por inflación',
  }));

  const totalSueldos = Array.from({ length: horizonte }, (_, t) => sum(personal.map((p) => p.mensual[t])));
  const beneficio = (id, concepto, pct) => ({
    id,
    concepto,
    categoria: 'Beneficios sociales',
    tipo: 'fijo',
    mensual: totalSueldos.map((s) => (s * pct) / 100),
    criterio: `${pct}% sobre sueldos`,
  });

  const beneficios = [
    beneficio('cargas', 'Aportes patronales', b.cargasSociales),
    beneficio('aguinaldo', 'Aguinaldo (provisión)', b.aguinaldo),
    beneficio('indemnizacion', 'Indemnización (provisión)', b.indemnizacion),
  ].filter((x) => x.mensual.some((v) => v !== 0));

  const items = costos.items.map((it) => {
    let mensual;
    let criterio;
    if (calculado && it.id === calculado.itemCosto) {
      mensual = calculado.costoMensual;
      criterio = 'Calculado por tramos de infraestructura';
    } else if (it.modo === 'usd') {
      mensual = Array(horizonte).fill(it.unidades * it.precioUsd * contexto.tipoCambio);
      criterio = `${it.unidades} × USD ${it.precioUsd} × tipo de cambio`;
    } else if (it.modo === 'porCliente') {
      mensual = contexto.clientes.map((c) => c * it.monto);
      criterio = `${it.monto} por cliente al mes`;
    } else if (it.modo === 'porClienteNuevo') {
      mensual = contexto.nuevos.map((c) => (c * it.monto) / 12);
      criterio = `${it.monto} por cliente nuevo, mensualizado`;
    } else if (it.modo === 'porcentaje') {
      mensual = ingresosAnuales.map((ing) => (ing / 12) * (it.porcentaje / 100));
      criterio = `${it.porcentaje}% de los ingresos`;
    } else if (it.modo === 'lista') {
      mensual = fitLength(it.montos, horizonte);
      criterio = 'Monto definido por año';
    } else {
      const base = it.vinculadoLocalizacion && alquilerLocalizacion != null ? alquilerLocalizacion : it.monto;
      mensual = it.ajusteInflacion ? inflar(base) : Array(horizonte).fill(base);
      criterio = it.vinculadoLocalizacion ? 'Según localización seleccionada' : it.ajusteInflacion ? 'Ajustado por inflación' : 'Monto constante';
    }
    return { id: it.id, concepto: it.concepto, categoria: it.categoria || 'Otros', tipo: it.tipo, mensual, criterio };
  });

  // Si el costo enlazado no existe, la infraestructura se agrega como una línea propia.
  if (calculado && !costos.items.some((it) => it.id === calculado.itemCosto)) {
    items.push({
      id: 'infraestructura',
      concepto: 'Infraestructura por tramos',
      categoria: 'Tecnología',
      tipo: 'variable',
      mensual: calculado.costoMensual,
      criterio: 'Calculado por tramos de infraestructura',
    });
  }

  const lineas = [...personal, ...beneficios, ...items];
  const opexMensual = Array.from({ length: horizonte }, (_, t) => sum(lineas.map((l) => l.mensual[t])));
  const opexAnual = opexMensual.map((m) => m * 12);

  const categorias = [...new Set(lineas.map((l) => l.categoria))].map((categoria) => ({
    categoria,
    mensual: Array.from({ length: horizonte }, (_, t) =>
      sum(lineas.filter((l) => l.categoria === categoria).map((l) => l.mensual[t])),
    ),
  }));

  const porTipo = (tipo) =>
    Array.from({ length: horizonte }, (_, t) => sum(lineas.filter((l) => l.tipo === tipo).map((l) => l.mensual[t] * 12)));

  return {
    lineas,
    categorias,
    opexMensual,
    opexAnual,
    fijosAnual: porTipo('fijo'),
    variablesAnual: porTipo('variable'),
    margenOperativo: ingresosAnuales.map((ing, t) => ing - opexAnual[t]),
  };
}
