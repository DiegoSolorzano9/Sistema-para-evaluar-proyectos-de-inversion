import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularModelo } from '../src/domain/engine.js';
import { resolverInputs } from '../src/services/modelService.js';
import { edugest } from '../src/data/templates/edugest.js';
import { blank } from '../src/data/templates/blank.js';

/**
 * Valores de referencia de EduGest_AnalisisEconomico.xlsx (recalculado en Excel).
 * Excepción: la relación B/C. En el Excel las celdas de los años 1–4 de "Recuperación de
 * capital de trabajo" y "Salvamento" están vacías y VNA() omite las celdas vacías, por lo que
 * descuenta esas recuperaciones como si fueran del Año 1 (Excel muestra 1,1154 y 1,1210).
 * Con ceros en esas celdas el Excel da 1,100538 (puro) y 1,106042 (apalancado), que es lo
 * que calcula el sistema.
 */
const near = (actual, expected, tol = 1e-4) =>
  assert.ok(Math.abs(actual - expected) <= tol, `esperado ${expected}, obtenido ${actual}`);

const calcular = (inputs) => calcularModelo(resolverInputs(structuredClone(inputs)));
const modelo = calcular(edugest);

test('EduGest · ingeniería, inversión y reposición', () => {
  const { ingresos, costos, inversion, depreciacion, localizacion } = modelo.ingenieria;
  near(ingresos.lineas[0].precioNeto, 1150.44247787611);
  near(ingresos.anual[0], 207079.646017699);
  near(ingresos.anual[4], 883539.82300885);
  near(costos.opexAnual[0], 341878.176);
  near(costos.opexAnual[4], 487313.641608);
  near(inversion.capitalTrabajo, 28489.848);
  near(inversion.total, 143000.948);
  near(depreciacion.reposicionesPorAnio[3], 44501);
  assert.deepEqual(depreciacion.reposicionesPorAnio.map((v, i) => (i === 3 ? 0 : v)), [0, 0, 0, 0, 0]);
  depreciacion.totalPorAnio.forEach((v) => near(v, 22245.25));
  near(depreciacion.valorSalvamento, 37375.75);
  near(localizacion.alternativas[0].puntaje, 4.4);
});

test('EduGest · infraestructura por tramos (hoja 03)', () => {
  const { infraestructura, costos } = modelo.ingenieria;
  [28578.816, 35778.816, 42978.816, 71628.672, 76428.672].forEach((v, i) => near(infraestructura.costoAnual[i], v));
  assert.deepEqual(infraestructura.correos, [10400, 15200, 20000, 24000, 27200]);
  near(costos.lineas.find((l) => l.id === 'cloud').mensual[0], 2381.568);
});

test('Cambiar los clientes recalcula el costo de infraestructura', () => {
  const inputs = structuredClone(edugest);
  inputs.mercado.clientes[3] = 90;
  const r = calcular(inputs);
  assert.ok(r.ingenieria.costos.opexAnual[3] > modelo.ingenieria.costos.opexAnual[3]);
  assert.ok(r.ingenieria.ingresos.anual[3] > modelo.ingenieria.ingresos.anual[3]);
});

test('EduGest · demanda y costos enlazados a los supuestos', () => {
  const { mercado, ingresos, costos, inversion, depreciacion } = modelo.ingenieria;
  assert.deepEqual(ingresos.lineas[0].cantidades, [180, 384, 528, 660, 768]);
  assert.deepEqual(mercado.promedio, [15, 32, 44, 55, 64]);
  assert.deepEqual(mercado.nuevos, [26, 12, 12, 10, 8]);
  [0.325, 0.475, 0.625, 0.75, 0.85].forEach((v, i) => near(mercado.penetracion[i], v));
  const mensual = (id) => costos.lineas.find((l) => l.id === id).mensual;
  [650, 950, 1250, 1500, 1700].forEach((v, i) => near(mensual('soporteVariable')[i], v));
  [325, 150, 150, 125, 100].forEach((v, i) => near(mensual('capacitacion')[i], v));
  near(mensual('workspace')[4], 327.04);
  assert.deepEqual(inversion.detalle.slice(0, 3).map((d) => d.costoUnitario), [9344, 2044, 3037]);
  near(depreciacion.originalPorAnio[4], 11120);
  near(depreciacion.reposicionPorAnio[4], 11125.25);
  near(depreciacion.valorLibrosOriginal, 4000);
  assert.deepEqual(modelo.cajaMensual.fijosPorCategoria.map((f) => f.categoria), ['Operación', 'Comercial']);
  near(modelo.cajaMensual.fijosPorCategoria[0].monto, 3127.04);
  near(modelo.cajaMensual.fijosPorCategoria[1].monto, 2500);
});

test('El tipo de cambio y el salario mínimo actualizan lo que depende de ellos', () => {
  const inputs = structuredClone(edugest);
  inputs.proyecto.tipoCambio = 12;
  inputs.costos.salarioMinimo = 3600;
  const r = calcular(inputs);
  assert.equal(r.ingenieria.inversion.detalle[0].costoUnitario, 9600);
  near(r.ingenieria.costos.lineas.find((l) => l.id === 'workspace').mensual[0], 336);
  near(r.ingenieria.costos.lineas.find((l) => l.id === 'soporte').mensual[0], 3600);
});

