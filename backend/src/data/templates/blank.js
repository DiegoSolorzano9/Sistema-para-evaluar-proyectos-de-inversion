import { activo, fijo, porcentaje, sensibilidadPorDefecto } from './common.js';

/** Proyecto en blanco con una estructura mínima lista para completar. */
export const blank = {
  proyecto: {
    nombre: 'Nuevo proyecto',
    descripcion: '',
    sector: '',
    ubicacion: '',
    simbolo: 'Bs',
    horizonte: 5,
    tipoCambio: 6.96,
    justificacionHorizonte: '',
    supuestos: [],
    registroCambios: [],
    anioInicio: new Date().getFullYear(),
    responsable: '',
    fuentes: [],
  },
  mercado: { derivarDemanda: false, lineaId: '', clientes: [10, 20, 30, 40, 50], atendible: 0 },
  ingresos: {
    incluyeIva: false,
    iva: 13,
    lineas: [{ id: 'producto1', nombre: 'Producto o servicio principal', unidad: 'unidad', precio: 100, cantidades: [1000, 1200, 1400, 1600, 1800], crecimientoPrecio: 0 }],
    distribucionMensual: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  },
  costos: {
    inflacion: 4,
    salarioMinimo: 0,
    beneficios: { cargasSociales: 16.71, aguinaldo: 8.33, indemnizacion: 0 },
    personal: [{ id: 'cargo1', cargo: 'Responsable del proyecto', cantidad: 1, sueldo: 4000 }],
    items: [
      porcentaje('costoVentas', 'Costo de ventas', 'Costo de ventas', 35),
      fijo('alquiler', 'Alquiler', 'Operación', 1500),
    ],
  },
  infraestructura: {
    habilitada: false,
    itemCosto: '',
    usuariosPorCliente: 1,
    correosPorUsuario: 0,
    transaccionesPorUsuario: 0,
    costoTransaccion: 0,
    componentes: [{ id: 'servidor', nombre: 'Servidor', base: 'clientes', tramos: [{ hasta: 25, usd: 24 }], excedente: 48, referencia: '', porcentaje: 0 }],
  },
  inversion: {
    contingencia: 10,
    mesesCapitalTrabajo: 2,
    reponerActivos: true,
    items: [activo('equipos', 'Equipos', 'Equipamiento principal', 1, 50000, 5)],
  },
  localizacion: { habilitada: false, alternativas: [], criterios: [] },
  evaluacion: {
    tmar: 0.15,
    it: 0.03,
    iue: 0.25,
    porcentajeFinanciado: 0,
    tasaCredito: 0.12,
    plazoCredito: 5,
    metodoAmortizacion: 'frances',
  },
  sensibilidad: sensibilidadPorDefecto(),
};
