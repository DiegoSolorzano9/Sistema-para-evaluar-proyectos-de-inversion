import { z } from 'zod';

const num = z.number().finite();
const nonNeg = num.nonnegative();
const rate = num.min(-0.99).max(5);
const id = z.string().min(1).max(60);
const text = (max = 200) => z.string().max(max);

/** Esquema genérico de un proyecto de inversión (cualquier sector). */
export const inputsSchema = z.object({
  proyecto: z.object({
    nombre: z.string().trim().min(1).max(80),
    descripcion: text(500),
    sector: text(80),
    ubicacion: text(120),
    simbolo: z.string().trim().min(1).max(5),
    horizonte: z.number().int().min(1).max(15),
    anioInicio: z.number().int().min(1900).max(2200),
    responsable: text(120),
    fuentes: z
      .array(z.object({ fuente: text(120), dato: text(300), referencia: text(300), uso: text(300).default(''), nota: text(300).default('') }))
      .max(50),
    tipoCambio: nonNeg,
    justificacionHorizonte: text(2000),
    supuestos: z
      .array(z.object({ grupo: text(60), variable: text(120), ref: text(120), unidad: text(60), formato: text(20), nota: text(500) }))
      .max(80),
    registroCambios: z
      .array(z.object({ hoja: text(40), concepto: text(200), anterior: text(300), nuevo: text(300), motivo: text(500) }))
      .max(100),
  }),
  mercado: z.object({
    derivarDemanda: z.boolean(),
    lineaId: text(60),
    clientes: z.array(nonNeg).max(15),
    atendible: nonNeg,
  }),
  ingresos: z.object({
    incluyeIva: z.boolean(),
    iva: nonNeg.max(100),
    lineas: z
      .array(
        z.object({
          id,
          nombre: text(120),
          unidad: text(40),
          precio: nonNeg,
          cantidades: z.array(nonNeg).max(15),
          crecimientoPrecio: num.min(-100).max(500),
        }),
      )
      .max(40),
    distribucionMensual: z.array(nonNeg).length(12),
  }),
  costos: z.object({
    inflacion: num.min(-50).max(200),
    beneficios: z.object({ cargasSociales: nonNeg, aguinaldo: nonNeg, indemnizacion: nonNeg }),
    salarioMinimo: nonNeg,
    personal: z
      .array(z.object({ id, cargo: text(120), cantidad: nonNeg, sueldo: nonNeg, usaSalarioMinimo: z.boolean().default(false) }))
      .max(60),
    items: z
      .array(
        z.object({
          id,
          concepto: text(120),
          categoria: text(60),
          tipo: z.enum(['fijo', 'variable']),
          modo: z.enum(['mensual', 'lista', 'porcentaje', 'usd', 'porCliente', 'porClienteNuevo']),
          unidades: nonNeg.default(0),
          precioUsd: nonNeg.default(0),
          monto: nonNeg,
          montos: z.array(nonNeg).max(15),
          porcentaje: nonNeg.max(1000),
          ajusteInflacion: z.boolean(),
          vinculadoLocalizacion: z.boolean(),
        }),
      )
      .max(80),
  }),
  infraestructura: z.object({
    habilitada: z.boolean(),
    itemCosto: text(60),
    usuariosPorCliente: nonNeg,
    correosPorUsuario: nonNeg,
    transaccionesPorUsuario: nonNeg,
    costoTransaccion: nonNeg,
    componentes: z
      .array(
        z.object({
          id,
          nombre: text(80),
          base: z.enum(['clientes', 'correos', 'porcentaje']),
          tramos: z.array(z.object({ hasta: nonNeg, usd: nonNeg })).max(12),
          excedente: nonNeg,
          referencia: text(60),
          porcentaje: nonNeg.max(1000),
        }),
      )
      .max(20),
  }),
  inversion: z.object({
    contingencia: nonNeg.max(100),
    mesesCapitalTrabajo: nonNeg.max(36),
    reponerActivos: z.boolean().default(true),
    items: z
      .array(
        z.object({
          id,
          categoria: text(60),
          detalle: text(160),
          cantidad: nonNeg,
          costoUnitario: nonNeg,
          vidaUtil: nonNeg.max(100),
          depreciable: z.boolean(),
          precioUsd: nonNeg.default(0),
        }),
      )
      .max(80),
  }),
  localizacion: z.object({
    habilitada: z.boolean(),
    alternativas: z.array(z.object({ id, nombre: text(120), costoMensual: nonNeg, nota: text(300).optional() })).max(10),
    criterios: z.array(z.object({ id, nombre: text(120), peso: nonNeg, calificaciones: z.record(z.string(), nonNeg), justificacion: text(300).default('') })).max(20),
  }),
  evaluacion: z.object({
    tmar: rate,
    it: nonNeg.max(1),
    iue: nonNeg.max(1),
    porcentajeFinanciado: nonNeg.max(1),
    tasaCredito: nonNeg.max(2),
    plazoCredito: z.number().int().min(1).max(30),
    metodoAmortizacion: z.enum(['frances', 'aleman']),
  }),
  sensibilidad: z.object({
    escenarios: z.record(z.string(), z.object({ ventas: nonNeg, costos: nonNeg, inversion: nonNeg, tasa: num })),
    univariada: z.array(
      z.object({ variable: z.enum(['ventas', 'costos', 'inversion', 'tasa', 'tmar']), etiqueta: z.string(), variaciones: z.array(num) }),
    ),
    rangoVentas: z.object({ desde: nonNeg, hasta: nonNeg, paso: num.positive() }),
    rangoCostos: z.object({ desde: nonNeg, hasta: nonNeg, paso: num.positive() }),
  }),
});

export const calculateBodySchema = z.object({ inputs: z.record(z.string(), z.any()) });

export const simulateBodySchema = z.object({
  inputs: z.record(z.string(), z.any()),
  factores: z.object({
    ventas: nonNeg.max(5).optional(),
    costos: nonNeg.max(5).optional(),
    inversion: nonNeg.max(5).optional(),
    tasa: num.min(-1).max(1).optional(),
    tmar: rate.optional(),
  }),
});

export const createProjectSchema = z.object({
  plantilla: z.string().optional(),
  inputs: z.record(z.string(), z.any()).optional(),
  nombre: z.string().trim().max(80).optional(),
});

export const updateProjectSchema = z.object({ inputs: z.record(z.string(), z.any()) });

export const equivalenceBodySchema = z.object({
  factor: z.enum(['FP', 'PF', 'PA', 'AP', 'AF', 'FA']),
  tasa: num.min(-0.99).max(10),
  periodos: z.number().int().min(1).max(600),
  valor: num,
});