test('EduGest · escenario puro (FCL)', () => {
  const p = modelo.escenarioPuro;
  near(p.flujo[0], -143000.948);
  near(p.flujo[1], -141010.919362832);
  near(p.flujo[4], 169255.054532212);
  near(p.flujo[5], 348716.900532938);
  near(p.vpn, 166231.79087382);
  near(p.tir, 0.326594871699114, 1e-9);
  near(p.prc, 3.27687328647527, 1e-9);
  near(p.beneficioCosto, 1.10053776067814, 1e-9);
  near(p.necesidadMaxima, 284011.867362832);
  const suma = p.descomposicionVpn.reduce((a, d) => a + d.valor, 0);
  near(suma, p.vpn, 1e-6);
});

test('EduGest · apalancamiento (FCI)', () => {
  const { credito, flujo, capacidadPago, incremental } = modelo.apalancamiento;
  near(credito.aportePropio, 57200.3792);
  near(credito.cuota, 24986.2875992098);
  near(flujo.flujo[1], -165997.206962042);
  near(flujo.flujo[5], 324497.255103026);
  near(flujo.vpn, 174460.391117765);
  near(flujo.tir, 0.395831181399401, 1e-9);
  near(flujo.prc, 3.19520976153215, 1e-9);
  near(flujo.beneficioCosto, 1.10604219614097, 1e-9);
  near(flujo.necesidadMaxima, 223197.586162042);
  near(capacidadPago[0].dscr, -5.64353222954544, 1e-9);
  near(incremental.vpn, 8228.60024394517);
  near(incremental.tir, 0.108133352647438, 1e-9);
});

test('EduGest · caja mensual sin y con crédito', () => {
  const caja = modelo.cajaMensual;
  near(caja.meses[0].variable, 895.0848);
  near(caja.meses[0].saldo, 6925.20001415929);
  near(caja.meses[11].saldo, -112521.071362832);
  near(caja.deficitMaximo, 112521.071362832);
  near(caja.meses[0].servicioDeuda, 2082.19063326748);
  near(caja.meses[0].saldoConCredito, 4843.00938089181);
  near(caja.deficitMaximoConCredito, 137507.358962042);
  assert.equal(caja.mesMayorDeficitConCredito, 12);
});

test('EduGest · sensibilidad', () => {
  const esc = (id) => modelo.sensibilidad.escenarios.find((e) => e.id === id);
  near(esc('pesimista').vpnPuro, -242390.624622554);
  near(esc('optimista').vpnPuro, 356099.051063602);
  near(modelo.sensibilidad.quiebre.ventas.valor, 0.875996522938449, 1e-9);
  near(modelo.sensibilidad.quiebre.costos.valor, 1.15547134436183, 1e-9);
});

test('Sin reposición de activos el hardware no se vuelve a comprar', () => {
  const inputs = structuredClone(edugest);
  inputs.inversion.reponerActivos = false;
  const r = calcular(inputs);
  assert.ok(r.ingenieria.depreciacion.reposicionesPorAnio.every((v) => v === 0));
  near(r.ingenieria.depreciacion.valorSalvamento, 4000);
  assert.ok(r.escenarioPuro.vpn > modelo.escenarioPuro.vpn);
});

test('Horizonte variable, reposiciones múltiples y método alemán', () => {
  const inputs = structuredClone(blank);
  inputs.proyecto.horizonte = 9;
  inputs.inversion.items = [{ id: 'eq', categoria: 'Equipos', detalle: 'Equipo', cantidad: 1, costoUnitario: 1200, vidaUtil: 4, depreciable: true }];
  inputs.evaluacion.porcentajeFinanciado = 0.5;
  inputs.evaluacion.plazoCredito = 4;
  inputs.evaluacion.metodoAmortizacion = 'aleman';
  const r = calcular(inputs);
  assert.equal(r.escenarioPuro.flujo.length, 10);
  assert.deepEqual(r.ingenieria.depreciacion.reposicionesPorAnio, [0, 0, 0, 1200, 0, 0, 0, 1200, 0]);
  assert.ok(r.ingenieria.depreciacion.totalPorAnio.every((v) => v === 300));
  near(r.ingenieria.depreciacion.valorSalvamento, 900);
  assert.equal(r.apalancamiento.credito.metodo, 'aleman');
  const amort = r.apalancamiento.credito.amortizaciones.filter((a) => a > 0);
  assert.equal(amort.length, 4);
  near(amort[0], amort[3]);
  near(r.apalancamiento.credito.totales.amortizacion, r.apalancamiento.credito.monto);
});

test('Proyecto en blanco se calcula sin errores', () => {
  const r = calcular(blank);
  assert.equal(typeof r.escenarioPuro.vpn, 'number');
  assert.equal(r.ingenieria.localizacion.habilitada, false);
});
